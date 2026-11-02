'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth/session';
import { projectIdSchema } from '@/lib/projects/validation';
import { analyticsExportSchema, analyticsRangeSchema } from '@/lib/analytics/validation';
import { ProjectRepository } from '@/repositories/project-repository';
import { AnalyticsService } from '@/services/analytics';
import { NotificationService } from '@/services/notifications';
import { ActivityRepository } from '@/repositories/activity-repository';
import type { ProjectPermission } from '@prisma/client';

async function verifyProjectAccess(projectId: string, permission: ProjectPermission = 'READ') {
  const user = await requireAuth('/dashboard/projects');
  const parsed = projectIdSchema.safeParse(projectId);
  if (!parsed.success) throw new Error('Invalid project id');
  const project = await ProjectRepository.findByIdForUser(user.id, parsed.data, permission);
  if (!project) throw new Error('Project not found or access denied');
  return { user, project };
}

export async function getAnalytics(projectId: string, input?: unknown) {
  try {
    await verifyProjectAccess(projectId);
    const range = analyticsRangeSchema.parse(input ?? {});
    return await AnalyticsService.getAnalytics(projectId, range);
  } catch {
    return null;
  }
}

export async function refreshAnalytics(projectId: string) {
  try {
    await verifyProjectAccess(projectId);
    await verifyProjectAccess(projectId, 'WRITE');
    const snapshot = await AnalyticsService.createSnapshot(projectId, { eventType: 'Analytics', eventName: 'Analytics Refreshed' });
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { success: true as const, data: { ...snapshot, snapshotDate: snapshot.snapshotDate.toISOString(), createdAt: snapshot.createdAt.toISOString() } };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to refresh analytics' };
  }
}

export async function createSnapshot(projectId: string) {
  return refreshAnalytics(projectId);
}

export async function getAnalyticsHistory(projectId: string, input?: unknown) {
  try {
    await verifyProjectAccess(projectId);
    const range = analyticsRangeSchema.parse(input ?? {});
    return await AnalyticsService.history(projectId, range);
  } catch {
    return [];
  }
}

export async function exportAnalytics(projectId: string, input: unknown) {
  try {
    const { user } = await verifyProjectAccess(projectId);
    const request = analyticsExportSchema.parse(input);
    if (request.format === 'PNG') return { success: false as const, error: 'PNG exports are created in the browser from the dashboard canvas.' };
    const payload = await AnalyticsService.export(projectId, request);
    await ActivityRepository.create({ userId: user.id, projectId, eventType: 'Report Exported', message: `Analytics were exported as ${request.format}.`, metadata: { format: request.format } });
    await NotificationService.success(user.id, 'Export completed', `Analytics were exported as ${request.format}.`, `/dashboard/projects/${projectId}?tab=analytics`, { projectId, format: request.format });
    return { success: true as const, data: payload };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'Failed to export analytics' };
  }
}
