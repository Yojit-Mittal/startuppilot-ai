'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth/session';
import { projectIdSchema } from '@/lib/projects/validation';
import { ProjectRepository } from '@/repositories/project-repository';
import { HealthCalculator } from '@/services/health';
import type { ProjectPermission } from '@prisma/client';

async function verifyProjectAccess(projectId: string, permission: ProjectPermission = 'READ') {
  const user = await requireAuth('/dashboard/projects');
  const parsed = projectIdSchema.safeParse(projectId);
  if (!parsed.success) throw new Error('Invalid project id');

  const project = await ProjectRepository.findByIdForUser(user.id, parsed.data, permission);
  if (!project) throw new Error('Project not found or access denied');
  return project;
}

export async function calculateHealth(projectId: string) {
  try {
    const project = await verifyProjectAccess(projectId, 'WRITE');
    const snapshot = await HealthCalculator.refreshProjectHealth(project.id);
    revalidatePath(`/dashboard/projects/${project.id}`);
    return {
      success: true as const,
      data: {
        ...snapshot,
        lastCalculatedAt: snapshot.lastCalculatedAt.toISOString(),
        createdAt: snapshot.createdAt.toISOString(),
        updatedAt: snapshot.updatedAt.toISOString(),
      },
    };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to calculate health' };
  }
}

export async function getHealthDashboard(projectId: string) {
  try {
    const project = await verifyProjectAccess(projectId);
    return await HealthCalculator.getDashboard(project.id);
  } catch {
    return null;
  }
}

export async function refreshHealth(projectId: string) {
  const result = await calculateHealth(projectId);
  if (result.success) revalidatePath(`/dashboard/projects/${projectId}`);
  return result;
}
