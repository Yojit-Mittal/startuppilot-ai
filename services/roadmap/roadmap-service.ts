import { Project } from '@prisma/client';
import { GeminiClient } from '@/services/ai/gemini-client';
import { RetryHandler } from '@/services/ai/retry-handler';
import { RoadmapRepository } from '@/repositories/roadmap-repository';
import { buildRoadmapPrompt } from './prompt-builder';
import { parseRoadmapResponse } from './response-parser';
import { serializeRoadmap } from '@/lib/roadmap/utils';

// Import repositories
import { AnalysisRepository } from '@/repositories/analysis-repository';
import { LeanCanvasRepository } from '@/repositories/lean-canvas-repository';
import { PersonaRepository } from '@/repositories/persona-repository';
import { CompetitorRepository } from '@/repositories/competitor-repository';
import { StrategyRepository } from '@/repositories/strategy-repository';
import { MarketOpportunityRepository } from '@/repositories/market-opportunity-repository';

// Import serialization utils
import { serializeCompetitorAnalysis } from '@/lib/competitors/utils';
import { serializeStrategicAnalysis } from '@/lib/strategy/utils';
import { serializeMarketOpportunityAnalysis } from '@/lib/market-opportunity/utils';

export class RoadmapService {
  static async generateRoadmap(project: Project) {
    const [
      analysis,
      leanCanvas,
      personas,
      competitorAnalysis,
      strategyAnalysis,
      marketOpportunityAnalysis,
    ] = await Promise.all([
      AnalysisRepository.getLatestForProject(project.id),
      LeanCanvasRepository.getLatestForProject(project.id),
      PersonaRepository.getAllForProject(project.id),
      CompetitorRepository.getLatestAnalysis(project.id),
      StrategyRepository.getLatestAnalysis(project.id),
      MarketOpportunityRepository.getLatestAnalysis(project.id),
    ]);

    const prompt = buildRoadmapPrompt({
      project,
      analysis,
      leanCanvas,
      personas,
      competitorAnalysis: competitorAnalysis ? serializeCompetitorAnalysis(competitorAnalysis) : undefined,
      strategyAnalysis: strategyAnalysis ? serializeStrategicAnalysis(strategyAnalysis) : undefined,
      marketOpportunityAnalysis: marketOpportunityAnalysis ? serializeMarketOpportunityAnalysis(marketOpportunityAnalysis) : undefined,
    });

    const client = new GeminiClient();
    const result = await RetryHandler.onceOnValidationFailure(async () =>
      parseRoadmapResponse(await client.generateJson(prompt))
    );
    
    const roadmap = await RoadmapRepository.createRoadmap(project.id, result, true);
    
    return serializeRoadmap(roadmap);
  }
}
