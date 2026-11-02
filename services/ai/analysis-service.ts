import type { StartupAnalysis } from "@prisma/client";
import { AnalysisRepository, type ProjectForAnalysis } from "@/repositories/analysis-repository";
import { AiServiceError } from "@/services/ai/errors";
import { GeminiClient } from "@/services/ai/gemini-client";
import { PromptBuilder } from "@/services/ai/prompt-builder";
import { ResponseParser } from "@/services/ai/response-parser";
import { RetryHandler } from "@/services/ai/retry-handler";

export class AnalysisService {
  static async generate(project: ProjectForAnalysis): Promise<StartupAnalysis> {
    const client = new GeminiClient();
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
