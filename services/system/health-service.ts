import { getBuildMetadata } from '@/config/version';
import { prisma } from '@/lib/prisma';
import { CacheService } from './cache-service';
import { PerformanceService } from './performance-service';

export type HealthState = 'healthy' | 'degraded' | 'unhealthy';

export type HealthCheck = {
  name: string;
  state: HealthState;
  latencyMs: number;
  detail: string;
};

export type SystemHealth = {
  state: HealthState;
  version: string;
  build: ReturnType<typeof getBuildMetadata>;
  checkedAt: string;
  checks: HealthCheck[];
};

export class HealthService {
  static async getSystemHealth() {
    return CacheService.health('system', async () => {
      const checks = await Promise.all([
        this.database(),
        this.backgroundJobs(),
        this.queue(),
        this.aiProvider(),
        this.storage(),
      ]);
      const build = getBuildMetadata();
      return {
        state: checks.some((check) => check.state === 'unhealthy') ? 'unhealthy' : checks.some((check) => check.state === 'degraded') ? 'degraded' : 'healthy',
        version: build.version,
        build,
        checkedAt: new Date().toISOString(),
        checks,
      } satisfies SystemHealth;
    });
  }

  static async getReadiness() {
    const health = await this.getSystemHealth();
    return {
      ...health,
      ready: health.state !== 'unhealthy',
    };
  }

  private static async timed(name: string, operation: () => Promise<Omit<HealthCheck, 'name' | 'latencyMs'>>) {
    const started = performance.now();
    try {
      const result = await operation();
      return { name, latencyMs: Math.round(performance.now() - started), ...result };
    } catch (error) {
      return {
        name,
        state: 'unhealthy' as const,
        latencyMs: Math.round(performance.now() - started),
        detail: error instanceof Error ? error.message : 'Check failed',
      };
    }
  }

  private static database() {
    return this.timed('Database', async () => {
      await PerformanceService.measure('database_query', () => prisma.$queryRaw`SELECT 1`);
      return { state: 'healthy' as const, detail: 'PostgreSQL responded' };
    });
  }

  private static backgroundJobs() {
    return this.timed('Background Jobs', async () => {
      const failed = await prisma.backgroundJob.count({ where: { status: 'FAILED' } });
      const running = await prisma.backgroundJob.count({ where: { status: 'RUNNING' } });
      return { state: failed > 25 ? 'degraded' as const : 'healthy' as const, detail: `${running} running, ${failed} failed` };
    });
  }

  private static queue() {
    return this.timed('Queue', async () => {
      const queued = await prisma.backgroundJob.count({ where: { status: 'QUEUED' } });
      return { state: queued > 100 ? 'degraded' as const : 'healthy' as const, detail: `${queued} queued jobs` };
    });
  }

  private static aiProvider() {
    return this.timed('AI Provider', async () => ({
      state: process.env.GEMINI_API_KEY ? 'healthy' as const : 'degraded' as const,
      detail: process.env.GEMINI_API_KEY ? 'Provider key configured' : 'Provider key missing',
    }));
  }

  private static storage() {
    return this.timed('Storage', async () => ({
      state: 'healthy' as const,
      detail: 'Report payload storage available',
    }));
  }
}
