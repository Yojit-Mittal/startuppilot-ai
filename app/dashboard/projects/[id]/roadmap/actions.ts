'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth/session';
import { ProjectRepository } from '@/repositories/project-repository';
import { RoadmapService } from '@/services/roadmap/roadmap-service';
import { RoadmapVersionManager } from '@/services/roadmap/version-manager';
import { RoadmapRepository } from '@/repositories/roadmap-repository';
import { serializeRoadmap } from '@/lib/roadmap/utils';
import { toFriendlyAiError } from '@/services/ai/errors';
import { Prisma, type ProjectPermission } from '@prisma/client';
import { roadmapPhaseUpdateSchema, roadmapTaskUpdateSchema, roadmapUpdateSchema } from '@/lib/roadmap/validation';
import { z } from 'zod';
import { refreshHealthAfterMutation } from '@/services/health';

async function verifyProjectAccess(projectId: string, allowDeleted = false, permission: ProjectPermission = 'READ') {
  const user = await requireAuth();
  const project = await ProjectRepository.findByIdForUser(user.id, projectId, permission);
  if (!project) {
    throw new Error('Project not found or access denied');
  }
  if (project.deletedAt && !allowDeleted) {
    throw new Error('Deleted projects cannot be changed');
  }
  return project;
}

export async function generateRoadmapAction(projectId: string) {
  try {
    const project = await verifyProjectAccess(projectId, false, 'WRITE');
    const serializedRoadmap = await RoadmapService.generateRoadmap(project as unknown as import('@prisma/client').Project);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true, data: serializedRoadmap };
  } catch (error) {
    return { success: false, error: toFriendlyAiError(error) };
  }
}

export async function getRoadmap(projectId: string, version?: number) {
  try {
    await verifyProjectAccess(projectId, true);
    let roadmap;
    if (version) {
      roadmap = await RoadmapRepository.getRoadmapByVersion(projectId, version);
    } else {
      roadmap = await RoadmapRepository.getLatestRoadmap(projectId);
    }
    return roadmap ? serializeRoadmap(roadmap) : null;
  } catch (error) {
    return null;
  }
}

export async function getRoadmapVersionHistory(projectId: string) {
  try {
    await verifyProjectAccess(projectId, true);
    const history = await RoadmapRepository.getVersionHistory(projectId);
    return history.map((h) => ({
      analysisVersion: h.analysisVersion,
      createdAt: h.createdAt.toISOString(),
      generatedByAI: h.generatedByAI,
    }));
  } catch (error) {
    return [];
  }
}

export async function updateTaskAction(projectId: string, taskId: string, data: unknown) {
  try {
    await verifyProjectAccess(projectId, false, 'WRITE');
    const task = await RoadmapRepository.taskBelongsToProject(taskId, projectId);
    if (!task) throw new Error('Task not found or access denied');
    const validated = roadmapTaskUpdateSchema.parse(data);
    await RoadmapRepository.updateTask(taskId, validated as Prisma.RoadmapTaskUpdateInput);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update task' };
  }
}

export async function updatePhaseAction(projectId: string, phaseId: string, data: unknown) {
  try {
    await verifyProjectAccess(projectId, false, 'WRITE');
    const phase = await RoadmapRepository.phaseBelongsToProject(phaseId, projectId);
    if (!phase) throw new Error('Phase not found or access denied');
    const validated = roadmapPhaseUpdateSchema.parse(data);
    await RoadmapRepository.updatePhase(phaseId, validated as Prisma.RoadmapPhaseUpdateInput);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update phase' };
  }
}

export async function reorderRoadmapTasksAction(projectId: string, phaseId: string, taskIds: unknown) {
  try {
    await verifyProjectAccess(projectId, false, 'WRITE');
    const phase = await RoadmapRepository.phaseBelongsToProject(phaseId, projectId);
    if (!phase) throw new Error('Phase not found or access denied');
    const orderedTaskIds = z.array(z.string().uuid()).min(1).parse(taskIds);
    const phaseTaskIds = await RoadmapRepository.getTaskIdsForPhase(phaseId);
    if (
      phaseTaskIds.length !== orderedTaskIds.length ||
      new Set(orderedTaskIds).size !== orderedTaskIds.length ||
      orderedTaskIds.some((taskId) => !phaseTaskIds.includes(taskId))
    ) throw new Error('Task order must contain every task in the phase exactly once');
    await RoadmapRepository.reorderTasks(phaseId, orderedTaskIds);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to reorder tasks' };
  }
}

export async function updateRoadmapAction(projectId: string, roadmapId: string, data: unknown) {
  try {
    await verifyProjectAccess(projectId, false, 'WRITE');
    const roadmap = await RoadmapRepository.roadmapBelongsToProject(roadmapId, projectId);
    if (!roadmap) throw new Error('Roadmap not found or access denied');
    const validated = roadmapUpdateSchema.parse(data);
    await RoadmapRepository.updateRoadmap(roadmapId, validated as Prisma.ExecutionRoadmapUpdateInput);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to update roadmap' };
  }
}

export async function restoreRoadmapVersionAction(projectId: string, version: number) {
  try {
    await verifyProjectAccess(projectId, false, 'WRITE');
    await RoadmapVersionManager.restoreVersion(projectId, version);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to restore version' };
  }
}

export async function deleteRoadmapVersionAction(projectId: string, version: number) {
  try {
    await verifyProjectAccess(projectId, false, 'WRITE');
    await RoadmapVersionManager.deleteVersion(projectId, version);
    await refreshHealthAfterMutation(projectId);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete version' };
  }
}

export async function generateRoadmap(projectId: string) {
  return generateRoadmapAction(projectId);
}

export async function updateRoadmap(projectId: string, roadmapId: string, data: unknown) {
  return updateRoadmapAction(projectId, roadmapId, data);
}

export async function updateTask(projectId: string, taskId: string, data: unknown) {
  return updateTaskAction(projectId, taskId, data);
}

export async function restoreRoadmapVersion(projectId: string, version: number) {
  return restoreRoadmapVersionAction(projectId, version);
}

export async function deleteRoadmapVersion(projectId: string, version: number) {
  return deleteRoadmapVersionAction(projectId, version);
}
