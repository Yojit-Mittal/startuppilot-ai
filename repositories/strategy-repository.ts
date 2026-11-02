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

  static async updateSwot(swotId: string, data: Prisma.SWOTAnalysisUpdateInput) {
    return prisma.sWOTAnalysis.update({
      where: { id: swotId },
      data,
    });
  }

  static async updateBusinessModel(bmcId: string, data: Prisma.BusinessModelCanvasUpdateInput) {
    return prisma.businessModelCanvas.update({
      where: { id: bmcId },
      data,
    });
  }

  static async updatePorterForces(porterId: string, data: Prisma.PortersFiveForcesUpdateInput) {
    return prisma.portersFiveForces.update({
      where: { id: porterId },
      data,
    });
  }

  static async updatePestel(pestelId: string, data: Prisma.PESTELAnalysisUpdateInput) {
    return prisma.pESTELAnalysis.update({
      where: { id: pestelId },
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
