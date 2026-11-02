export type MetricName =
  | 'request'
  | 'server_action'
  | 'database_query'
  | 'ai_request'
  | 'background_job'
  | 'cache_hit'
  | 'cache_miss';

export type PerformanceMetric = {
  name: MetricName;
  count: number;
  totalMs: number;
  averageMs: number;
  maxMs: number;
  lastMs: number;
  updatedAt: string;
};

const metrics = new Map<MetricName, Omit<PerformanceMetric, 'averageMs'>>();

export class PerformanceService {
  static record(name: MetricName, durationMs: number) {
    const current = metrics.get(name);
    const next = {
      name,
      count: (current?.count ?? 0) + 1,
      totalMs: (current?.totalMs ?? 0) + durationMs,
      maxMs: Math.max(current?.maxMs ?? 0, durationMs),
      lastMs: durationMs,
      updatedAt: new Date().toISOString(),
    };
    metrics.set(name, next);
    return this.toMetric(next);
  }

  static async measure<T>(name: MetricName, operation: () => Promise<T>) {
    const started = performance.now();
    try {
      return await operation();
    } finally {
      this.record(name, performance.now() - started);
    }
  }

  static snapshot() {
    return Array.from(metrics.values()).map((metric) => this.toMetric(metric));
  }

  static reset() {
    metrics.clear();
  }

  private static toMetric(metric: Omit<PerformanceMetric, 'averageMs'>): PerformanceMetric {
    return {
      ...metric,
      averageMs: metric.count ? Math.round(metric.totalMs / metric.count) : 0,
      totalMs: Math.round(metric.totalMs),
      maxMs: Math.round(metric.maxMs),
      lastMs: Math.round(metric.lastMs),
    };
  }
}
