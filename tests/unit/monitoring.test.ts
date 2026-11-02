import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoggingService, PerformanceService } from '@/services/system';

describe('system monitoring primitives', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('records performance metrics', () => {
    PerformanceService.reset();
    PerformanceService.record('request', 24.4);
    PerformanceService.record('request', 35.6);
    const metric = PerformanceService.snapshot().find((item) => item.name === 'request');
    expect(metric?.count).toBe(2);
    expect(metric?.averageMs).toBe(30);
    expect(metric?.maxMs).toBe(36);
  });

  it('measures async operations and resets metrics', async () => {
    PerformanceService.reset();
    await PerformanceService.measure('server_action', async () => 'ok');
    expect(PerformanceService.snapshot().find((item) => item.name === 'server_action')?.count).toBe(1);
    PerformanceService.reset();
    expect(PerformanceService.snapshot()).toEqual([]);
  });

  it('redacts sensitive log context', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const entry = LoggingService.warn('security', 'Suspicious request', { authorization: 'Bearer secret', path: '/admin', body: 'x'.repeat(260) });
    expect(entry.context.authorization).toBe('[redacted]');
    expect(entry.context.path).toBe('/admin');
    expect(String(entry.context.body)).toHaveLength(243);
  });

  it('filters logs by severity and category', () => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    LoggingService.debug('application', 'Debug sample');
    LoggingService.info('audit', 'Audit sample');
    const logs = LoggingService.list({ level: 'INFO', category: 'audit', limit: 1 });
    expect(logs).toHaveLength(1);
    expect(logs[0].category).toBe('audit');
  });

  it('routes error and fatal logs to console.error', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(LoggingService.error('error', 'Error sample').level).toBe('ERROR');
    expect(LoggingService.fatal('error', 'Fatal sample').level).toBe('FATAL');
    expect(errorSpy).toHaveBeenCalledTimes(2);
    expect(LoggingService.list().length).toBeGreaterThan(0);
  });
});
