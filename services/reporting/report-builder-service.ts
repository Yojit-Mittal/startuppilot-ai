import { prisma } from '@/lib/prisma';
import type { ReportRequest } from '@/lib/reporting/validation';

export type ReportData = Awaited<ReturnType<typeof ReportBuilderService.collect>>;

export class ReportBuilderService {
  static async collect(projectId: string) {
    return prisma.project.findUniqueOrThrow({
      where: { id: projectId },
      include: {
        analyses: { orderBy: { analysisVersion: 'desc' }, take: 1 },
        leanCanvases: { orderBy: { analysisVersion: 'desc' }, take: 1 },
        personas: { orderBy: { analysisVersion: 'desc' } },
        competitorAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { competitors: true } },
        strategicAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { swot: true, businessModel: true, porterForces: true, pestel: true } },
        marketOpportunityAnalyses: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { marketOpportunity: true, goToMarket: true, investorReadiness: true } },
        executionRoadmaps: { orderBy: { analysisVersion: 'desc' }, take: 1, include: { phases: { orderBy: { order: 'asc' }, include: { tasks: { orderBy: { order: 'asc' } } } } } },
      },
    });
  }

  static sectionKeys(request: ReportRequest) {
    return request.reportType === 'CompleteStartup' ? request.sections : request.sections.slice(0, 1);
  }
}
