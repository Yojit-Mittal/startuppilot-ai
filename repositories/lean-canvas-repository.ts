import type { LeanCanvas } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { LeanCanvasUpdateValues, LeanCanvasValues } from "@/lib/lean-canvas/validation";

export class LeanCanvasRepository {
  static async getLatestForProject(projectId: string): Promise<LeanCanvas | null> {
    return prisma.leanCanvas.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
    });
  }

  static async getVersionForProject(projectId: string, analysisVersion?: number): Promise<LeanCanvas | null> {
    if (!analysisVersion) return this.getLatestForProject(projectId);

    return prisma.leanCanvas.findFirst({
      where: {
        projectId,
        analysisVersion,
      },
    });
  }

  static async getHistoryForProject(projectId: string): Promise<LeanCanvas[]> {
    return prisma.leanCanvas.findMany({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
    });
  }

  static async getNextVersion(projectId: string): Promise<number> {
    const latest = await prisma.leanCanvas.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
      select: { analysisVersion: true },
    });

    return (latest?.analysisVersion ?? 0) + 1;
  }

  static async create(projectId: string, analysisVersion: number, data: LeanCanvasValues, generatedByAI: boolean): Promise<LeanCanvas> {
    return prisma.leanCanvas.create({
      data: {
        projectId,
        analysisVersion,
        generatedByAI,
        ...data,
      },
    });
  }

  static async update(projectId: string, analysisVersion: number, data: LeanCanvasUpdateValues): Promise<LeanCanvas | null> {
    const existing = await this.getVersionForProject(projectId, analysisVersion);
    if (!existing) return null;

    return prisma.leanCanvas.update({
      where: { id: existing.id },
      data: {
        ...data,
        generatedByAI: false,
      },
    });
  }

  static async restore(projectId: string, analysisVersion: number): Promise<LeanCanvas | null> {
    const source = await this.getVersionForProject(projectId, analysisVersion);
    if (!source) return null;

    const nextVersion = await this.getNextVersion(projectId);

    return this.create(
      projectId,
      nextVersion,
      {
        problem: source.problem,
        customerSegments: source.customerSegments,
        uniqueValueProposition: source.uniqueValueProposition,
        solution: source.solution,
        channels: source.channels,
        revenueStreams: source.revenueStreams,
        costStructure: source.costStructure,
        keyMetrics: source.keyMetrics,
        unfairAdvantage: source.unfairAdvantage,
      },
      false
    );
  }

  static async deleteVersion(projectId: string, analysisVersion: number): Promise<LeanCanvas | null> {
    const existing = await this.getVersionForProject(projectId, analysisVersion);
    if (!existing) return null;

    return prisma.leanCanvas.delete({
      where: { id: existing.id },
    });
  }
}
