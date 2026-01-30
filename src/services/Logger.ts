/**
 * Enhanced Logging Service
 * Provides structured logging with different levels and contexts
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  context: string;
  message: string;
  data?: any;
  error?: Error;
}

export interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableStorage: boolean;
  maxEntries: number;
}

export class Logger {
  private config: LoggerConfig;
  private logs: LogEntry[] = [];

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: LogLevel.DEBUG,
      enableConsole: true,
      enableStorage: true,
      maxEntries: 1000,
      ...config,
    };
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.config.level;
  }

  private formatMessage(level: LogLevel, context: string, message: string, data?: any, error?: Error): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      context,
      message,
      data,
      error,
    };
  }

  private addLog(entry: LogEntry): void {
    if (this.config.enableStorage) {
      this.logs.push(entry);
      if (this.logs.length > this.config.maxEntries) {
        this.logs = this.logs.slice(-this.config.maxEntries);
      }
    }

    if (this.config.enableConsole) {
      const levelNames = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
      const color = this.getConsoleColor(entry.level);
      
      console.log(
        `%c[${entry.timestamp}] ${levelNames[entry.level]} [${entry.context}]`,
        `color: ${color}`,
        {
          message: entry.message,
          data: entry.data,
          error: entry.error,
        }
      );
    }
  }

  private getConsoleColor(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG: return '#6c757d';
      case LogLevel.INFO: return '#17a2b8';
      case LogLevel.WARN: return '#ffc107';
      case LogLevel.ERROR: return '#dc3545';
      default: return '#000000';
    }
  }

  debug(context: string, message: string, data?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      this.addLog(this.formatMessage(LogLevel.DEBUG, context, message, data));
    }
  }

  info(context: string, message: string, data?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      this.addLog(this.formatMessage(LogLevel.INFO, context, message, data));
    }
  }

  warn(context: string, message: string, data?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      this.addLog(this.formatMessage(LogLevel.WARN, context, message, data));
    }
  }

  error(context: string, message: string, error?: Error, data?: any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      this.addLog(this.formatMessage(LogLevel.ERROR, context, message, data, error));
    }
  }

  // API request/response logging
  apiRequest(method: string, url: string, data?: any): void {
    this.debug('API', `${method} ${url}`, data);
  }

  apiResponse(method: string, url: string, status: number, data?: any): void {
    const level = status >= 400 ? LogLevel.ERROR : LogLevel.INFO;
    this.log(level, 'API', `${method} ${url} - ${status}`, data);
  }

  apiError(method: string, url: string, error: Error): void {
    this.error('API', `${method} ${url}`, error);
  }

  // Chat-specific logging
  chatMessage(role: string, content: string, metadata?: any): void {
    this.info('CHAT', `${role}: ${content.substring(0, 100)}${content.length > 100 ? '...' : ''}`, metadata);
  }

  chatStream(content: string, delta: string): void {
    this.debug('CHAT_STREAM', `Received delta: "${delta}"`, { accumulated: content });
  }

  chatComplete(fullContent: string): void {
    this.info('CHAT_STREAM', `Stream completed`, { length: fullContent.length });
  }

  // Code execution logging
  codeExecution(language: string, code: string, result: any): void {
    this.info('CODE_EXEC', `Executed ${language} code`, {
      codeLength: code.length,
      success: result.success,
      executionTime: result.executionTime,
    });
  }

  codeError(language: string, code: string, error: Error): void {
    this.error('CODE_EXEC', `Failed to execute ${language} code`, error, { codeLength: code.length });
  }

  // Generic log method
  log(level: LogLevel, context: string, message: string, data?: any): void {
    if (this.shouldLog(level)) {
      this.addLog(this.formatMessage(level, context, message, data));
    }
  }

  // Get all logs
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  // Clear logs
  clear(): void {
    this.logs = [];
  }

  // Export logs as JSON
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  // Set log level
  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  // Enable/disable console logging
  setConsoleLogging(enabled: boolean): void {
    this.config.enableConsole = enabled;
  }

  // Enable/disable storage logging
  setStorageLogging(enabled: boolean): void {
    this.config.enableStorage = enabled;
  }
}

// Create global logger instance
export const logger = new Logger({
  level: LogLevel.DEBUG,
  enableConsole: true,
  enableStorage: true,
  maxEntries: 1000,
});

// Export convenience methods
export const log = {
  debug: (context: string, message: string, data?: any) => logger.debug(context, message, data),
  info: (context: string, message: string, data?: any) => logger.info(context, message, data),
  warn: (context: string, message: string, data?: any) => logger.warn(context, message, data),
  error: (context: string, message: string, error?: Error, data?: any) => logger.error(context, message, error, data),
  api: {
    request: (method: string, url: string, data?: any) => logger.apiRequest(method, url, data),
    response: (method: string, url: string, status: number, data?: any) => logger.apiResponse(method, url, status, data),
    error: (method: string, url: string, error: Error) => logger.apiError(method, url, error),
  },
  chat: {
    message: (role: string, content: string, metadata?: any) => logger.chatMessage(role, content, metadata),
    stream: (content: string, delta: string) => logger.chatStream(content, delta),
    complete: (fullContent: string) => logger.chatComplete(fullContent),
  },
  code: {
    execution: (language: string, code: string, result: any) => logger.codeExecution(language, code, result),
    error: (language: string, code: string, error: Error) => logger.codeError(language, code, error),
  },
};