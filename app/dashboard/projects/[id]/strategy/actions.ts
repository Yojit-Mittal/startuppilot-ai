"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { ProjectRepository } from "@/repositories/project-repository";
import { StrategyService, StrategyVersionManager } from "@/services/strategy";
import { StrategyRepository } from "@/repositories/strategy-repository";
import { serializeStrategicAnalysis } from "@/lib/strategy/utils";
import type { Prisma, ProjectPermission } from "@prisma/client";
import type { StrategyFramework } from "@/lib/strategy/constants";
import { refreshHealthAfterMutation } from "@/services/health";

async function verifyProjectAccess(projectId: string, permission: ProjectPermission = "READ") {
  const user = await requireAuth("/dashboard/projects");
  if (!user) throw new Error("Unauthorized");

  const project = await ProjectRepository.findByIdForUser(user.id, projectId, permission);
  if (!project) {
    throw new Error("Project not found or unauthorized");
  }

  return { user, project };
}

export async function generateStrategyAnalysisAction(projectId: string) {
  try {
    const { project } = await verifyProjectAccess(projectId, "WRITE");

    const analysis = await StrategyService.generateAnalysis(project as unknown as import("@prisma/client").Project);

    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true, data: serializeStrategicAnalysis(analysis as Parameters<typeof serializeStrategicAnalysis>[0]) };
  } catch (error: unknown) {
    console.error("Failed to generate strategy analysis:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to generate strategy analysis" };
  }
}

function sanitizeFrameworkPatch(data: Record<string, unknown>) {
  const blocked = new Set(["id", "strategicAnalysisId", "createdAt", "updatedAt"]);
  return Object.fromEntries(Object.entries(data).filter(([key]) => !blocked.has(key)));
}

export async function getStrategyAnalysis(projectId: string, version?: number) {
  try {
    await verifyProjectAccess(projectId, "READ");
    const analysis = version
      ? await StrategyRepository.getAnalysisByVersion(projectId, version)
      : await StrategyRepository.getLatestAnalysis(projectId);

    if (!analysis) return null;
    return serializeStrategicAnalysis(analysis as Parameters<typeof serializeStrategicAnalysis>[0]);
  } catch (error) {
    console.error("Failed to get strategy analysis:", error);
    return null;
  }
}

export async function getStrategyVersionHistory(projectId: string) {
  try {
    await verifyProjectAccess(projectId, "READ");
    const history = await StrategyRepository.getVersionHistory(projectId);
    return history.map((h) => ({
      analysisVersion: h.analysisVersion,
      createdAt: h.createdAt.toISOString(),
      generatedByAI: h.generatedByAI,
    }));
  } catch (error) {
    console.error("Failed to get strategy history:", error);
    return [];
  }
}

export async function updateStrategyFrameworkAction(
  projectId: string,
  framework: StrategyFramework,
  entityId: string,
  data: Record<string, unknown>
) {
  try {
    await verifyProjectAccess(projectId, "WRITE");
    const safeData = sanitizeFrameworkPatch(data);

    switch (framework) {
      case "swot":
        await StrategyRepository.updateSwot(projectId, entityId, safeData as Prisma.SWOTAnalysisUpdateInput);
        break;
      case "businessModel":
        await StrategyRepository.updateBusinessModel(projectId, entityId, safeData as Prisma.BusinessModelCanvasUpdateInput);
        break;
      case "porterForces":
        await StrategyRepository.updatePorterForces(projectId, entityId, safeData as Prisma.PortersFiveForcesUpdateInput);
        break;
      case "pestel":
        await StrategyRepository.updatePestel(projectId, entityId, safeData as Prisma.PESTELAnalysisUpdateInput);
        break;
      default:
        throw new Error(`Unknown framework: ${framework}`);
    }

    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to update strategy framework:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to update" };
  }
}

export async function restoreStrategyVersionAction(projectId: string, version: number) {
  try {
    await verifyProjectAccess(projectId, "WRITE");

    await StrategyVersionManager.restoreVersion(projectId, version);

    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to restore strategy version:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to restore version" };
  }
}

export async function deleteStrategyVersionAction(projectId: string, version: number) {
  try {
    await verifyProjectAccess(projectId, "WRITE");

    await StrategyVersionManager.deleteVersion(projectId, version);

    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to delete strategy version:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete version" };
  }
}
