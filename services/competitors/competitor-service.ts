import { CompetitorRepository } from "@/repositories/competitor-repository";
import { AnalysisRepository } from "@/repositories/analysis-repository";
import { LeanCanvasRepository } from "@/repositories/lean-canvas-repository";
import { PersonaRepository } from "@/repositories/persona-repository";
import type { Project } from "@prisma/client";
import { GeminiClient } from "@/services/ai/gemini-client";
import { RetryHandler } from "@/services/ai/retry-handler";
import { buildCompetitorAnalysisPrompt } from "./prompt-builder";
import { parseCompetitorAnalysisResponse } from "./response-parser";

export class CompetitorService {
  /**
   * Generates a new Competitor Analysis using Gemini, saves it to the database,
   * and returns the new analysis object.
   */
  static async generateAnalysis(project: Project) {
    const analysis = await AnalysisRepository.getLatestForProject(project.id);
    const leanCanvas = await LeanCanvasRepository.getLatestForProject(project.id);
    const personas = await PersonaRepository.getAllForProject(project.id);

    const prompt = buildCompetitorAnalysisPrompt({
      project: project as any,
      analysis: analysis as any,
      leanCanvas: leanCanvas as any,
      personas: personas as any,
    });

    const client = new GeminiClient();
    const result = await RetryHandler.onceOnValidationFailure(async () =>
      parseCompetitorAnalysisResponse(await client.generateJson(prompt))
    );

    const { competitors, ...analysisData } = result;

    const savedAnalysis = await CompetitorRepository.createAnalysis(
      project.id,
      {
        ...analysisData,
        generatedByAI: true,
      },
      competitors
    );

    return savedAnalysis;
  }
}
