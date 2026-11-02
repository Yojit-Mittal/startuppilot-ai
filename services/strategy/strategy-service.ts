import { StrategyRepository } from "@/repositories/strategy-repository";
import { AnalysisRepository } from "@/repositories/analysis-repository";
import { LeanCanvasRepository } from "@/repositories/lean-canvas-repository";
import { PersonaRepository } from "@/repositories/persona-repository";
import { CompetitorRepository } from "@/repositories/competitor-repository";
import type { Project } from "@prisma/client";
import { GeminiClient } from "@/services/ai/gemini-client";
import { RetryHandler } from "@/services/ai/retry-handler";
import { buildStrategyPrompt } from "./prompt-builder";
import { parseStrategyResponse } from "./response-parser";
import { serializeCompetitorAnalysis } from "@/lib/competitors/utils";

export class StrategyService {
  static async generateAnalysis(project: Project) {
    const analysis = await AnalysisRepository.getLatestForProject(project.id);
    const leanCanvas = await LeanCanvasRepository.getLatestForProject(project.id);
    const personas = await PersonaRepository.getAllForProject(project.id);
    const competitorAnalysisRaw = await CompetitorRepository.getLatestAnalysis(project.id);

    const prompt = buildStrategyPrompt({
      project: project as any,
      analysis: analysis as any,
      leanCanvas: leanCanvas as any,
      personas: personas as any,
      competitorAnalysis: competitorAnalysisRaw
        ? serializeCompetitorAnalysis(competitorAnalysisRaw)
        : null,
    });

    const client = new GeminiClient();
    const result = await RetryHandler.onceOnValidationFailure(async () =>
      parseStrategyResponse(await client.generateJson(prompt))
    );

    const savedAnalysis = await StrategyRepository.createAnalysis(
      project.id,
      result,
      true
    );

    return savedAnalysis;
  }
}
