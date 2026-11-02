"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { projectIdSchema } from "@/lib/projects/validation";
import { analysisVersionSchema } from "@/lib/analysis/validation";
import { serializeAnalysis } from "@/lib/analysis/utils";
import { AnalysisRepository } from "@/repositories/analysis-repository";
import { AnalysisService, toFriendlyAiError } from "@/services/ai";
import { refreshHealthAfterMutation } from "@/services/health";
import type { ProjectPermission } from "@prisma/client";

export type AnalysisActionState = {
  ok: boolean;
  message: string;
  analysisId?: string;
  analysisVersion?: number;
};

async function requireOwnedProject(projectId: string, permission: ProjectPermission = "READ") {
  const user = await requireAuth("/dashboard/projects");
  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) return null;

  return AnalysisRepository.findProjectForUser(user.id, id.data, permission);
}

function revalidateProject(projectId: string) {
  revalidatePath(`/dashboard/projects/${projectId}`);
}

export async function generateAnalysis(projectId: string): Promise<AnalysisActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");

  if (!project) {
    return { ok: false, message: "Project not found." };
  }

  if (project.deletedAt) {
    return { ok: false, message: "Restore this project before generating an analysis." };
  }

  try {
    const analysis = await AnalysisService.generate(project);
    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);

    return {
      ok: true,
      message: "AI analysis generated.",
      analysisId: analysis.id,
      analysisVersion: analysis.analysisVersion,
    };
  } catch (error) {
    return {
      ok: false,
      message: toFriendlyAiError(error),
    };
  }
}

export async function getAnalysis(projectId: string, version?: number) {
  const project = await requireOwnedProject(projectId);
  if (!project) return null;

  const parsedVersion = version ? analysisVersionSchema.safeParse(version) : null;
  if (parsedVersion && !parsedVersion.success) return null;

  const analysis = await AnalysisRepository.getVersionForProject(project.id, parsedVersion?.data);
  return analysis ? serializeAnalysis(analysis) : null;
}

export async function getAnalysisHistory(projectId: string) {
  const project = await requireOwnedProject(projectId);
  if (!project) return [];

  const analyses = await AnalysisRepository.getHistoryForProject(project.id);
  return analyses.map(serializeAnalysis);
}

export async function deleteAnalysisVersion(projectId: string, version: number): Promise<AnalysisActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");
  const parsedVersion = analysisVersionSchema.safeParse(version);

  if (!project || !parsedVersion.success) {
    return { ok: false, message: "Analysis version not found." };
  }

  const deleted = await AnalysisRepository.deleteVersion(project.id, parsedVersion.data);
  if (!deleted) {
    return { ok: false, message: "Analysis version not found." };
  }

  await refreshHealthAfterMutation(project.id);
  revalidateProject(project.id);

  return {
    ok: true,
    message: "Analysis version deleted.",
    analysisVersion: deleted.analysisVersion,
  };
}
