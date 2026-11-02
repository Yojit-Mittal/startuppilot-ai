import type { Project, ProjectPermission, StartupAnalysis } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { GeminiAnalysis } from "@/services/ai/response-parser";
import { AccessControlService } from "@/services/workspace/access-control-service";

export type ProjectForAnalysis = Pick<
  Project,
  "id" | "userId" | "startupName" | "tagline" | "description" | "industry" | "country" | "startupStage" | "website" | "deletedAt"
>;

export class AnalysisRepository {
  static async findProjectForUser(userId: string, projectId: string, permission: ProjectPermission = "READ"): Promise<ProjectForAnalysis | null> {
    return prisma.project.findFirst({
      where: {
        id: projectId,
        ...AccessControlService.projectAccessWhere(userId, permission),
      },
      select: {
        id: true,
        userId: true,
        startupName: true,
        tagline: true,
        description: true,
        industry: true,
        country: true,
        startupStage: true,
        website: true,
        deletedAt: true,
      },
    });
  }

  static async getLatestForProject(projectId: string): Promise<StartupAnalysis | null> {
    return prisma.startupAnalysis.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
    });
  }

  static async getVersionForProject(projectId: string, analysisVersion?: number): Promise<StartupAnalysis | null> {
    if (!analysisVersion) return this.getLatestForProject(projectId);

    return prisma.startupAnalysis.findFirst({
      where: {
        projectId,
        analysisVersion,
      },
    });
  }

  static async getHistoryForProject(projectId: string): Promise<StartupAnalysis[]> {
    return prisma.startupAnalysis.findMany({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
    });
  }

  static async getNextVersion(projectId: string): Promise<number> {
    const latest = await prisma.startupAnalysis.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
      select: { analysisVersion: true },
    });

    return (latest?.analysisVersion ?? 0) + 1;
  }

  static async create(projectId: string, analysisVersion: number, data: GeminiAnalysis): Promise<StartupAnalysis> {
    return prisma.startupAnalysis.create({
      data: {
        projectId,
        analysisVersion,
        executiveSummary: data.executiveSummary,
        problemStatement: data.problemStatement,
        solutionOverview: data.solutionOverview,
        targetAudience: data.targetAudience,
        valueProposition: data.valueProposition,
        competitiveAdvantage: data.competitiveAdvantage,
        marketOpportunity: data.marketOpportunity,
        risks: data.risks,
        recommendations: data.recommendations,
        overallScore: data.overallScore,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  static async deleteVersion(projectId: string, analysisVersion: number): Promise<StartupAnalysis | null> {
    const existing = await prisma.startupAnalysis.findFirst({
      where: {
        projectId,
        analysisVersion,
      },
      select: { id: true },
    });

    if (!existing) return null;

    return prisma.startupAnalysis.delete({
      where: { id: existing.id },
    });
  }
}
