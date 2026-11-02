import { MarketOpportunityRepository } from '@/repositories/market-opportunity-repository';
import type { GenerateMarketOpportunityOutput } from '@/lib/market-opportunity/validation';
import type { FullMarketOpportunityAnalysis } from '@/lib/market-opportunity/utils';

export class MarketOpportunityVersionManager {
  static async restoreVersion(projectId: string, version: number): Promise<FullMarketOpportunityAnalysis> {
    const previous = await MarketOpportunityRepository.getAnalysisByVersion(projectId, version);
    if (!previous) throw new Error('Analysis version not found');

    const data: GenerateMarketOpportunityOutput = {
      marketOpportunity: {
        tam: previous.marketOpportunity!.tam,
        sam: previous.marketOpportunity!.sam,
        som: previous.marketOpportunity!.som,
        marketGrowthRate: previous.marketOpportunity!.marketGrowthRate,
        marketSummary: previous.marketOpportunity!.marketSummary,
        marketAssumptions: previous.marketOpportunity!.marketAssumptions,
        expansionOpportunities: previous.marketOpportunity!.expansionOpportunities,
        marketRisks: previous.marketOpportunity!.marketRisks,
      },
      goToMarket: {
        positioning: previous.goToMarket!.positioning,
        pricingStrategy: previous.goToMarket!.pricingStrategy,
        launchPlan: previous.goToMarket!.launchPlan,
        customerAcquisition: previous.goToMarket!.customerAcquisition,
        salesStrategy: previous.goToMarket!.salesStrategy,
        growthStrategy: previous.goToMarket!.growthStrategy,
        marketingChannels: previous.goToMarket!.marketingChannels,
        earlyAdopters: previous.goToMarket!.earlyAdopters,
      },
      investorReadiness: {
        overallScore: previous.investorReadiness!.overallScore,
        investmentScore: previous.investorReadiness!.investmentScore,
        technologyScore: previous.investorReadiness!.technologyScore,
        scalabilityScore: previous.investorReadiness!.scalabilityScore,
        marketScore: previous.investorReadiness!.marketScore,
        teamScore: previous.investorReadiness!.teamScore,
        executionScore: previous.investorReadiness!.executionScore,
        fundingStageRecommendation: previous.investorReadiness!.fundingStageRecommendation,
        keyStrengths: previous.investorReadiness!.keyStrengths,
        majorRisks: previous.investorReadiness!.majorRisks,
        recommendations: previous.investorReadiness!.recommendations,
      },
    };

    return MarketOpportunityRepository.createAnalysis(projectId, data, false);
  }

  static async deleteVersion(projectId: string, version: number) {
    return MarketOpportunityRepository.deleteAnalysisVersion(projectId, version);
  }
}
