import { HealthCalculator } from './health-calculator';
import { refreshAnalyticsAfterMutation } from '@/services/analytics/auto-snapshot';
import { NotificationService } from '@/services/notifications';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export async function refreshHealthAfterMutation(projectId: string, event?: { eventType: string; eventName: string; metadata?: Prisma.InputJsonValue }) {
  try {
    await HealthCalculator.refreshProjectHealth(projectId);
    await refreshAnalyticsAfterMutation(projectId, event ?? { eventType: 'Project Activity', eventName: 'Project Data Updated' });
    const project = await prisma.project.findUnique({ where: { id: projectId }, select: { userId: true } });
    if (project) {
      await NotificationService.info(project.userId, 'Health dashboard updated', 'Automation refreshed health, analytics, completeness, investor readiness, and report metadata.', `/dashboard/projects/${projectId}?tab=health`, { projectId });
    }
  } catch (error) {
    console.error('Failed to refresh health snapshot:', error);
  }
}
