"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { ProjectRepository } from "@/repositories/project-repository";
import { CompetitorService, CompetitorVersionManager } from "@/services/competitors";
import { CompetitorRepository } from "@/repositories/competitor-repository";
import { serializeCompetitorAnalysis } from "@/lib/competitors/utils";
import type { Prisma, ProjectPermission } from "@prisma/client";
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

export async function generateCompetitorAnalysisAction(projectId: string) {
  try {
    const { project } = await verifyProjectAccess(projectId, "WRITE");
    
    const analysis = await CompetitorService.generateAnalysis(project as unknown as import("@prisma/client").Project);
    
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true, data: serializeCompetitorAnalysis(analysis) };
  } catch (error: unknown) {
    console.error("Failed to generate competitor analysis:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to generate competitor analysis" };
  }
}

export async function getCompetitorAnalysis(projectId: string, version?: number) {
  try {
    await verifyProjectAccess(projectId, "READ");
    const analysis = version 
      ? await CompetitorRepository.getAnalysisByVersion(projectId, version)
      : await CompetitorRepository.getLatestAnalysis(projectId);
      
    if (!analysis) return null;
    return serializeCompetitorAnalysis(analysis);
  } catch (error) {
    console.error("Failed to get competitor analysis:", error);
    return null;
  }
}

export async function getCompetitorVersionHistory(projectId: string) {
  try {
    await verifyProjectAccess(projectId, "READ");
    const history = await CompetitorRepository.getVersionHistory(projectId);
    return history.map(h => ({
      analysisVersion: h.analysisVersion,
      createdAt: h.createdAt.toISOString(),
      generatedByAI: h.generatedByAI
    }));
  } catch (error) {
    console.error("Failed to get competitor history:", error);
    return [];
  }
}

export async function updateCompetitorAction(projectId: string, competitorId: string, data: Prisma.CompetitorUpdateInput) {
  try {
    await verifyProjectAccess(projectId, "WRITE");
    
    await CompetitorRepository.updateCompetitor(projectId, competitorId, data);
    
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to update competitor:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to update competitor" };
  }
}

export async function deleteCompetitorAction(projectId: string, competitorId: string) {
  try {
    await verifyProjectAccess(projectId, "WRITE");
    
    await CompetitorRepository.deleteCompetitor(projectId, competitorId);
    
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to delete competitor:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete competitor" };
  }
}

export async function restoreCompetitorAnalysisVersionAction(projectId: string, version: number) {
  try {
    await verifyProjectAccess(projectId, "WRITE");
    
    // Will duplicate the old version and bump version number
    await CompetitorVersionManager.restoreVersion(projectId, version);
    
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to restore version:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to restore version" };
  }
}
