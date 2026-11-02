import { prisma } from '@/lib/prisma';

export class HealthRepository {
  static async createSnapshot(projectId: string, data: {
    overallHealthScore: number;
    validationScore: number;
    marketScore: number;
    competitionScore: number;
    executionScore: number;
    investorReadinessScore: number;
    strategyScore: number;
  }) {
    return prisma.healthSnapshot.create({
      data: {
        ...data,
        projectId,
        lastCalculatedAt: new Date(),
      },
    });
  }

  static async getLatestSnapshot(projectId: string) {
    return prisma.healthSnapshot.findFirst({
      where: { projectId },
      orderBy: { lastCalculatedAt: 'desc' },
    });
  }

  static async getTimeline(projectId: string, take = 12) {
    const snapshots = await prisma.healthSnapshot.findMany({
      where: { projectId },
      orderBy: { lastCalculatedAt: 'desc' },
      take,
    });
    return snapshots.reverse();
  }

  static async collectProjectHealthData(projectId: string) {
    return prisma.project.findUniqueOrThrow({
      where: { id: projectId },
      include: {
        analyses: { orderBy: { analysisVersion: 'desc' }, take: 5 },
        leanCanvases: { orderBy: { analysisVersion: 'desc' }, take: 1 },
        personas: { orderBy: { analysisVersion: 'desc' } },
        competitorAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { competitors: true } },
        strategicAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { swot: true, businessModel: true, porterForces: true, pestel: true } },
        marketOpportunityAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { marketOpportunity: true, goToMarket: true, investorReadiness: true } },
        executionRoadmaps: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { phases: { orderBy: { order: 'asc' }, include: { tasks: { orderBy: { order: 'asc' } } } } } },
        generatedReports: { orderBy: { generatedAt: 'desc' }, take: 10 },
        healthSnapshots: { orderBy: { lastCalculatedAt: 'desc' }, take: 12 },
      },
    });
  }
}

export type HealthProjectData = Awaited<ReturnType<typeof HealthRepository.collectProjectHealthData>>;
