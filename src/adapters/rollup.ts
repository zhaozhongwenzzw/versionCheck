import { BasePlugin } from '../core/base-plugin';
import type { PluginOptions, BuildContext } from '../types';
import { Logger } from '../utils/logger';

// Rollup 类型定义（避免直接依赖 rollup）
interface RollupPluginInterface {
  name: string;
  buildStart?: (opts: any) => void | Promise<void>;
  buildEnd?: (error?: Error) => void | Promise<void>;
  transform?: (code: string, id: string) => any | Promise<any>;
  generateBundle?: (options: any, bundle: any) => void | Promise<void>;
  writeBundle?: (options: any, bundle: any) => void | Promise<void>;
  watchChange?: (id: string, change: { event: string }) => void;
}

/**
 * Rollup 插件适配器
 */
export class RollupPlugin extends BasePlugin {
  protected override logger: Logger;

  constructor(options: PluginOptions = {}) {
    super(options);
    this.logger = new Logger(`${this.name}:Rollup`, options.debug);
  }

  /**
   * 应用到 Rollup 构建工具
   */
  public apply(rollupConfig?: any): RollupPluginInterface {
    const context = this.createBuildContext('rollup', rollupConfig || {});

    return {
      name: this.name,

      // 构建开始
      buildStart: async opts => {
        this.logger.debug('Rollup buildStart hook called', opts);
        await this.onBuildStart(context);
      },

      // 构建结束
      buildEnd: async error => {
        if (error) {
          this.logger.error('Build failed:', error);
        } else {
          this.logger.success('Build completed successfully');
        }
        await this.onBuildEnd(context);
      },

      // 转换代码
      transform: async (code, id) => {
        if (this.shouldTransform(id)) {
          this.logger.debug(`Transforming file: ${id}`);
          return await this.transformCode(code, id, context);
        }
        return null;
      },

      // 生成 bundle
      generateBundle: async (options, bundle) => {
        this.logger.debug('Generating bundle', Object.keys(bundle));
        await this.onGenerateBundle(options, bundle, context);
      },

      // 写入 bundle
      writeBundle: async (options, bundle) => {
        this.logger.debug('Writing bundle');
        await this.onWriteBundle(options, bundle, context);
      },

      // 文件变化监听
      watchChange: (id, change) => {
        this.logger.debug(`File ${change.event}: ${id}`);
        this.onFileChanged(id, context);
      },
    };
  }

  /**
   * 判断是否需要转换文件
   */
  protected shouldTransform(id: string): boolean {
    // 默认不转换任何文件，子类可以重写此方法
    return false;
  }

  /**
   * 转换代码
   */
  protected async transformCode(code: string, id: string, context: BuildContext): Promise<any> {
    // 默认不做任何转换，子类可以重写此方法
    return null;
  }

  /**
   * 生成 bundle 钩子
   */
  protected async onGenerateBundle(
    options: any,
    bundle: any,
    context: BuildContext
  ): Promise<void> {
    // 处理 bundle 中的每个文件
    for (const [fileName, fileInfo] of Object.entries(bundle)) {
      this.logger.debug(`Processing bundle file: ${fileName}`);
      await this.processBundleFile(fileName, fileInfo, context);
    }
  }

  /**
   * 写入 bundle 钩子
   */
  protected async onWriteBundle(options: any, bundle: any, context: BuildContext): Promise<void> {
    const fileCount = Object.keys(bundle).length;
    this.logger.success(`Successfully wrote ${fileCount} files to bundle`);
  }

  /**
   * 处理 bundle 文件
   */
  protected async processBundleFile(
    fileName: string,
    fileInfo: any,
    context: BuildContext
  ): Promise<void> {
    // 默认不做任何处理，子类可以重写此方法
  }
}
