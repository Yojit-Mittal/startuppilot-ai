export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
export type LogCategory = 'application' | 'error' | 'security' | 'audit' | 'performance';

export type LogEntry = {
  id: string;
  level: LogLevel;
  category: LogCategory;
  message: string;
  context: Record<string, unknown>;
  createdAt: string;
};

const maxEntries = 500;
const entries: LogEntry[] = [];

const severity: Record<LogLevel, number> = {
  DEBUG: 10,
  INFO: 20,
  WARN: 30,
  ERROR: 40,
  FATAL: 50,
};

export class LoggingService {
  static log(level: LogLevel, category: LogCategory, message: string, context: Record<string, unknown> = {}) {
    const entry: LogEntry = {
      id: crypto.randomUUID(),
      level,
      category,
      message,
      context: redact(context),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(entry);
    entries.splice(maxEntries);

    const payload = JSON.stringify({ category, message, context: entry.context });
    if (level === 'ERROR' || level === 'FATAL') console.error(payload);
    else if (level === 'WARN') console.warn(payload);
    else if (process.env.NODE_ENV !== 'production' || level !== 'DEBUG') console.info(payload);

    return entry;
  }

  static debug(category: LogCategory, message: string, context?: Record<string, unknown>) {
    return this.log('DEBUG', category, message, context);
  }

  static info(category: LogCategory, message: string, context?: Record<string, unknown>) {
    return this.log('INFO', category, message, context);
  }

  static warn(category: LogCategory, message: string, context?: Record<string, unknown>) {
    return this.log('WARN', category, message, context);
  }

  static error(category: LogCategory, message: string, context?: Record<string, unknown>) {
    return this.log('ERROR', category, message, context);
  }

  static fatal(category: LogCategory, message: string, context?: Record<string, unknown>) {
    return this.log('FATAL', category, message, context);
  }

  static list(input: { level?: LogLevel; category?: LogCategory; limit?: number } = {}) {
    const minimum = input.level ? severity[input.level] : 0;
    return entries
      .filter((entry) => severity[entry.level] >= minimum)
      .filter((entry) => !input.category || entry.category === input.category)
      .slice(0, input.limit ?? 100);
  }
}

function redact(value: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => {
      if (/token|secret|password|key|authorization|cookie/i.test(key)) return [key, '[redacted]'];
      if (typeof item === 'string' && item.length > 240) return [key, `${item.slice(0, 240)}...`];
      return [key, item];
    })
  );
}
