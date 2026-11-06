import type { StartupAnalysis } from "@prisma/client";
import { AnalysisRepository, type ProjectForAnalysis } from "@/repositories/analysis-repository";
import { AiServiceError } from "@/services/ai/errors";
import { GeminiClient } from "@/services/ai/gemini-client";
import { PromptBuilder } from "@/services/ai/prompt-builder";
import { ResponseParser } from "@/services/ai/response-parser";
import { RetryHandler } from "@/services/ai/retry-handler";

// Recorded startup-analysis attempts exhausted the default 45-second Gemini
// request budget. Keep the extra time scoped to this background workflow so
// the default budget remains unchanged elsewhere.
const STARTUP_ANALYSIS_TIMEOUT_MS = 90_000;

export class AnalysisService {
  static async generate(project: ProjectForAnalysis): Promise<StartupAnalysis> {
    const client = new GeminiClient({ timeoutMs: STARTUP_ANALYSIS_TIMEOUT_MS });
    const prompt = PromptBuilder.buildStartupAnalysisPrompt(project);

    const parsed = await RetryHandler.onceOnValidationFailure(async () => {
      const raw = await client.generateJson(prompt);
      return ResponseParser.parse(raw);
    });

    try {
      const nextVersion = await AnalysisRepository.getNextVersion(project.id);
      return await AnalysisRepository.create(project.id, nextVersion, parsed);
    } catch {
      throw new AiServiceError("Failed to save startup analysis.", "database_error");
    }
  }
}
