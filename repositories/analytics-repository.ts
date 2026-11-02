import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export class AnalyticsRepository {
  static async createSnapshot(projectId: string, data: {
    snapshotDate?: Date;
    overallHealthScore: number;
    validationScore: number;
    marketScore: number;
    competitionScore: number;
    executionScore: number;
    investorReadinessScore: number;
    projectCompleteness: number;
    reportCount: number;
    analysisCount: number;
    roadmapCompletion: number;
  }) {
    return prisma.analyticsSnapshot.create({
      data: {
        ...data,
        projectId,
        snapshotDate: data.snapshotDate ?? new Date(),
      },
    });
  }

  static async getSnapshots(projectId: string, from: Date, to: Date) {
    return prisma.analyticsSnapshot.findMany({
      where: { projectId, snapshotDate: { gte: from, lte: to } },
      orderBy: { snapshotDate: 'asc' },
    });
  }

  static async getLatestSnapshot(projectId: string) {
    return prisma.analyticsSnapshot.findFirst({
      where: { projectId },
      orderBy: { snapshotDate: 'desc' },
    });
  }

  static async createEvent(projectId: string, data: { eventType: string; eventName: string; metadata?: Prisma.InputJsonValue }) {
    return prisma.analyticsEvent.create({
      data: {
        projectId,
        eventType: data.eventType,
        eventName: data.eventName,
        metadata: data.metadata ?? {},
      },
    });
  }

  static async getEvents(projectId: string, from: Date, to: Date) {
    return prisma.analyticsEvent.findMany({
      where: { projectId, createdAt: { gte: from, lte: to } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  static async collectProjectData(projectId: string) {
    return prisma.project.findUniqueOrThrow({
      where: { id: projectId },
      include: {
        analyses: { orderBy: { analysisVersion: 'desc' }, take: 20 },
        leanCanvases: { orderBy: { analysisVersion: 'desc' }, take: 20 },
        personas: { orderBy: { analysisVersion: 'desc' } },
        competitorAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 20, include: { competitors: true } },
        strategicAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 20, include: { swot: true, businessModel: true, porterForces: true, pestel: true } },
        marketOpportunityAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 20, include: { marketOpportunity: true, goToMarket: true, investorReadiness: true } },
        executionRoadmaps: { orderBy: { analysisVersion: 'desc' }, take: 20, include: { phases: { orderBy: { order: 'asc' }, include: { tasks: { orderBy: { order: 'asc' } } } } } },
        generatedReports: { orderBy: { generatedAt: 'desc' }, take: 100 },
        copilotConversations: { orderBy: { updatedAt: 'desc' }, take: 20 },
      },
    });
  }
}

export type AnalyticsProjectData = Awaited<ReturnType<typeof AnalyticsRepository.collectProjectData>>;
