import type { CustomerPersona } from "@prisma/client";
import { AnalysisRepository, type ProjectForAnalysis } from "@/repositories/analysis-repository";
import { LeanCanvasRepository } from "@/repositories/lean-canvas-repository";
import { PersonaRepository } from "@/repositories/persona-repository";
import { AiServiceError } from "@/services/ai/errors";
import { GeminiClient } from "@/services/ai/gemini-client";
import { RetryHandler } from "@/services/ai/retry-handler";
import { PersonaPromptBuilder } from "@/services/personas/prompt-builder";
import { PersonaResponseParser } from "@/services/personas/response-parser";
import { PersonaVersionManager } from "@/services/personas/version-manager";

export class PersonaService {
  static async generate(project: ProjectForAnalysis): Promise<CustomerPersona[]> {
    const [latestAnalysis, latestCanvas] = await Promise.all([
      AnalysisRepository.getLatestForProject(project.id),
      LeanCanvasRepository.getLatestForProject(project.id),
    ]);

    const prompt = PersonaPromptBuilder.build(project, latestAnalysis, latestCanvas);
    const client = new GeminiClient();

    const personas = await RetryHandler.onceOnValidationFailure(async () => {
      const raw = await client.generateJson(prompt);
      return PersonaResponseParser.parse(raw);
    });

    try {
      const nextVersion = await PersonaVersionManager.getNextVersion(project.id);
      return await PersonaRepository.createMany(project.id, nextVersion, personas, true);
    } catch {
      throw new AiServiceError("Failed to save customer personas.", "database_error");
    }
  }
}
