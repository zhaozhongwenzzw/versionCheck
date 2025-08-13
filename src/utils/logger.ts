/**
 * 日志工具类
 */
export class Logger {
  private prefix: string;
  private debugMode: boolean;

  constructor(prefix: string = 'UniversalPlugin', debugMode: boolean = false) {
    this.prefix = prefix;
    this.debugMode = debugMode;
  }

  /**
   * 信息日志
   */
  info(message: string, ...args: any[]): void {
    console.log(`[${this.prefix}] ${message}`, ...args);
  }

  /**
   * 警告日志
   */
  warn(message: string, ...args: any[]): void {
    console.warn(`[${this.prefix}] ${message}`, ...args);
  }

  /**
   * 错误日志
   */
  error(message: string, ...args: any[]): void {
    console.error(`[${this.prefix}] ${message}`, ...args);
  }

  /**
   * 调试日志 - 只在调试模式下输出
   */
  debug(message: string, ...args: any[]): void {
    if (this.debugMode) {
      console.log(`[${this.prefix}:DEBUG] ${message}`, ...args);
    }
  }

  /**
   * 成功日志
   */
  success(message: string, ...args: any[]): void {
    console.log(`[${this.prefix}] ✅ ${message}`, ...args);
  }

  /**
   * 设置调试模式
   */
  setDebugMode(enabled: boolean): void {
    this.debugMode = enabled;
  }
}
