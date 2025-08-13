import { generateVersionCheckScript, DEFAULT_VERSION_CHECK_CONFIG } from './version-checker';
/**
 * 版本检查注入器配置
 */
export interface VersionInjectorConfig {
  /** 当前版本号 */
  currentVersion: string;
  /** 检查间隔（毫秒） */
  checkInterval?: number;
  /** 是否启用通知 */
  enableNotify?: boolean;
  /** 版本文件路径 */
  versionFile?: string;
  /** 是否启用控制台日志 */
  enableConsoleLog?: boolean;
  /** 最大重试次数 */
  maxRetries?: number;
  /** 重试延迟时间（毫秒） */
  retryDelay?: number;
  /** 注入位置 */
  injectPosition?: 'head' | 'body';
  /** 是否压缩脚本 */
  minify?: boolean;
}

/**
 * 版本检查注入器类
 */
export class VersionInjector {
  private config: Required<VersionInjectorConfig>;

  constructor(config: VersionInjectorConfig) {
    this.config = {
      ...DEFAULT_VERSION_CHECK_CONFIG,
      ...config,
    };
  }

  /**
   * 生成注入脚本标签
   */
  generateScriptTag(): string {
    const script = generateVersionCheckScript({
      currentVersion: this.config.currentVersion,
      checkInterval: this.config.checkInterval,
      enableNotify: this.config.enableNotify,
      versionFile: this.config.versionFile,
      enableConsoleLog: this.config.enableConsoleLog,
      maxRetries: this.config.maxRetries,
      retryDelay: this.config.retryDelay,
    });

    const minifiedScript = this.config.minify ? this.minifyScript(script) : script;

    return `<script type="text/javascript">
${minifiedScript}
</script>`;
  }

  /**
   * 注入脚本到HTML内容中
   */
  injectToHtml(htmlContent: string): string {
    const scriptTag = this.generateScriptTag();

    if (this.config.injectPosition === 'head') {
      // 注入到 head 标签末尾
      return htmlContent.replace(/<\/head>/i, `${scriptTag}\n</head>`);
    } else {
      // 注入到 body 标签末尾
      return htmlContent.replace(/<\/body>/i, `${scriptTag}\n</body>`);
    }
  }

  /**
   * 简单的脚本压缩
   */
  private minifyScript(script: string): string {
    return script
      .replace(/\/\*[\s\S]*?\*\//g, '') // 移除多行注释
      .replace(/\/\/.*$/gm, '') // 移除单行注释
      .replace(/\s+/g, ' ') // 压缩空白字符
      .replace(/;\s*}/g, ';}') // 移除分号后的空格
      .replace(/{\s*/g, '{') // 移除大括号后的空格
      .replace(/\s*}/g, '}') // 移除大括号前的空格
      .trim();
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<VersionInjectorConfig>): void {
    this.config = {
      ...this.config,
      ...newConfig,
    };
  }

  /**
   * 获取当前配置
   */
  getConfig(): Required<VersionInjectorConfig> {
    return { ...this.config };
  }
}

/**
 * 创建版本检查注入器的便捷函数
 */
export function createVersionInjector(config: VersionInjectorConfig): VersionInjector {
  return new VersionInjector(config);
}

/**
 * 直接注入版本检查脚本到HTML的便捷函数
 */
export function injectVersionCheck(htmlContent: string, config: VersionInjectorConfig): string {
  const injector = new VersionInjector(config);
  return injector.injectToHtml(htmlContent);
}
