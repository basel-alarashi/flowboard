/**
 * Logger utility for consistent logging across the application
 * Can be extended to use Winston, Pino, or other logging libraries
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  [key: string]: any;
}

export class Logger {
  private static formatLog(level: LogLevel, entry: any): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      ...entry,
    };
  }

  private static output(entry: LogEntry): void {
    // In production, replace with Winston, Pino, or other structured logging
    const output = JSON.stringify(entry);

    switch (entry.level) {
      case LogLevel.ERROR:
        console.error(output);
        break;
      case LogLevel.WARN:
        console.warn(output);
        break;
      case LogLevel.DEBUG:
        if (process.env.NODE_ENV === 'development') {
          console.debug(output);
        }
        break;
      case LogLevel.INFO:
      default:
        console.log(output);
    }
  }

  static debug(message: string | object, context?: Record<string, any>): void {
    const entry = typeof message === 'string' ? { message, ...context } : message;
    this.output(this.formatLog(LogLevel.DEBUG, entry));
  }

  static info(message: string | object, context?: Record<string, any>): void {
    const entry = typeof message === 'string' ? { message, ...context } : message;
    this.output(this.formatLog(LogLevel.INFO, entry));
  }

  static warn(message: string | object, context?: Record<string, any>): void {
    const entry = typeof message === 'string' ? { message, ...context } : message;
    this.output(this.formatLog(LogLevel.WARN, entry));
  }

  static error(message: string | object, context?: Record<string, any>): void {
    const entry = typeof message === 'string' ? { message, ...context } : message;
    this.output(this.formatLog(LogLevel.ERROR, entry));
  }
}
