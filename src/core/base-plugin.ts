import type {
  PluginOptions,
  BuildContext,
  BasePluginInterface,
  ExtendedPluginOptions,
} from '../types';
import { Logger } from '../utils/logger';
import { VersionManager } from '../utils/version-manager';
import { VersionInjector } from '../utils/version-injector';
import { DEFAULT_VERSION_CHECK_CONFIG } from '../utils/version-checker';
import * as path from 'path';
import { deepMerge } from '../utils/merge';

/**
 * 插件基类 - 提供通用的插件功能
 */
export abstract class BasePlugin implements BasePluginInterface {
  public readonly name: string;
  public readonly options: PluginOptions;
  protected versionManager: VersionManager;
  protected logger: Logger;

  constructor(options: PluginOptions = {}) {
    this.name = options.name || 'universal-build-plugin-version';
    this.options = deepMerge(
      {
        debug: false,
        generateVersionFile: true, // 默认启用版本文件生成
        versionCheck: {
          enabled: true, // 默认启用版本检查
        },
      },
      options
    );
    this.versionManager = new VersionManager();
    this.logger = new Logger(`${this.name}:${this.name}`, options.debug);
  }

  /**
   * 构建开始前的钩子
   */
  protected async onBuildStart(context: BuildContext): Promise<void> {
    if (this.options.debug) {
      console.log(`[${this.name}] Build started for ${context.bundler} in ${context.mode} mode`);
    }
  }

  /**
   * 构建结束后的钩子
   */
  protected async onBuildEnd(context: BuildContext): Promise<void> {
    if (this.options.debug) {
      console.log(`[${this.name}] Build completed for ${context.bundler}`);
    }

    // 注意：版本文件的生成现在由各个适配器在合适的时机处理
    // 例如 Vite 适配器在 writeBundle 钩子中生成，确保文件不会被清理
  }

  /**
   * 文件变更钩子
   */
  protected async onFileChanged(filePath: string, context: BuildContext): Promise<void> {
    if (this.options.debug) {
      console.log(`[${this.name}] File changed: ${filePath}`);
    }
  }

  /**
   * 抽象方法 - 子类必须实现具体的构建工具适配逻辑
   */
  public abstract apply(config?: any): any;

  /**
   * 生成版本文件
   */
  protected async generateVersionFile(context: BuildContext): Promise<void> {
    try {
      // 构建默认版本生成配置
      const defaultOtions = this.options.versionInfo ?? {
        versionType: 'git-hash',
      };
      const versionInfo = await this.versionManager.generateVersionInfo(defaultOtions);

      // 解析输出目录的绝对路径
      const absoluteOutDir = path.isAbsolute(context.outDir)
        ? context.outDir
        : path.resolve(context.root, context.outDir);

      // 将版本文件写入到构建输出目录
      await this.versionManager.writeVersionFile(versionInfo, absoluteOutDir);

      if (this.options.debug) {
        console.log(`[${this.name}] Version file generated:`, versionInfo);
        console.log(`[${this.name}] Version file written to: ${absoluteOutDir}/version.json`);
      }
    } catch (error) {
      console.error(`[${this.name}] Failed to generate version file:`, error);
    }
  }

  /**
   * 注入版本检查脚本到HTML内容
   */
  protected async injectVersionCheckScript(htmlContent: string): Promise<string> {
    const versionCheckOptions = (this.options as ExtendedPluginOptions).versionCheck;
    // 如果未启用版本检查，直接返回原内容
    if (!versionCheckOptions?.enabled) {
      return htmlContent;
    }

    try {
      // 创建版本注入器
      const injector = new VersionInjector({
        currentVersion: '',
        checkInterval:
          versionCheckOptions.checkInterval ?? DEFAULT_VERSION_CHECK_CONFIG.checkInterval,
        enableNotify: versionCheckOptions.enableNotify ?? DEFAULT_VERSION_CHECK_CONFIG.enableNotify,
        versionFile: versionCheckOptions.versionFile ?? DEFAULT_VERSION_CHECK_CONFIG.versionFile,
        enableConsoleLog:
          versionCheckOptions.enableConsoleLog ?? DEFAULT_VERSION_CHECK_CONFIG.enableConsoleLog,
        maxRetries: versionCheckOptions.maxRetries ?? DEFAULT_VERSION_CHECK_CONFIG.maxRetries,
        retryDelay: versionCheckOptions.retryDelay ?? DEFAULT_VERSION_CHECK_CONFIG.retryDelay,
        injectPosition:
          versionCheckOptions.injectPosition ?? DEFAULT_VERSION_CHECK_CONFIG.injectPosition,
        minify: versionCheckOptions.minify ?? DEFAULT_VERSION_CHECK_CONFIG.minify,
      });

      const injectedHtml = injector.injectToHtml(htmlContent);

      if (this.options.debug) {
        this.logger.debug('版本检查脚本已注入到HTML');
      }

      return injectedHtml;
    } catch (error) {
      this.logger.error('注入版本检查脚本失败:', error);
      return htmlContent;
    }
  }

  /**
   * 获取构建上下文信息
   */
  protected createBuildContext(bundler: 'vite' | 'webpack' | 'rollup', options: any): BuildContext {
    return {
      bundler,
      mode: options.mode || 'development',
      root: options.root || process.cwd(),
      outDir: options.outDir || 'dist',
    };
  }
}
