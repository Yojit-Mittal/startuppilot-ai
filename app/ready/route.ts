import { NextResponse } from 'next/server';
import { HealthService, LoggingService, PerformanceService } from '@/services/system';

export async function GET() {
  const started = performance.now();
  try {
    const readiness = await HealthService.getReadiness();
    return NextResponse.json(readiness, { status: readiness.ready ? 200 : 503 });
  } catch (error) {
    LoggingService.error('error', 'Readiness check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return NextResponse.json({ ready: false, checkedAt: new Date().toISOString() }, { status: 503 });
  } finally {
    PerformanceService.record('request', performance.now() - started);
  }
}
