# Universal Build Plugin

一个支持多种前端构建工具的通用插件框架，提供版本管理和版本检查功能。目前已完成核心模块和 Vite 插件适配，支持自动生成版本文件、版本检查脚本注入等功能。

## 项目概述

本插件是一个通用的构建工具插件框架，旨在为不同的前端构建工具（Vite、Webpack、Rollup）提供统一的版本管理和版本检查功能。

### 当前状态

- ✅ **核心模块**: 完成基础插件架构和版本管理功能
- ✅ **Vite 适配器**: 完成 Vite 插件适配，支持完整功能
- 🚧 **Webpack 适配器**: 基础结构已完成，待完善
- 🚧 **Rollup 适配器**: 基础结构已完成，待完善

## 特性

- 🚀 **多构建工具支持**: 支持 Vite、Webpack、Rollup（Vite 已完成）
- 📦 **TypeScript 支持**: 完整的 TypeScript 类型定义
- 🔧 **可扩展架构**: 基于抽象类的插件架构，易于扩展
- 📋 **版本管理**: 自动生成版本信息文件，支持多种版本生成策略
- 🔄 **版本检查**: 自动注入版本检查脚本，实时监测版本更新
- 🔔 **智能通知**: 支持浏览器原生通知和自定义回调
- 🛡️ **错误重试**: 智能重试机制，避免网络问题导致的误报
- 📱 **页面可见性检测**: 页面隐藏时暂停检查，节省资源

## 安装

```bash
npm install universal-build-plugin-version-check
# 或
yarn add universal-build-plugin-version-check
# 或
pnpm add universal-build-plugin-version-check
```

## 快速开始

### 最简配置

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { VitePlugin } from 'universal-build-plugin-version-check';

export default defineConfig({
  plugins: [
    VitePlugin()
  ],
});
```

### 完整配置示例

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { VitePlugin } from 'universal-build-plugin-version-check';

export default defineConfig({
  plugins: [
    VitePlugin({
      name: 'my-app',
      debug: true,
      generateVersionFile: true,
      versionInfo: {
        versionType: 'git-hash', // 使用 Git 哈希作为版本号
      },
      versionCheck: {
        enabled: true,
        checkInterval: 30000, // 30秒检查一次
        enableNotify: true,
        enableConsoleLog: true,
        injectPosition: 'head'
      }
    }),
  ],
});
```

### Webpack 项目（基础支持）

```typescript
// webpack.config.js
const { WebpackPlugin } = require('universal-build-plugin-version-check');

module.exports = {
  plugins: [
    new WebpackPlugin({
      name: 'my-plugin',
      debug: true,
      generateVersionFile: true,
    }),
  ],
};
```

### Rollup 项目（基础支持）

```typescript
// rollup.config.js
import { RollupPlugin } from 'universal-build-plugin-version-check';

export default {
  plugins: [
    new RollupPlugin({
      name: 'my-plugin',
      debug: true,
      generateVersionFile: true,
    }).apply(),
  ],
};
```

## 配置选项文档

### PluginOptions

主要插件配置选项：

| 属性名                  | 类型                    | 默认值                          | 必需 | 描述             |
| ----------------------- | ----------------------- | ------------------------------- | ---- | ---------------- |
| `name`                | `string`              | `'universal-build-plugin'`    | 否   | 插件名称         |
| `debug`               | `boolean`             | `false`                       | 否   | 是否启用调试模式 |
| `generateVersionFile` | `boolean`             | `true`                        | 否   | 是否生成版本文件 |
| `versionInfo`         | `VersionInfoOption`   | `{ versionType: 'git-hash' }` | 否   | 版本信息配置     |
| `versionCheck`        | `VersionCheckOptions` | `{ enabled: true }`           | 否   | 版本检查配置     |

### VersionInfoOption

版本信息生成配置，支持三种类型：

#### Git Hash 版本

```typescript
interface GitHashVersionOption {
  versionType: 'git-hash';
  projectName?: string;
  meta?: { [key: string]: any };
}
```

#### Package 版本

```typescript
interface PackageVersionOption {
  versionType: 'package';
  projectName?: string;
  meta?: { [key: string]: any };
}
```

#### 自定义版本

```typescript
interface CustomVersionOption {
  versionType: 'custom';
  customVersion: string | number | (() => string | number) | (() => Promise<string | number>);
  projectName?: string;
  meta?: { [key: string]: any };
}
```

### VersionCheckOptions

版本检查功能配置：

| 属性名               | 类型                | 默认值             | 必需 | 描述                 |
| -------------------- | ------------------- | ------------------ | ---- | -------------------- |
| `enabled`          | `boolean`         | `true`           | 否   | 是否启用版本检查     |
| `checkInterval`    | `number`          | `30000`          | 否   | 检查间隔（毫秒）     |
| `enableNotify`     | `boolean`         | `true`           | 否   | 是否启用桌面通知     |
| `versionFile`      | `string`          | `'version.json'` | 否   | 版本文件路径         |
| `enableConsoleLog` | `boolean`         | `true`           | 否   | 是否启用控制台日志   |
| `maxRetries`       | `number`          | `3`              | 否   | 最大重试次数         |
| `retryDelay`       | `number`          | `5000`           | 否   | 重试延迟时间（毫秒） |
| `injectPosition`   | `'head' \| 'body'` | `'head'`         | 否   | 脚本注入位置         |
| `minify`           | `boolean`         | `false`          | 否   | 是否压缩脚本         |
| `onVersionChange`  | `function`        | `undefined`      | 否   | 版本变更回调函数     |
| `onError`          | `function`        | `undefined`      | 否   | 错误回调函数         |

## 使用示例

### 版本管理功能

插件会在构建完成后自动在输出目录生成 `version.json` 文件，包含以下信息：

```json
{
  "version": "a1b2c3d4e5f6",
  "buildTime": "2024-08-12T10:30:00.000Z",
  "gitCommit": "a1b2c3d4e5f6",
  "gitBranch": "main",
  "meta": {}
}
```

#### 启用/禁用版本管理

```typescript
// 默认启用
VitePlugin({
  generateVersionFile: true, // 默认为 true
})

// 禁用版本管理
VitePlugin({
  generateVersionFile: false,
})
```

#### 版本生成策略

插件支持多种版本生成方式：

##### 1. Git Hash 版本（默认）

```typescript
VitePlugin({
  generateVersionFile: true,
  versionInfo: {
    versionType: 'git-hash',
    projectName: 'my-project',
    meta: {
      buildBy: 'CI/CD',
      environment: 'production',
    },
  },
})
```

##### 2. Package.json 版本

```typescript
VitePlugin({
  generateVersionFile: true,
  versionInfo: {
    versionType: 'package',
    projectName: 'my-project',
    meta: {
      buildServer: 'jenkins-01',
    },
  },
})
```

##### 3. 自定义版本（支持异步）

```typescript
VitePlugin({
  generateVersionFile: true,
  versionInfo: {
    versionType: 'custom',
    customVersion: async () => {
      // 支持异步操作
      const apiResponse = await fetch('/api/version');
      const data = await apiResponse.json();
      return `v${data.major}.${data.minor}.${data.patch}`;
    },
    projectName: 'my-project',
    meta: {
      buildType: 'api-generated',
    },
  },
})
```

### 版本检查功能

插件会自动注入版本检查脚本到 HTML 页面中，实现实时版本监测：

```typescript
VitePlugin({
  generateVersionFile: true,
  versionCheck: {
    enabled: true,
    checkInterval: 30000, // 30秒检查一次
    enableNotify: true, // 启用桌面通知
    enableConsoleLog: true, // 启用控制台日志
    versionFile: 'version.json', // 版本文件路径
    maxRetries: 3, // 最大重试次数
    retryDelay: 5000, // 重试延迟
    injectPosition: 'head', // 注入位置
    minify: false, // 是否压缩脚本
    onVersionChange: (oldVersion, newVersion) => {
      console.log(`版本更新: ${oldVersion} -> ${newVersion}`);
      // 自定义处理逻辑
    },
    onError: (error) => {
      console.error('版本检查失败:', error);
    }
  }
})
```

### 环境特定配置

```typescript
const isDevelopment = process.env.NODE_ENV === 'development';

VitePlugin({
  debug: isDevelopment,
  generateVersionFile: true,
  versionCheck: {
    enabled: true,
    checkInterval: isDevelopment ? 5000 : 60000, // 开发环境更频繁
    enableNotify: !isDevelopment, // 开发环境不显示通知
    enableConsoleLog: isDevelopment, // 只在开发环境显示日志
    minify: !isDevelopment // 生产环境压缩脚本
  }
})
```

## API 参考

### 核心类

#### VitePlugin

```typescript
// VitePlugin 是一个工厂函数，直接返回 Vite 插件对象
function VitePlugin(options?: PluginOptions): VitePluginObject;

// 使用方式
export default defineConfig({
  plugins: [
    VitePlugin({
      name: 'my-app',
      debug: true,
      generateVersionFile: true,
      versionCheck: { enabled: true }
    })
  ]
});
```

#### VersionManager

```typescript
class VersionManager {
  constructor(rootDir?: string);

  // 生成版本信息
  generateVersionInfo(options?: VersionInfoOption): Promise<VersionInfo>;

  // 写入版本文件
  writeVersionFile(versionInfo: VersionInfo, outputDir?: string): Promise<void>;

  // 读取版本文件
  readVersionFile(filePath?: string): Promise<VersionInfo>;
}
```

#### VersionInjector

```typescript
class VersionInjector {
  constructor(config: VersionInjectorConfig);

  // 生成脚本标签
  generateScriptTag(): string;

  // 注入脚本到HTML
  injectToHtml(htmlContent: string): string;

  // 更新配置
  updateConfig(newConfig: Partial<VersionInjectorConfig>): void;
}
```

### 工具函数

```typescript
// 生成版本检查脚本
function generateVersionCheckScript(config: {
  currentVersion: string;
  checkInterval?: number;
  enableNotify?: boolean;
  versionFile?: string;
  enableConsoleLog?: boolean;
  maxRetries?: number;
  retryDelay?: number;
}): string;

// 创建版本注入器
function createVersionInjector(config: VersionInjectorConfig): VersionInjector;

// 直接注入版本检查脚本
function injectVersionCheck(htmlContent: string, config: VersionInjectorConfig): string;
```

## 高级用法

### 手动使用版本管理

```typescript
import { VersionManager } from 'universal-build-plugin-version-check';

const versionManager = new VersionManager();

// 生成版本信息
const versionInfo = await versionManager.generateVersionInfo({
  versionType: 'git-hash',
  projectName: 'my-project'
});

// 写入版本文件到指定目录
await versionManager.writeVersionFile(versionInfo, './dist');

// 读取现有版本文件
const existingVersion = await versionManager.readVersionFile('./dist/version.json');
```

### 手动使用版本检查脚本

```typescript
import {
  generateVersionCheckScript,
  VersionInjector,
  injectVersionCheck
} from 'universal-build-plugin-version-check';

// 方式1: 直接生成脚本
const script = generateVersionCheckScript({
  currentVersion: '1.0.0',
  checkInterval: 30000,
  enableNotify: true,
  versionFile: 'version.json'
});

// 方式2: 使用注入器
const injector = new VersionInjector({
  currentVersion: '1.0.0',
  checkInterval: 30000,
  enableNotify: true
});
const htmlWithScript = injector.injectToHtml(originalHtml);

// 方式3: 便捷函数
const injectedHtml = injectVersionCheck(originalHtml, {
  currentVersion: '1.0.0',
  enableNotify: true
});
```

### 自定义插件开发

```typescript
import { BasePlugin } from 'universal-build-plugin-version-check';
import type { PluginOptions, BuildContext } from 'universal-build-plugin-version-check';

class MyCustomPlugin extends BasePlugin {
  constructor(options: PluginOptions) {
    super(options);
  }

  // 实现抽象方法
  apply(config?: any): any {
    // 返回适合目标构建工具的插件对象
    return {
      name: this.name,
      // 插件具体实现
    };
  }

  // 重写生命周期方法
  protected async onBuildStart(context: BuildContext): Promise<void> {
    await super.onBuildStart(context);
    console.log('自定义构建开始逻辑');
  }

  protected async onBuildEnd(context: BuildContext): Promise<void> {
    await super.onBuildEnd(context);
    console.log('自定义构建结束逻辑');
  }
}
```

## 常见问题

### Q: 版本检查脚本未生成？

A: 请检查以下配置：

- 确保 `generateVersionFile: true`
- 确保 `versionCheck.enabled: true`
- 查看构建日志中的错误信息

### Q: 版本检查不工作？

A: 请验证：

- 服务器能够提供 `version.json` 文件
- 浏览器控制台是否有错误
- 版本文件的 JSON 格式是否正确

### Q: 通知不显示？

A: 请检查：

- 浏览器是否支持 Notification API
- 用户是否已授权通知权限
- 确认 `enableNotify: true`

## 开发

### 项目结构

```text
src/
├── adapters/          # 构建工具适配器
│   ├── vite.ts       # Vite 插件适配器（已完成）
│   ├── webpack.ts    # Webpack 插件适配器（基础）
│   └── rollup.ts     # Rollup 插件适配器（基础）
├── core/             # 核心模块
│   └── base-plugin.ts # 插件基类
├── types/            # 类型定义
│   └── index.ts
├── utils/            # 工具模块
│   ├── version-manager.ts    # 版本管理
│   ├── version-checker.ts    # 版本检查脚本生成
│   ├── version-injector.ts   # 版本检查注入器
│   └── logger.ts            # 日志工具
├── templates/        # 模板文件
│   └── version-checker-template.ts
└── index.ts         # 主入口
```

### 本地开发

```bash
# 安装依赖
npm install

# 构建项目
npm run build

# 运行测试
npm test

# 代码检查
npm run lint

# 格式化代码
npm run format

# 开发模式（监听文件变化）
npm run dev
```

### 测试示例

```bash
# 进入测试项目
cd playground/vite-vue

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建项目
npm run build
```

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 开启 Pull Request

### 贡献重点

- 完善 Webpack 和 Rollup 适配器
- 添加更多测试用例
- 改进文档和示例
- 性能优化和错误处理

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 更新日志

### v1.0.0

- ✅ 完成核心插件架构
- ✅ 完成 Vite 插件适配器
- ✅ 实现版本管理功能
- ✅ 实现版本检查功能
- ✅ 支持多种版本生成策略
- ✅ 支持版本检查脚本注入
- 🚧 Webpack 和 Rollup 适配器基础实现
