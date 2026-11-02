import { GeminiClient } from '@/services/ai/gemini-client';
import { RetryHandler } from '@/services/ai/retry-handler';
import { MarketOpportunityRepository } from '@/repositories/market-opportunity-repository';
import { buildMarketOpportunityPrompt } from './prompt-builder';
import { parseMarketOpportunityResponse } from './response-parser';
import { AnalysisRepository } from '@/repositories/analysis-repository';
import { LeanCanvasRepository } from '@/repositories/lean-canvas-repository';
import { PersonaRepository } from '@/repositories/persona-repository';
import { CompetitorRepository } from '@/repositories/competitor-repository';
import { StrategyRepository } from '@/repositories/strategy-repository';
import { serializeCompetitorAnalysis } from '@/lib/competitors/utils';
import { serializeStrategicAnalysis } from '@/lib/strategy/utils';
import { serializePersona } from '@/lib/personas/utils';
import type { Project } from '@prisma/client';

export class MarketOpportunityService {
  static async generateAnalysis(project: Project) {
    const [analysis, leanCanvas, personas, competitorAnalysis, strategyAnalysis] = await Promise.all([
      AnalysisRepository.getLatestForProject(project.id),
      LeanCanvasRepository.getLatestForProject(project.id),
      PersonaRepository.getAllForProject(project.id),
      CompetitorRepository.getLatestAnalysis(project.id),
      StrategyRepository.getLatestAnalysis(project.id),
    ]);

    const contextData = {
      project,
      analysis,
      leanCanvas,
      personas: personas.map(serializePersona),
      competitorAnalysis: competitorAnalysis ? serializeCompetitorAnalysis(competitorAnalysis) : null,
      strategyAnalysis: strategyAnalysis ? serializeStrategicAnalysis(strategyAnalysis as any) : null,
    };

    const prompt = buildMarketOpportunityPrompt(contextData);
    const client = new GeminiClient();

    const result = await RetryHandler.onceOnValidationFailure(async () => {
      const rawResponse = await client.generateJson(prompt);
      return parseMarketOpportunityResponse(rawResponse);
    });

    return MarketOpportunityRepository.createAnalysis(project.id, result, true);
  }
}
