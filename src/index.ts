// 主入口文件 - 导出所有插件适配器
export { VitePlugin } from './adapters/vite';
export { WebpackPlugin } from './adapters/webpack';
export { RollupPlugin } from './adapters/rollup';
export { BasePlugin } from './core/base-plugin';
export { Logger } from './utils/logger';
export { VersionManager } from './utils/version-manager';
export { generateVersionCheckScript, DEFAULT_VERSION_CHECK_CONFIG } from './utils/version-checker';
export {
  VersionInjector,
  createVersionInjector,
  injectVersionCheck,
} from './utils/version-injector';
export type {
  PluginOptions,
  BuildContext,
  PluginHooks,
  BasePluginInterface,
  VersionCheckOptions,
  ExtendedPluginOptions,
} from './types';
export type { VersionInfo } from './utils/version-manager';
export type { VersionInjectorConfig } from './utils/version-injector';
