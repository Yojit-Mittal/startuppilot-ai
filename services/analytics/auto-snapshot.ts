import { AnalyticsService } from './analytics-service';
import type { Prisma } from '@prisma/client';

export async function refreshAnalyticsAfterMutation(projectId: string, event?: { eventType: string; eventName: string; metadata?: Prisma.InputJsonValue }) {
  try {
    await AnalyticsService.createSnapshot(projectId, event);
  } catch (error) {
    console.error('Failed to refresh analytics snapshot:', error);
  }
}
