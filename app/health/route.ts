import { NextResponse } from 'next/server';
import { HealthService, LoggingService, PerformanceService } from '@/services/system';

export async function GET() {
  const started = performance.now();
  try {
    const health = await HealthService.getSystemHealth();
    const status = health.state === 'unhealthy' ? 503 : 200;
    return NextResponse.json(health, { status });
  } catch (error) {
    LoggingService.error('error', 'Health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return NextResponse.json({ state: 'unhealthy', checkedAt: new Date().toISOString() }, { status: 503 });
  } finally {
    PerformanceService.record('request', performance.now() - started);
  }
}
