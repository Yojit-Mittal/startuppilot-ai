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

  static async updateMarketOpportunity(projectId: string, id: string, data: Prisma.MarketOpportunityUpdateInput) {
    const existing = await prisma.marketOpportunity.findFirst({
      where: { id, analysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error('Market opportunity not found or access denied');

    return prisma.marketOpportunity.update({
      where: { id: existing.id },
      data,
    });
  }

  static async updateGoToMarket(projectId: string, id: string, data: Prisma.GoToMarketStrategyUpdateInput) {
    const existing = await prisma.goToMarketStrategy.findFirst({
      where: { id, analysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error('Go-to-market strategy not found or access denied');

    return prisma.goToMarketStrategy.update({
      where: { id: existing.id },
      data,
    });
  }

  static async updateInvestorReadiness(projectId: string, id: string, data: Prisma.InvestorReadinessUpdateInput) {
    const existing = await prisma.investorReadiness.findFirst({
      where: { id, analysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error('Investor readiness not found or access denied');

    return prisma.investorReadiness.update({
      where: { id: existing.id },
      data,
    });
  }

  static async deleteAnalysisVersion(projectId: string, version: number) {
    return prisma.marketOpportunityAnalysis.delete({
      where: { projectId_analysisVersion: { projectId, analysisVersion: version } },
    });
  }
}
