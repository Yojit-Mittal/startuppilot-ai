type CircuitState = {
  failures: number;
  openedUntil: number;
};

const circuits = new Map<string, CircuitState>();

export class ResilienceService {
  static async withTimeout<T>(operation: (signal: AbortSignal) => Promise<T>, timeoutMs: number) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await operation(controller.signal);
    } finally {
      clearTimeout(timeout);
    }
  }

  static async withRetry<T>(operation: () => Promise<T>, options: { attempts?: number; delayMs?: number; shouldRetry?: (error: unknown) => boolean } = {}) {
    const attempts = options.attempts ?? 2;
    const delayMs = options.delayMs ?? 250;
    let lastError: unknown;

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        if (attempt === attempts || options.shouldRetry?.(error) === false) break;
        await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
      }
    }

    throw lastError;
  }

  static async withCircuitBreaker<T>(key: string, operation: () => Promise<T>, options: { failureThreshold?: number; cooldownMs?: number } = {}) {
    const failureThreshold = options.failureThreshold ?? 5;
    const cooldownMs = options.cooldownMs ?? 30_000;
    const now = Date.now();
    const circuit = circuits.get(key);

    if (circuit && circuit.openedUntil > now) {
      throw new Error(`${key} circuit is open`);
    }

    try {
      const result = await operation();
      circuits.delete(key);
      return result;
    } catch (error) {
      const failures = (circuit?.failures ?? 0) + 1;
      circuits.set(key, { failures, openedUntil: failures >= failureThreshold ? now + cooldownMs : 0 });
      throw error;
    }
  }
}
