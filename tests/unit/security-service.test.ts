import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { SecurityService } from '@/services/system/security-service';

describe('SecurityService', () => {
  it('emits required production security headers', () => {
    const headers = SecurityService.headers(false);
    expect(headers['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    expect(headers['Content-Security-Policy']).toContain("script-src 'self' 'unsafe-inline'");
    expect(headers['Strict-Transport-Security']).toContain('max-age=31536000');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['Cross-Origin-Embedder-Policy']).toBe('credentialless');
  });

  it('keeps development CSP compatible with Next dev tooling', () => {
    const headers = SecurityService.headers(true);
    expect(headers['Content-Security-Policy']).toContain("'unsafe-eval'");
    expect(headers['Cross-Origin-Embedder-Policy']).toBe('unsafe-none');
  });

  it('rejects cross-origin and malformed unsafe requests', () => {
    expect(SecurityService.isTrustedOrigin('https://app.example.com/dashboard', 'https://app.example.com')).toBe(true);
    expect(SecurityService.isTrustedOrigin('https://app.example.com/dashboard', 'https://evil.example.com')).toBe(false);
    expect(SecurityService.isTrustedOrigin('https://app.example.com/dashboard', 'null')).toBe(false);
    expect(SecurityService.isTrustedOrigin('https://app.example.com/dashboard', null)).toBe(false);
  });

  it('sanitizes text for defensive output rendering', () => {
    const sanitized = SecurityService.sanitizeText('<script data-x=\'`\'>&"');
    expect(sanitized).toContain('&lt;script');
    expect(sanitized).toContain('&#39;&#96;&#39;');
    expect(sanitized).toContain('&amp;&quot;');
  });

  it('limits repeated requests by client key', () => {
    const key = crypto.randomUUID();
    expect(SecurityService.rateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(SecurityService.rateLimit(key, 2, 60_000).remaining).toBe(0);
    expect(SecurityService.rateLimit(key, 2, 60_000).allowed).toBe(false);
  });

  it('validates JSON payloads with Zod', () => {
    const schema = z.object({ id: z.string().uuid() });
    const id = crypto.randomUUID();
    expect(SecurityService.validateJson(schema, { id })).toEqual({ id });
    expect(() => SecurityService.validateJson(schema, { id: 'bad' })).toThrow('Invalid request payload');
  });
});
