import { BasePlugin } from '../core/base-plugin';
import type { PluginOptions, BuildContext } from '../types';
import { Logger } from '../utils/logger';

// 定义兼容的 Vite 插件类型，避免版本冲突
interface CompatibleVitePlugin {
  name: string;
  buildStart?: (opts: any) => void | Promise<void>;
  buildEnd?: (error?: Error) => void | Promise<void>;
  configureServer?: (server: any) => void | Promise<void>;
  configurePreviewServer?: (server: any) => void | Promise<void>;
  transform?: (code: string, id: string) => any | Promise<any>;
  generateBundle?: (options: any, bundle: any) => void | Promise<void>;
  writeBundle?: (options: any, bundle: any) => void | Promise<void>;
  [key: string]: any; // 允许其他属性
}

/**
 * Vite 插件适配器
 */
export class Plugin extends BasePlugin {
  constructor(options: PluginOptions = {}) {
    super(options);
    this.logger = new Logger(`${this.name}:Vite`, options.debug);
  }

  /**
   * 应用到 Vite 构建工具
   */
  public apply(viteConfig?: any): CompatibleVitePlugin {
    // 初始创建上下文，后续会在 configResolved 钩子中更新
    let context = this.createBuildContext('vite', viteConfig || {});

    return {
      name: this.name,

      // 配置解析完成后的钩子 - 这里可以获取到完整的 Vite 配置
      configResolved: (resolvedConfig: any) => {
        this.logger.debug('Vite config resolved', {
          mode: resolvedConfig.mode,
          outDir: resolvedConfig.build?.outDir,
          root: resolvedConfig.root,
        });

        // 使用解析后的配置更新上下文
        context = {
          bundler: 'vite' as const,
          mode: resolvedConfig.mode || 'development',
          root: resolvedConfig.root || process.cwd(),
          outDir: resolvedConfig.build?.outDir || 'dist',
        };
      },

      // 构建开始
      buildStart: async (opts: any) => {
        this.logger.debug('Vite buildStart hook called', opts);
        await this.onBuildStart(context);
      },

      // 构建结束
      buildEnd: async (error?: Error) => {
        if (error) {
          this.logger.error('Build failed:', error);
        }
        await this.onBuildEnd(context);
      },

      // 配置服务器
      configureServer: (server: any) => {
        this.logger.debug('Configuring Vite dev server');

        // 监听文件变化
        if (server.ws && server.ws.on) {
          server.ws.on('file-changed', async ({ file }: any) => {
            await this.onFileChanged(file, context);
          });
        }
      },

      // 配置预览服务器
      configurePreviewServer: (server: any) => {
        this.logger.debug('Configuring Vite preview server');
      },

      // 转换代码
      transform: async (code: string, id: string) => {
        if (this.shouldTransform(id)) {
          this.logger.debug(`Transforming file: ${id}`);
          return this.transformCode(code, id, context);
        }
        return null;
      },

      // 生成 bundle
      generateBundle: async (options: any, bundle: any) => {
        this.logger.debug('Generating bundle', Object.keys(bundle));
        await this.onGenerateBundle(options, bundle, context);
      },

      // 写入 bundle
      writeBundle: async (options: any, bundle: any) => {
        this.logger.success('Bundle written successfully');
        // 在所有文件写入完成后生成版本文件
        if (this.options.generateVersionFile) {
          await this.generateVersionFile(context);
        }
        await this.onWriteBundle(options, bundle, context);
      },

      // 注入index.html脚本
      transformIndexHtml: async (html: string) => {
        this.logger.debug('Transforming index.html', html);
        return await this.injectVersionCheckScript(html);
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
  protected async transformCode(
    code: string,
    id: string,
    context: BuildContext
  ): Promise<string | null> {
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
    // 子类可以重写此方法来处理 bundle 生成
  }

  /**
   * 写入 bundle 钩子
   */
  protected async onWriteBundle(options: any, bundle: any, context: BuildContext): Promise<void> {
    // 子类可以重写此方法来处理 bundle 写入
  }
}

export const VitePlugin = (option: PluginOptions = {}) => new Plugin(option).apply();
