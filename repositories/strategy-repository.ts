import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type { GenerateStrategyOutput } from "@/lib/strategy/validation";

export class StrategyRepository {
  static async getLatestAnalysis(projectId: string) {
    return prisma.strategicAnalysis.findFirst({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
      include: {
        swot: true,
        businessModel: true,
        porterForces: true,
        pestel: true,
      },
    });
  }

  static async getAnalysisByVersion(projectId: string, version: number) {
    return prisma.strategicAnalysis.findUnique({
      where: {
        projectId_analysisVersion: {
          projectId,
          analysisVersion: version,
        },
      },
      include: {
        swot: true,
        businessModel: true,
        porterForces: true,
        pestel: true,
      },
    });
  }

  static async getVersionHistory(projectId: string) {
    return prisma.strategicAnalysis.findMany({
      where: { projectId },
      orderBy: { analysisVersion: "desc" },
      select: {
        analysisVersion: true,
        createdAt: true,
        generatedByAI: true,
      },
    });
  }

  static async createAnalysis(
    projectId: string,
    data: GenerateStrategyOutput,
    generatedByAI: boolean = true
  ) {
    return prisma.$transaction(async (tx) => {
      const latest = await tx.strategicAnalysis.findFirst({
        where: { projectId },
        orderBy: { analysisVersion: "desc" },
        select: { analysisVersion: true },
      });

      const nextVersion = latest ? latest.analysisVersion + 1 : 1;

      return tx.strategicAnalysis.create({
        data: {
          project: { connect: { id: projectId } },
          analysisVersion: nextVersion,
          generatedByAI,
          swot: {
            create: data.swot,
          },
          businessModel: {
            create: data.businessModel,
          },
          porterForces: {
            create: data.porterForces,
          },
          pestel: {
            create: data.pestel,
          },
        },
        include: {
          swot: true,
          businessModel: true,
          porterForces: true,
          pestel: true,
        },
      });
    });
  }

  static async updateSwot(projectId: string, swotId: string, data: Prisma.SWOTAnalysisUpdateInput) {
    const existing = await prisma.sWOTAnalysis.findFirst({
      where: { id: swotId, strategicAnalysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error("SWOT analysis not found or access denied");

    return prisma.sWOTAnalysis.update({
      where: { id: existing.id },
      data,
    });
  }

  static async updateBusinessModel(projectId: string, bmcId: string, data: Prisma.BusinessModelCanvasUpdateInput) {
    const existing = await prisma.businessModelCanvas.findFirst({
      where: { id: bmcId, strategicAnalysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error("Business model canvas not found or access denied");

    return prisma.businessModelCanvas.update({
      where: { id: existing.id },
      data,
    });
  }

  static async updatePorterForces(projectId: string, porterId: string, data: Prisma.PortersFiveForcesUpdateInput) {
    const existing = await prisma.portersFiveForces.findFirst({
      where: { id: porterId, strategicAnalysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error("Porter's Five Forces not found or access denied");

    return prisma.portersFiveForces.update({
      where: { id: existing.id },
      data,
    });
  }

  static async updatePestel(projectId: string, pestelId: string, data: Prisma.PESTELAnalysisUpdateInput) {
    const existing = await prisma.pESTELAnalysis.findFirst({
      where: { id: pestelId, strategicAnalysis: { projectId } },
      select: { id: true },
    });
    if (!existing) throw new Error("PESTEL analysis not found or access denied");

    return prisma.pESTELAnalysis.update({
      where: { id: existing.id },
      data,
    });
  }

  static async deleteAnalysisVersion(projectId: string, version: number) {
    return prisma.strategicAnalysis.delete({
      where: {
        projectId_analysisVersion: {
          projectId,
          analysisVersion: version,
        },
      },
    });
  }
}
