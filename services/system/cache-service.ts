import { PerformanceService } from './performance-service';

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const cache = new Map<string, CacheEntry<unknown>>();

export class CacheService {
  static server<T>(key: string, loader: () => Promise<T>, ttlMs = 30_000) {
    return this.remember(`server:${key}`, ttlMs, loader);
  }

  static query<T>(key: string, loader: () => Promise<T>, ttlMs = 20_000) {
    return this.remember(`query:${key}`, ttlMs, loader);
  }

  static analytics<T>(key: string, loader: () => Promise<T>, ttlMs = 60_000) {
    return this.remember(`analytics:${key}`, ttlMs, loader);
  }

  static health<T>(key: string, loader: () => Promise<T>, ttlMs = 15_000) {
    return this.remember(`health:${key}`, ttlMs, loader);
  }

  static copilotContext<T>(key: string, loader: () => Promise<T>, ttlMs = 45_000) {
    return this.remember(`copilot:${key}`, ttlMs, loader);
  }

  static async remember<T>(key: string, ttlMs: number, loader: () => Promise<T>) {
    const now = Date.now();
    const cached = cache.get(key) as CacheEntry<T> | undefined;
    if (cached && cached.expiresAt > now) {
      PerformanceService.record('cache_hit', 0);
      return cached.value;
    }

    PerformanceService.record('cache_miss', 0);
    const value = await loader();
    cache.set(key, { value, expiresAt: now + ttlMs });
    return value;
  }

  static invalidate(prefix?: string) {
    if (!prefix) {
      cache.clear();
      return;
    }

    for (const key of cache.keys()) {
      if (key.startsWith(prefix)) cache.delete(key);
    }
  }
}
