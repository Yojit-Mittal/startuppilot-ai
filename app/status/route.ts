import { NextResponse } from 'next/server';
import { HealthService, MonitoringService, PerformanceService } from '@/services/system';

export async function GET() {
  const started = performance.now();
  try {
    const [health, performanceMetrics] = await Promise.all([
      HealthService.getSystemHealth(),
      MonitoringService.getPerformanceMetrics(),
    ]);
    return NextResponse.json({ health, performance: performanceMetrics }, { status: health.state === 'unhealthy' ? 503 : 200 });
  } finally {
    PerformanceService.record('request', performance.now() - started);
  }
}
