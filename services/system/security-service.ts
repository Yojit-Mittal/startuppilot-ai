import { z } from 'zod';

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

const buckets = new Map<string, { count: number; resetAt: number }>();

export class SecurityService {
  static csp(isDevelopment = process.env.NODE_ENV !== 'production') {
    const scriptSrc = isDevelopment ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";
    return [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://*.supabase.co https://generativelanguage.googleapis.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      'upgrade-insecure-requests',
    ].join('; ');
  }

  static headers(isDevelopment = process.env.NODE_ENV !== 'production') {
    return {
      'Content-Security-Policy': this.csp(isDevelopment),
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': isDevelopment ? 'unsafe-none' : 'credentialless',
    };
  }

  static isTrustedOrigin(requestUrl: string, origin: string | null) {
    if (!origin) return false;
    try {
      return new URL(origin).origin === new URL(requestUrl).origin;
    } catch {
      return false;
    }
  }

  static rateLimit(key: string, limit = 120, windowMs = 60_000): RateLimitResult {
    const now = Date.now();
    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      const resetAt = now + windowMs;
      buckets.set(key, { count: 1, resetAt });
      return { allowed: true, remaining: limit - 1, resetAt };
    }

    current.count += 1;
    return {
      allowed: current.count <= limit,
      remaining: Math.max(0, limit - current.count),
      resetAt: current.resetAt,
    };
  }

  static validateJson<T>(schema: z.Schema<T>, value: unknown) {
    const parsed = schema.safeParse(value);
    if (!parsed.success) throw new Error('Invalid request payload');
    return parsed.data;
  }

  static sanitizeText(value: string) {
    return value.replace(/[<>&"'`]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[char] ?? char));
  }
}
