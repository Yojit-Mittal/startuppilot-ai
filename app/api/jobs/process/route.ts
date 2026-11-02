import { NextResponse } from 'next/server';
import { z } from 'zod';
import { WorkerService } from '@/services/jobs';
import { LoggingService, PerformanceService, SecurityService } from '@/services/system';

const processJobSchema = z.object({
  jobId: z.string().uuid(),
});

export async function POST(request: Request) {
  const started = performance.now();
  const secret = process.env.JOB_WORKER_SECRET;
  if (!secret && isProductionRuntime()) {
    LoggingService.error('security', 'Job worker secret is not configured in production');
    PerformanceService.record('request', performance.now() - started);
    return NextResponse.json({ error: 'Worker is not configured' }, { status: 503 });
  }

  if (secret) {
    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (token !== secret) {
      LoggingService.warn('security', 'Rejected job worker request', { authorization: token ? '[present]' : '[missing]' });
      PerformanceService.record('request', performance.now() - started);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const body = await request.json().catch(() => ({}));
  const parsed = processJobSchema.safeParse(body);
  if (!parsed.success) {
    LoggingService.warn('security', 'Invalid job worker payload', { issues: parsed.error.issues.length });
    PerformanceService.record('request', performance.now() - started);
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }

  try {
    const processed = await WorkerService.processJob(SecurityService.validateJson(processJobSchema, parsed.data).jobId);
    if (processed.status === 'not_found') {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    if (processed.status === 'retry') {
      return NextResponse.json({ processed: false, retry: true }, { status: 503 });
    }
    return NextResponse.json({ processed: processed.processed, status: processed.status });
  } catch (error) {
    LoggingService.error('error', 'Job worker failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return NextResponse.json({ error: 'Failed to process job' }, { status: 500 });
  } finally {
    PerformanceService.record('request', performance.now() - started);
  }
}

function isProductionRuntime() {
  return process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_DEPLOYMENT_ENV === 'production' || process.env.VERCEL === '1';
}
