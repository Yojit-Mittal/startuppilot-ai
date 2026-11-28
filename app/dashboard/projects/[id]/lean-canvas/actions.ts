"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { serializeLeanCanvas } from "@/lib/lean-canvas/utils";
import { leanCanvasUpdateSchema, leanCanvasVersionSchema } from "@/lib/lean-canvas/validation";
import { projectIdSchema } from "@/lib/projects/validation";
import { AnalysisRepository } from "@/repositories/analysis-repository";
import { LeanCanvasRepository } from "@/repositories/lean-canvas-repository";
import { LeanCanvasService, VersionManager } from "@/services/leanCanvas";
import { toFriendlyAiError } from "@/services/ai";
import { refreshHealthAfterMutation } from "@/services/health";
import type { ProjectPermission } from "@prisma/client";

export type LeanCanvasActionState = {
  ok: boolean;
  message: string;
  canvasId?: string;
  analysisVersion?: number;
  fieldErrors?: Record<string, string[]>;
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

export async function generateLeanCanvas(projectId: string): Promise<LeanCanvasActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");

  if (!project) return { ok: false, message: "Project not found." };
  if (project.deletedAt) return { ok: false, message: "Restore this project before generating a Lean Canvas." };

  try {
    const canvas = await LeanCanvasService.generate(project);
    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);

    return {
      ok: true,
      message: "Lean Canvas generated.",
      canvasId: canvas.id,
      analysisVersion: canvas.analysisVersion,
    };
  } catch (error) {
    return {
      ok: false,
      message: toFriendlyAiError(error),
    };
  }
}

export async function getLeanCanvas(projectId: string, version?: number) {
  const project = await requireOwnedProject(projectId, "READ");
  if (!project) return null;

  const parsedVersion = version ? leanCanvasVersionSchema.safeParse(version) : null;
  if (parsedVersion && !parsedVersion.success) return null;

  const canvas = await LeanCanvasRepository.getVersionForProject(project.id, parsedVersion?.data);
  return canvas ? serializeLeanCanvas(canvas) : null;
}

export async function getLeanCanvasHistory(projectId: string) {
  const project = await requireOwnedProject(projectId, "READ");
  if (!project) return [];

  const history = await LeanCanvasRepository.getHistoryForProject(project.id);
  return history.map(serializeLeanCanvas);
}

export async function updateLeanCanvas(projectId: string, version: number, input: unknown): Promise<LeanCanvasActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");
  const parsedVersion = leanCanvasVersionSchema.safeParse(version);
  const parsedInput = leanCanvasUpdateSchema.safeParse(input);

  if (!project || !parsedVersion.success) return { ok: false, message: "Lean Canvas version not found." };

  if (!parsedInput.success) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsedInput.error.flatten().fieldErrors,
    };
  }

  try {
    const canvas = await LeanCanvasRepository.update(project.id, parsedVersion.data, parsedInput.data);
    if (!canvas) return { ok: false, message: "Lean Canvas version not found." };

    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);

    return {
      ok: true,
      message: "Lean Canvas saved.",
      canvasId: canvas.id,
      analysisVersion: canvas.analysisVersion,
    };
  } catch {
    return { ok: false, message: "Unable to save Lean Canvas. Please retry." };
  }
}

export async function saveLeanCanvas(projectId: string, version: number, input: unknown): Promise<LeanCanvasActionState> {
  return updateLeanCanvas(projectId, version, input);
}

export async function restoreVersion(projectId: string, version: number): Promise<LeanCanvasActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");
  const parsedVersion = leanCanvasVersionSchema.safeParse(version);

  if (!project || !parsedVersion.success) return { ok: false, message: "Lean Canvas version not found." };

  try {
    const canvas = await VersionManager.restoreVersion(project.id, parsedVersion.data);
    if (!canvas) return { ok: false, message: "Lean Canvas version not found." };

    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);

    return {
      ok: true,
      message: "Lean Canvas version restored.",
      canvasId: canvas.id,
      analysisVersion: canvas.analysisVersion,
    };
  } catch {
    return { ok: false, message: "Unable to restore this version. Please retry." };
  }
}

export async function deleteVersion(projectId: string, version: number): Promise<LeanCanvasActionState> {
  const project = await requireOwnedProject(projectId, "WRITE");
  const parsedVersion = leanCanvasVersionSchema.safeParse(version);

  if (!project || !parsedVersion.success) return { ok: false, message: "Lean Canvas version not found." };

  try {
    const deleted = await LeanCanvasRepository.deleteVersion(project.id, parsedVersion.data);
    if (!deleted) return { ok: false, message: "Lean Canvas version not found." };

    await refreshHealthAfterMutation(project.id);
    revalidateProject(project.id);

    return {
      ok: true,
      message: "Lean Canvas version deleted.",
      analysisVersion: deleted.analysisVersion,
    };
  } catch {
    return { ok: false, message: "Unable to delete this version. Please retry." };
  }
}
