import type { LeanCanvas } from "@prisma/client";
import { AnalysisRepository, type ProjectForAnalysis } from "@/repositories/analysis-repository";
import { LeanCanvasRepository } from "@/repositories/lean-canvas-repository";
import { AiServiceError } from "@/services/ai/errors";
import { GeminiClient } from "@/services/ai/gemini-client";
import { RetryHandler } from "@/services/ai/retry-handler";
import { PromptBuilder } from "@/services/leanCanvas/prompt-builder";
import { ResponseParser } from "@/services/leanCanvas/response-parser";
import { VersionManager } from "@/services/leanCanvas/version-manager";

export class LeanCanvasService {
  static async generate(project: ProjectForAnalysis): Promise<LeanCanvas> {
    const latestAnalysis = await AnalysisRepository.getLatestForProject(project.id);
    const prompt = PromptBuilder.buildLeanCanvasPrompt(project, latestAnalysis);
    const client = new GeminiClient();

    const canvas = await RetryHandler.onceOnValidationFailure(async () => {
      const raw = await client.generateJson(prompt);
      return ResponseParser.parse(raw);
    });

    try {
      const nextVersion = await VersionManager.getNextVersion(project.id);
      return await LeanCanvasRepository.create(project.id, nextVersion, canvas, true);
    } catch {
      throw new AiServiceError("Failed to save Lean Canvas.", "database_error");
    }
  }
}
