import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export class CompetitorRepository {
  /**
   * Retrieves the latest Competitor Analysis for a given project.
   */
  static async getLatestAnalysis(projectId: string) {
    return prisma.competitorAnalysis.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
      include: { competitors: true },
    });
  }

  /**
   * Retrieves a specific version of a Competitor Analysis for a given project.
   */
  static async getAnalysisByVersion(projectId: string, version: number) {
    return prisma.competitorAnalysis.findUnique({
      where: {
        projectId_analysisVersion: {
          projectId,
          analysisVersion: version,
        },
      },
      include: { competitors: true },
    });
  }

  /**
   * Retrieves the version history (all versions) of Competitor Analyses for a project.
   */
  static async getVersionHistory(projectId: string) {
    return prisma.competitorAnalysis.findMany({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
      select: {
        analysisVersion: true,
        createdAt: true,
        generatedByAI: true,
      },
    });
  }

  /**
   * Creates a new Competitor Analysis with its associated competitors.
   * Auto-increments the analysisVersion.
   */
  static async createAnalysis(
    projectId: string,
    data: Omit<Prisma.CompetitorAnalysisCreateInput, "project" | "analysisVersion" | "competitors">,
    competitors: Omit<Prisma.CompetitorCreateWithoutAnalysisInput, "id" | "createdAt" | "updatedAt">[]
  ) {
    return prisma.$transaction(async (tx) => {
      // Find the current highest version
      const latestAnalysis = await tx.competitorAnalysis.findFirst({
        where: { projectId },
        orderBy: { analysisVersion: "desc" },
        select: { analysisVersion: true },
      });

      const nextVersion = latestAnalysis ? latestAnalysis.analysisVersion + 1 : 1;

      // Create the new analysis and nested competitors
      return tx.competitorAnalysis.create({
        data: {
          ...data,
          analysisVersion: nextVersion,
          project: { connect: { id: projectId } },
          competitors: {
            create: competitors,
          },
        },
        include: { competitors: true },
      });
    });
  }

  /**
   * Updates an existing individual competitor scoped to a project.
   */
  static async updateCompetitor(
    projectId: string,
    competitorId: string,
    data: Prisma.CompetitorUpdateInput
  ) {
    const existing = await prisma.competitor.findFirst({
      where: { id: competitorId, analysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error("Competitor not found or access denied");

    return prisma.competitor.update({
      where: { id: existing.id },
      data,
    });
  }

  /**
   * Deletes an individual competitor scoped to a project.
   */
  static async deleteCompetitor(projectId: string, competitorId: string) {
    const existing = await prisma.competitor.findFirst({
      where: { id: competitorId, analysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error("Competitor not found or access denied");

    return prisma.competitor.delete({
      where: { id: existing.id },
    });
  }

  /**
   * Deletes a specific version of a Competitor Analysis.
   */
  static async deleteAnalysisVersion(projectId: string, version: number) {
    return prisma.competitorAnalysis.delete({
      where: {
        projectId_analysisVersion: {
          projectId,
          analysisVersion: version,
        },
      },
    });
  }
}
