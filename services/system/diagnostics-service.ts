import { LoggingService } from './logging-service';
import { HealthService } from './health-service';
import { MonitoringService } from './monitoring-service';

export class DiagnosticsService {
  static async runDiagnostics() {
    const [health, performance] = await Promise.all([
      HealthService.getSystemHealth(),
      MonitoringService.getPerformanceMetrics(),
    ]);

    const recommendations = [
      health.state === 'healthy' ? 'All core system checks are healthy.' : 'Review degraded or unhealthy checks before deployment.',
      performance.queueHealth.state === 'healthy' ? 'Background queue is within normal thresholds.' : 'Drain or inspect queued and failed jobs.',
      performance.errorRate === 0 ? 'No in-memory application errors captured.' : 'Inspect recent application and security logs.',
    ];

    LoggingService.info('audit', 'Diagnostics executed', { state: health.state });

    return {
      health,
      performance,
      recommendations,
      generatedAt: new Date().toISOString(),
    };
  }
}
