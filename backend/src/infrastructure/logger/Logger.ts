import fs from 'fs';
import path from 'path';
import prisma from '../database/prisma';

type LogLevel = 'INFO' | 'WARN' | 'ERROR';

/**
 * Logger Singleton (Infrastructure Layer)
 *
 * Implements the Singleton Design Pattern.
 * Ensures exactly one Logger instance exists throughout the application lifetime.
 * Provides a globally shared log facility without re-instantiation overhead.
 *
 * Pattern: Singleton
 * - Private constructor prevents external instantiation
 * - Private static instance holds the single instance
 * - Public static getInstance() returns or creates the instance
 */
export class Logger {
  private static instance: Logger;
  private logFilePath: string;

  /**
   * Private constructor - prevents direct instantiation from outside the class.
   * Ensures the log directory exists on first creation.
   */
  private constructor() {
    const logsDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    this.logFilePath = path.join(logsDir, 'app.log');
  }

  /**
   * Returns the single Logger instance.
   * Creates it on first call (lazy initialization).
   *
   * @returns {Logger} The singleton Logger instance
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Core logging method. Writes to both console and log file.
   * Also persists to the database system_logs table.
   *
   * @param level - Log severity level
   * @param message - Log message
   */
  public log(level: LogLevel, message: string): void {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${level}] ${message}`;

    // Write to console
    if (level === 'ERROR') {
      console.error(logEntry);
    } else if (level === 'WARN') {
      console.warn(logEntry);
    } else {
      console.log(logEntry);
    }

    // Write to log file (synchronous for reliability)
    try {
      fs.appendFileSync(this.logFilePath, logEntry + '\n', 'utf8');
    } catch (err) {
      console.error('Logger: Failed to write to log file:', err);
    }

    // Persist to database (fire and forget - don't block)
    prisma.systemLog
      .create({
        data: { level, message },
      })
      .catch((err: any) => {
        console.error('Logger: Failed to persist log to database:', err);
      });
  }

  /**
   * Log an informational message.
   * @param message - The message to log
   */
  public info(message: string): void {
    this.log('INFO', message);
  }

  /**
   * Log a warning message.
   * @param message - The message to log
   */
  public warn(message: string): void {
    this.log('WARN', message);
  }

  /**
   * Log an error message.
   * @param message - The message to log
   */
  public error(message: string): void {
    this.log('ERROR', message);
  }
}

// Export the singleton instance directly for convenience
export default Logger.getInstance();
