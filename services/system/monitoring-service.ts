import { prisma } from '@/lib/prisma';
import { LoggingService } from './logging-service';
import { PerformanceService } from './performance-service';

export class MonitoringService {
  static async getPerformanceMetrics() {
    const [queuedJobs, failedJobs] = await Promise.all([
      prisma.backgroundJob.count({ where: { status: 'QUEUED' } }),
      prisma.backgroundJob.count({ where: { status: 'FAILED' } }),
    ]);

    return {
      metrics: PerformanceService.snapshot(),
      queueHealth: {
        queuedJobs,
        failedJobs,
        state: queuedJobs > 100 || failedJobs > 25 ? 'degraded' as const : 'healthy' as const,
      },
      errorRate: errorRate(),
      averageResponseTimeMs: average('request'),
      aiLatencyMs: average('ai_request'),
      databaseLatencyMs: average('database_query'),
      capturedAt: new Date().toISOString(),
    };
  }

  static getApplicationLogs() {
    return LoggingService.list({ limit: 100 });
  }
}

function errorRate() {
  const logs = LoggingService.list({ limit: 200 });
  if (!logs.length) return 0;
  return Math.round((logs.filter((log) => log.level === 'ERROR' || log.level === 'FATAL').length / logs.length) * 100);
}

function average(name: 'request' | 'ai_request' | 'database_query') {
  return PerformanceService.snapshot().find((metric) => metric.name === name)?.averageMs ?? 0;
}
