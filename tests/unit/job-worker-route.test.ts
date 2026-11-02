import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  processJob: vi.fn(),
  logError: vi.fn(),
  logWarn: vi.fn(),
  record: vi.fn(),
}));

vi.mock('@/services/jobs', () => ({
  WorkerService: {
    processJob: mocks.processJob,
  },
}));

vi.mock('@/services/system', () => ({
  LoggingService: {
    error: mocks.logError,
    warn: mocks.logWarn,
  },
  PerformanceService: {
    record: mocks.record,
  },
  SecurityService: {
    validateJson: (_schema: unknown, data: unknown) => data,
  },
}));

import { POST } from '@/app/api/jobs/process/route';

describe('job worker route', () => {
  const originalEnv = { ...process.env };
  const jobId = '6f3bfa45-467b-4d2f-9b56-feb6f07f05ad';

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    process.env = { ...originalEnv, NODE_ENV: 'test' };
    mocks.processJob.mockReset();
    mocks.logError.mockReset();
    mocks.logWarn.mockReset();
    mocks.record.mockReset();
  });

  it('requires a worker secret in production', async () => {
    vi.stubEnv('VERCEL', '1');
    delete process.env.JOB_WORKER_SECRET;

    const response = await POST(jsonRequest({ jobId }));

    expect(response.status).toBe(503);
    expect(mocks.processJob).not.toHaveBeenCalled();
  });

  it('rejects invalid worker authorization', async () => {
    process.env.JOB_WORKER_SECRET = 'correct-secret';

    const response = await POST(jsonRequest({ jobId }, 'Bearer wrong-secret'));

    expect(response.status).toBe(401);
    expect(mocks.processJob).not.toHaveBeenCalled();
  });

  it('returns not found for nonexistent jobs', async () => {
    process.env.JOB_WORKER_SECRET = 'correct-secret';
    mocks.processJob.mockResolvedValue({ status: 'not_found', processed: false });

    const response = await POST(jsonRequest({ jobId }, 'Bearer correct-secret'));

    expect(response.status).toBe(404);
  });

  it('returns retryable failures as 503 for queue redelivery', async () => {
    process.env.JOB_WORKER_SECRET = 'correct-secret';
    mocks.processJob.mockResolvedValue({
      status: 'retry',
      processed: false,
      retryable: true,
      attempts: 1,
      maxAttempts: 3,
    });

    const response = await POST(jsonRequest({ jobId }, 'Bearer correct-secret'));

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ retry: true });
  });

  it('treats duplicate deliveries as successful no-ops', async () => {
    process.env.JOB_WORKER_SECRET = 'correct-secret';
    mocks.processJob.mockResolvedValue({ status: 'duplicate', processed: false, jobStatus: 'COMPLETED' });

    const response = await POST(jsonRequest({ jobId }, 'Bearer correct-secret'));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ processed: false, status: 'duplicate' });
  });
});

function jsonRequest(body: unknown, authorization?: string) {
  return new Request('https://startup.example.test/api/jobs/process', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: JSON.stringify(body),
  });
}
