/**
 * Simple logging utility for the amount detection service.
 * In a production environment, this would integrate with proper logging frameworks
 * like Winston, Pino, or similar.
 */
export class Logger {
    private static instance: Logger;
    private logLevel: 'debug' | 'info' | 'warn' | 'error';

    private constructor(logLevel: 'debug' | 'info' | 'warn' | 'error' = 'info') {
        this.logLevel = logLevel;
    }

    /**
     * Gets the singleton instance of the logger.
     * @param logLevel Optional log level to set.
     * @returns Logger instance.
     */
    static getInstance(logLevel?: 'debug' | 'info' | 'warn' | 'error'): Logger {
        if (!Logger.instance) {
            Logger.instance = new Logger(logLevel);
        }
        return Logger.instance;
    }

    /**
     * Logs a debug message.
     * @param message The message to log.
     * @param data Optional additional data to log.
     */
    debug(message: string, data?: any): void {
        if (this.shouldLog('debug')) {
            console.log(`[DEBUG] ${new Date().toISOString()} - ${message}`, data || '');
        }
    }

    /**
     * Logs an info message.
     * @param message The message to log.
     * @param data Optional additional data to log.
     */
    info(message: string, data?: any): void {
        if (this.shouldLog('info')) {
            console.log(`[INFO] ${new Date().toISOString()} - ${message}`, data || '');
        }
    }

    /**
     * Logs a warning message.
     * @param message The message to log.
     * @param data Optional additional data to log.
     */
    warn(message: string, data?: any): void {
        if (this.shouldLog('warn')) {
            console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, data || '');
        }
    }

    /**
     * Logs an error message.
     * @param message The message to log.
     * @param error Optional error object to log.
     */
    error(message: string, error?: any): void {
        if (this.shouldLog('error')) {
            console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error || '');
        }
    }

    /**
     * Determines if a message should be logged based on the current log level.
     * @param level The level of the message.
     * @returns True if the message should be logged.
     */
    private shouldLog(level: 'debug' | 'info' | 'warn' | 'error'): boolean {
        const levels = ['debug', 'info', 'warn', 'error'];
        const currentLevelIndex = levels.indexOf(this.logLevel);
        const messageLevelIndex = levels.indexOf(level);
        
        return messageLevelIndex >= currentLevelIndex;
    }

    /**
     * Sets the log level.
     * @param level The new log level.
     */
    setLogLevel(level: 'debug' | 'info' | 'warn' | 'error'): void {
        this.logLevel = level;
    }
}
