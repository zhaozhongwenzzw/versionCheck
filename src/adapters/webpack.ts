import { BasePlugin } from '../core/base-plugin';
import type { PluginOptions, BuildContext } from '../types';
import { Logger } from '../utils/logger';

// Webpack 类型定义（避免直接依赖 webpack）
interface WebpackCompiler {
  hooks: {
    beforeRun: {
      tapAsync: (name: string, callback: (compiler: any, callback: () => void) => void) => void;
    };
    afterEmit: {
      tapAsync: (name: string, callback: (compilation: any, callback: () => void) => void) => void;
    };
    watchRun: {
      tapAsync: (name: string, callback: (compiler: any, callback: () => void) => void) => void;
    };
    done: { tap: (name: string, callback: (stats: any) => void) => void };
  };
  options: any;
}

interface WebpackCompilation {
  hooks: {
    processAssets: { tap: (name: string, callback: (assets: any) => void) => void };
  };
  assets: Record<string, any>;
  getAssets: () => Array<{ name: string; source: any }>;
}

/**
 * Webpack 插件适配器
 */
export class WebpackPlugin extends BasePlugin {
  protected override logger: Logger;

  constructor(options: PluginOptions = {}) {
    super(options);
    this.logger = new Logger(`${this.name}:Webpack`, options.debug);
  }

  /**
   * 应用到 Webpack 构建工具
   */
  public apply(compiler: WebpackCompiler): void {
    const context = this.createBuildContext('webpack', compiler.options);

    // 构建开始前
    compiler.hooks.beforeRun.tapAsync(this.name, async (compiler, callback) => {
      this.logger.debug('Webpack beforeRun hook called');
      try {
        await this.onBuildStart(context);
        callback();
      } catch (error) {
        this.logger.error('Error in beforeRun hook:', error);
        callback();
      }
    });

    // 监听模式下的构建开始
    compiler.hooks.watchRun.tapAsync(this.name, async (compiler, callback) => {
      this.logger.debug('Webpack watchRun hook called');
      try {
        await this.onBuildStart(context);
        callback();
      } catch (error) {
        this.logger.error('Error in watchRun hook:', error);
        callback();
      }
    });

    // 构建完成
    compiler.hooks.done.tap(this.name, async stats => {
      this.logger.debug('Webpack done hook called');

      if (stats.hasErrors()) {
        this.logger.error('Build completed with errors');
        stats.compilation.errors.forEach((error: any) => {
          this.logger.error(error.message);
        });
      } else {
        this.logger.success('Build completed successfully');
      }

      try {
        await this.onBuildEnd(context);
      } catch (error) {
        this.logger.error('Error in done hook:', error);
      }
    });

    // 资源处理
    compiler.hooks.afterEmit.tapAsync(this.name, async (compilation, callback) => {
      this.logger.debug('Webpack afterEmit hook called');

      try {
        await this.onAfterEmit(compilation, context);
        callback();
      } catch (error) {
        this.logger.error('Error in afterEmit hook:', error);
        callback();
      }
    });
  }

  /**
   * 创建 Webpack 构建上下文
   */
  protected override createBuildContext(bundler: 'webpack', options: any): BuildContext {
    return {
      bundler,
      mode: options.mode || 'development',
      root: options.context || process.cwd(),
      outDir: options.output?.path || 'dist',
    };
  }

  /**
   * 资源输出后的钩子
   */
  protected async onAfterEmit(
    compilation: WebpackCompilation,
    context: BuildContext
  ): Promise<void> {
    const assets = compilation.getAssets();
    this.logger.debug(
      `Generated ${assets.length} assets:`,
      assets.map(asset => asset.name)
    );

    // 子类可以重写此方法来处理资源
    await this.processAssets(assets, context);
  }

  /**
   * 处理资源
   */
  protected async processAssets(
    assets: Array<{ name: string; source: any }>,
    context: BuildContext
  ): Promise<void> {
    // 默认不做任何处理，子类可以重写此方法
  }
}
