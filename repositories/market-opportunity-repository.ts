import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';
import type { GenerateMarketOpportunityOutput } from '@/lib/market-opportunity/validation';
import type { FullMarketOpportunityAnalysis } from '@/lib/market-opportunity/utils';

export class MarketOpportunityRepository {
  static async getLatestAnalysis(projectId: string): Promise<FullMarketOpportunityAnalysis | null> {
    return prisma.marketOpportunityAnalysis.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: 'desc' },
      include: {
        marketOpportunity: true,
        goToMarket: true,
        investorReadiness: true,
      },
    });
  }

  static async getAnalysisByVersion(projectId: string, version: number): Promise<FullMarketOpportunityAnalysis | null> {
    return prisma.marketOpportunityAnalysis.findUnique({
      where: { projectId_analysisVersion: { projectId, analysisVersion: version } },
      include: {
        marketOpportunity: true,
        goToMarket: true,
        investorReadiness: true,
      },
    });
  }

  static async getVersionHistory(projectId: string) {
    return prisma.marketOpportunityAnalysis.findMany({
      where: { projectId },
      select: { analysisVersion: true, createdAt: true, generatedByAI: true },
      orderBy: { analysisVersion: 'desc' },
    });
  }

  static async createAnalysis(projectId: string, data: GenerateMarketOpportunityOutput, generatedByAI: boolean): Promise<FullMarketOpportunityAnalysis> {
    return prisma.$transaction(async (tx) => {
      const latest = await tx.marketOpportunityAnalysis.findFirst({
        where: { projectId },
        orderBy: { analysisVersion: 'desc' },
      });
      const nextVersion = latest ? latest.analysisVersion + 1 : 1;

      return tx.marketOpportunityAnalysis.create({
        data: {
          projectId,
          analysisVersion: nextVersion,
          generatedByAI,
          marketOpportunity: {
            create: data.marketOpportunity,
          },
          goToMarket: {
            create: data.goToMarket,
          },
          investorReadiness: {
            create: data.investorReadiness,
          },
        },
        include: {
          marketOpportunity: true,
          goToMarket: true,
          investorReadiness: true,
        },
      });
    });
  }

  static async updateMarketOpportunity(id: string, data: Prisma.MarketOpportunityUpdateInput) {
    return prisma.marketOpportunity.update({
      where: { id },
      data,
    });
  }

  static async updateGoToMarket(id: string, data: Prisma.GoToMarketStrategyUpdateInput) {
    return prisma.goToMarketStrategy.update({
      where: { id },
      data,
    });
  }

  static async updateInvestorReadiness(id: string, data: Prisma.InvestorReadinessUpdateInput) {
    return prisma.investorReadiness.update({
      where: { id },
      data,
    });
  }

  static async deleteAnalysisVersion(projectId: string, version: number) {
    return prisma.marketOpportunityAnalysis.delete({
      where: { projectId_analysisVersion: { projectId, analysisVersion: version } },
    });
  }
}
