import { AnalyticsService } from '@/services/analytics';
import { HealthCalculator } from '@/services/health';
import { NotificationService } from '@/services/notifications';

export class AutomationService {
  static async refreshProjectSignals(projectId: string, userId: string, label: string) {
    await HealthCalculator.refreshProjectHealth(projectId);
    await AnalyticsService.createSnapshot(projectId, {
      eventType: 'Automation',
      eventName: label,
      metadata: { source: 'automation-engine' },
    });
    await NotificationService.info(
      userId,
      'Health dashboard updated',
      `${label} refreshed health, analytics, completeness, investor readiness, and report metadata signals.`,
      `/dashboard/projects/${projectId}?tab=health`,
      { projectId, label }
    );
  }
}
