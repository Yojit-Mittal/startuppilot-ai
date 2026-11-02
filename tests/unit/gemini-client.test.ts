import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  generateContent: vi.fn(),
  getFreeGeminiModels: vi.fn(),
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

vi.mock("@/lib/ai/gemini", () => ({
  createGeminiSdkClient: () => ({ models: { generateContent: mocks.generateContent } }),
  getFreeGeminiModels: mocks.getFreeGeminiModels,
}));

vi.mock("@/services/system", () => ({
  LoggingService: { info: mocks.logInfo, warn: mocks.logWarn },
  PerformanceService: { measure: (_name: string, operation: () => unknown) => operation() },
  ResilienceService: {
    withCircuitBreaker: (_key: string, operation: () => unknown) => operation(),
    withTimeout: (operation: (signal: AbortSignal) => unknown) => operation(new AbortController().signal),
  },
}));

import { AiServiceError } from "@/services/ai/errors";
import { GeminiClient, classifyGeminiError, resetGeminiModelCooldownsForTests } from "@/services/ai/gemini-client";

const models = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"] as const;

describe("GeminiClient free-model fallback", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key";
    mocks.generateContent.mockReset();
    mocks.getFreeGeminiModels.mockReturnValue([...models]);
    mocks.logInfo.mockReset();
    mocks.logWarn.mockReset();
    resetGeminiModelCooldownsForTests();
  });

  it("uses the first approved model when it succeeds", async () => {
    mocks.generateContent.mockResolvedValue({ text: '{"ok":true}' });

    await expect(new GeminiClient().generateJson("test")).resolves.toBe('{"ok":true}');
    expect(modelsUsed()).toEqual([models[0]]);
    expect(mocks.generateContent.mock.calls[0][0].config.responseMimeType).toBe("application/json");
  });

  it("falls back after an explicitly model-specific 429", async () => {
    mocks.generateContent
      .mockRejectedValueOnce(apiError(429, "Requests per minute per model quota exceeded"))
      .mockResolvedValueOnce({ text: "fallback response" });

    await expect(new GeminiClient().generateText("test")).resolves.toBe("fallback response");
    expect(modelsUsed()).toEqual([models[0], models[1]]);
  });

  it("continues through multiple exhausted model quotas", async () => {
    mocks.generateContent
      .mockRejectedValueOnce(apiError(429, "Per model quota exhausted"))
      .mockRejectedValueOnce(apiError(429, "Per project per model quota exhausted"))
      .mockResolvedValueOnce({ text: "third model response" });

    await expect(new GeminiClient().generateText("test")).resolves.toBe("third model response");
    expect(modelsUsed()).toEqual([models[0], models[1], models[2]]);
  });

  it("reports free capacity exhaustion after every approved model is rate-limited", async () => {
    mocks.generateContent.mockRejectedValue(apiError(429, "Model quota exhausted"));

    await expect(new GeminiClient().generateText("test")).rejects.toMatchObject<Partial<AiServiceError>>({
      code: "free_capacity_exhausted",
    });
    expect(modelsUsed()).toEqual([...models]);
  });

  it("stops on an ambiguous or project-wide 429 instead of trying another model", async () => {
    mocks.generateContent.mockRejectedValue(apiError(429, "Project quota exhausted"));

    await expect(new GeminiClient().generateText("test")).rejects.toMatchObject<Partial<AiServiceError>>({
      code: "project_quota_exhausted",
    });
    expect(modelsUsed()).toEqual([models[0]]);
  });

  it("stops without fallback when billing is required", async () => {
    mocks.generateContent.mockRejectedValue(apiError(403, "Billing is required for this request"));

    await expect(new GeminiClient().generateText("test")).rejects.toMatchObject<Partial<AiServiceError>>({
      code: "billing_required",
    });
    expect(modelsUsed()).toEqual([models[0]]);
  });

  it("stops without fallback when the API key is invalid", async () => {
    mocks.generateContent.mockRejectedValue(apiError(401, "Invalid API key"));

    await expect(new GeminiClient().generateText("test")).rejects.toMatchObject<Partial<AiServiceError>>({
      code: "authentication_failed",
    });
    expect(modelsUsed()).toEqual([models[0]]);
  });

  it("retries a temporary error once before moving to the next model", async () => {
    mocks.generateContent
      .mockRejectedValueOnce(apiError(503, "Service unavailable"))
      .mockRejectedValueOnce(apiError(503, "Service unavailable"))
      .mockResolvedValueOnce({ text: "fallback response" });

    await expect(new GeminiClient({ transientRetryDelayMs: 0 }).generateText("test")).resolves.toBe("fallback response");
    expect(modelsUsed()).toEqual([models[0], models[0], models[1]]);
  });

  it("skips an unavailable or retired model", async () => {
    mocks.generateContent
      .mockRejectedValueOnce(apiError(404, "Model gemini-3.8-flash is retired"))
      .mockResolvedValueOnce({ text: "fallback response" });

    await expect(new GeminiClient().generateText("test")).resolves.toBe("fallback response");
    expect(modelsUsed()).toEqual([models[0], models[1]]);
  });

  it("does not classify safety and invalid-request failures as fallbacks", () => {
    expect(classifyGeminiError(apiError(400, "Request blocked by safety policy"))).toBe("safety_blocked");
    expect(classifyGeminiError(apiError(400, "Invalid response schema"))).toBe("invalid_request");
  });
});

function apiError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function modelsUsed() {
  return mocks.generateContent.mock.calls.map(([request]) => request.model);
}
