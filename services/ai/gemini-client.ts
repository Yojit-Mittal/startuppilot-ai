import "server-only";

import type { Content, GenerateContentConfig } from "@google/genai";
import { z } from "zod";
import { createGeminiSdkClient, getFreeGeminiModels, type FreeGeminiModel } from "@/lib/ai/gemini";
import { AiServiceError } from "@/services/ai/errors";
import { LoggingService, PerformanceService, ResilienceService } from "@/services/system";

const geminiEnvSchema = z.object({ GEMINI_API_KEY: z.string().min(1) });
const TEMPORARY_MODEL_COOLDOWN_MS = 60_000;
const MAX_TRANSIENT_ATTEMPTS_PER_MODEL = 2;
const TRANSIENT_RETRY_BASE_DELAY_MS = 250;

type GeminiErrorCategory =
  | "model_quota"
  | "project_quota"
  | "billing_required"
  | "authentication_failed"
  | "permission_denied"
  | "invalid_request"
  | "safety_blocked"
  | "model_unavailable"
  | "transient"
  | "unknown";

type GeminiErrorLike = {
  code?: unknown;
  status?: unknown;
  message?: unknown;
  headers?: unknown;
  retryAfter?: unknown;
  response?: { headers?: unknown };
};

const unavailableModels = new Map<FreeGeminiModel, number>();

export function resetGeminiModelCooldownsForTests() {
  unavailableModels.clear();
}

export class GeminiClient {
  private readonly apiKey: string;
  private readonly models: FreeGeminiModel[];
  private readonly timeoutMs: number;
  private readonly transientRetryDelayMs: number;

  constructor(options?: { timeoutMs?: number; transientRetryDelayMs?: number }) {
    const env = geminiEnvSchema.safeParse({ GEMINI_API_KEY: process.env.GEMINI_API_KEY });
    if (!env.success) throw new AiServiceError("Missing Gemini API key.", "missing_api_key");

    this.apiKey = env.data.GEMINI_API_KEY;
    try {
      this.models = getFreeGeminiModels();
    } catch {
      throw new AiServiceError("Invalid Gemini free-model configuration.", "configuration_error");
    }
    this.timeoutMs = options?.timeoutMs ?? 45_000;
    this.transientRetryDelayMs = options?.transientRetryDelayMs ?? TRANSIENT_RETRY_BASE_DELAY_MS;
  }

  async generateJson(prompt: string) {
    try {
      return await this.generate(prompt, { temperature: 0.35, topP: 0.9, responseMimeType: "application/json" });
    } catch (error) {
      throw this.toAiServiceError(error);
    }
  }

  async generateText(prompt: string, history: Array<{ role: "user" | "model"; text: string }> = []) {
    try {
      const contents: Content[] = [
        ...history.map((message) => ({ role: message.role, parts: [{ text: message.text }] })),
        { role: "user", parts: [{ text: prompt }] },
      ];
      return await this.generate(contents, { temperature: 0.45, topP: 0.9 });
    } catch (error) {
      throw this.toAiServiceError(error);
    }
  }

  private async generate(contents: string | Content[], config: GenerateContentConfig) {
    const ai = createGeminiSdkClient(this.apiKey);
    let attemptedModel = false;

    for (const [index, model] of this.models.entries()) {
      if (this.isTemporarilyUnavailable(model)) {
        LoggingService.info("application", "Skipping temporarily unavailable Gemini model", { model });
        continue;
      }

      attemptedModel = true;
      LoggingService.info("application", "Attempting approved free Gemini model", { model, fallback: index > 0 });

      try {
        const response = await this.generateForModel(ai, model, contents, config);
        const text = response.text?.trim();
        if (!text) throw new AiServiceError("Gemini returned an empty response.", "empty_response");

        LoggingService.info("application", "Gemini request completed", { model, fallback: index > 0 });
        return text;
      } catch (error) {
        if (error instanceof AiServiceError) throw error;

        const category = classifyGeminiError(error);
        LoggingService.warn("error", "Gemini model attempt failed", {
          model,
          category,
          fallback: index > 0,
          status: getErrorStatus(error),
        });

        if (category === "model_quota" || category === "model_unavailable" || category === "transient") {
          this.markTemporarilyUnavailable(model, getRetryAfterMs(error));
          continue;
        }

        throw this.toAiServiceError(error, category);
      }
    }

    LoggingService.warn("error", "All approved free Gemini models are unavailable", {
      configuredModels: this.models,
      attemptedModel,
    });
    throw new AiServiceError("Free Gemini capacity is currently unavailable.", "free_capacity_exhausted");
  }

  private async generateForModel(
    ai: ReturnType<typeof createGeminiSdkClient>,
    model: FreeGeminiModel,
    contents: string | Content[],
    config: GenerateContentConfig
  ) {
    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_TRANSIENT_ATTEMPTS_PER_MODEL; attempt += 1) {
      try {
        return await PerformanceService.measure("ai_request", () =>
          ResilienceService.withCircuitBreaker(`gemini:${model}`, () =>
            ResilienceService.withTimeout(
              (signal) => ai.models.generateContent({ model, contents, config: { ...config, abortSignal: signal } }),
              this.timeoutMs
            )
          )
        );
      } catch (error) {
        lastError = error;
        if (classifyGeminiError(error) !== "transient" || attempt === MAX_TRANSIENT_ATTEMPTS_PER_MODEL) break;
        await this.waitBeforeTransientRetry(error, attempt);
      }
    }

    throw lastError;
  }

  private async waitBeforeTransientRetry(error: unknown, attempt: number) {
    const retryAfterMs = getRetryAfterMs(error);
    const exponentialDelay = this.transientRetryDelayMs * 2 ** (attempt - 1);
    const jitter = Math.floor(Math.random() * Math.max(1, this.transientRetryDelayMs));
    await new Promise((resolve) => setTimeout(resolve, retryAfterMs ?? exponentialDelay + jitter));
  }

  private isTemporarilyUnavailable(model: FreeGeminiModel) {
    const unavailableUntil = unavailableModels.get(model);
    if (!unavailableUntil) return false;
    if (unavailableUntil > Date.now()) return true;
    unavailableModels.delete(model);
    return false;
  }

  private markTemporarilyUnavailable(model: FreeGeminiModel, retryAfterMs?: number) {
    unavailableModels.set(model, Date.now() + (retryAfterMs ?? TEMPORARY_MODEL_COOLDOWN_MS));
  }

  private toAiServiceError(error: unknown, category = classifyGeminiError(error)) {
    if (error instanceof AiServiceError) return error;
    if (this.isAbortError(error)) return new AiServiceError("Gemini request timed out.", "timeout");
    if (category === "model_quota") return new AiServiceError("Gemini rate limit reached.", "rate_limited");
    if (category === "project_quota") return new AiServiceError("Gemini project quota is unavailable.", "project_quota_exhausted");
    if (category === "billing_required") return new AiServiceError("Gemini requires billing for this request.", "billing_required");
    if (category === "authentication_failed") return new AiServiceError("Gemini authentication failed.", "authentication_failed");
    if (category === "permission_denied") return new AiServiceError("Gemini permission was denied.", "permission_denied");
    if (category === "invalid_request") return new AiServiceError("Gemini rejected the request.", "invalid_request");
    if (category === "model_unavailable") return new AiServiceError("Gemini model is unavailable.", "model_unavailable");
    if (category === "transient") return new AiServiceError("Gemini is temporarily unavailable.", "gemini_unavailable");

    const status = getErrorStatus(error);
    if (status && status >= 400) return new AiServiceError("Gemini returned an error.", "gemini_error");
    return new AiServiceError("Gemini network request failed.", "network_error");
  }

  private isAbortError(error: unknown) {
    return error instanceof DOMException && error.name === "AbortError";
  }
}

export function classifyGeminiError(error: unknown): GeminiErrorCategory {
  const status = getErrorStatus(error);
  const message = getErrorMessage(error).toLowerCase();

  if (/(billing|required payment|payment required|paid tier|upgrade.*billing)/.test(message)) return "billing_required";
  if (status === 401 || /(invalid api key|api key.*invalid|unauthenticated|authentication)/.test(message)) return "authentication_failed";
  if (status === 403 || /(permission denied|not authorized|access denied)/.test(message)) return "permission_denied";
  if (/(safety|blocked by policy|prompt feedback)/.test(message)) return "safety_blocked";
  if (status === 503 || status === 504 || /circuit is open/.test(message)) return "transient";

  const mentionsModel = /\bmodel\b/.test(message);
  if ((status === 404 || status === 400) && mentionsModel && /(unavailable|retired|not found|unsupported|does not exist)/.test(message)) {
    return "model_unavailable";
  }

  if (status === 429) {
    if (/(per[-_ ]?model|model[-_ ]?(?:specific|quota|rate)|per[-_ ]?project[-_ ]?per[-_ ]?model)/.test(message)) {
      return "model_quota";
    }
    return "project_quota";
  }

  if (status === 400 || status === 404 || status === 422) return "invalid_request";
  return "unknown";
}

function getErrorStatus(error: unknown) {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as GeminiErrorLike;
  if (typeof candidate.status === "number") return candidate.status;
  if (typeof candidate.code === "number") return candidate.code;
  return undefined;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") {
    const message = (error as GeminiErrorLike).message;
    if (typeof message === "string") return message;
  }
  return "";
}

function getRetryAfterMs(error: unknown) {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as GeminiErrorLike;
  const headerValue = readRetryAfterHeader(candidate.headers) ?? readRetryAfterHeader(candidate.response?.headers);
  const value = typeof candidate.retryAfter === "string" || typeof candidate.retryAfter === "number" ? candidate.retryAfter : headerValue;
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value * 1_000;
  if (typeof value !== "string") return undefined;

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1_000;
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

function readRetryAfterHeader(headers: unknown) {
  if (headers instanceof Headers) return headers.get("retry-after") ?? undefined;
  if (!headers || typeof headers !== "object") return undefined;
  const record = headers as Record<string, unknown>;
  const value = record["retry-after"] ?? record["Retry-After"];
  return typeof value === "string" || typeof value === "number" ? value : undefined;
}
