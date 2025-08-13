# 版本检查功能使用指南

本插件提供了完善的版本检查功能，可以自动检测应用版本更新并通知用户刷新页面。

## 功能特性

- 🔄 **自动版本检查**: 定时向服务器请求版本信息
- 🔔 **桌面通知**: 支持浏览器原生通知 API
- 🛡️ **错误重试**: 智能重试机制，避免网络问题导致的误报
- 📱 **页面可见性检测**: 页面隐藏时暂停检查，节省资源
- 🎯 **TypeScript 支持**: 使用 TypeScript 编写，编译为兼容的 JavaScript
- 🔧 **灵活配置**: 支持多种配置选项
- 📦 **模板化**: 使用独立的模板文件，便于维护

## 快速开始

### 1. 在构建插件中启用版本检查

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { VitePlugin } from 'universal-build-plugin';

export default defineConfig({
  plugins: [
    new VitePlugin({
      name: 'my-app',
      generateVersionFile: true,
      versionCheck: {
        enabled: true,
        checkInterval: 30000, // 30秒检查一次
        enableNotify: true,
        enableConsoleLog: true
      }
    }).apply()
  ]
});
```

### 2. 手动生成版本检查脚本

```typescript
import { generateVersionCheckScript } from 'universal-build-plugin';

const script = generateVersionCheckScript({
  currentVersion: '1.0.0',
  checkInterval: 30000,
  enableNotify: true,
  versionFile: 'version.json'
});

// 将脚本注入到 HTML 中
console.log(script);
```

### 3. 使用版本注入器

```typescript
import { VersionInjector } from 'universal-build-plugin';

const injector = new VersionInjector({
  currentVersion: '1.0.0',
  checkInterval: 30000,
  enableNotify: true
});

const htmlWithScript = injector.injectToHtml(originalHtml);
```

## 配置选项

### VersionCheckOptions

| 选项 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `enabled` | `boolean` | `false` | 是否启用版本检查 |
| `checkInterval` | `number` | `30000` | 检查间隔（毫秒） |
| `enableNotify` | `boolean` | `true` | 是否启用桌面通知 |
| `versionFile` | `string` | `'version.json'` | 版本文件路径 |
| `enableConsoleLog` | `boolean` | `true` | 是否启用控制台日志 |
| `maxRetries` | `number` | `3` | 最大重试次数 |
| `retryDelay` | `number` | `5000` | 重试延迟时间（毫秒） |
| `injectPosition` | `'head' \| 'body'` | `'head'` | 脚本注入位置 |
| `minify` | `boolean` | `true` | 是否压缩脚本 |
| `onVersionChange` | `function` | `undefined` | 版本变更回调 |
| `onError` | `function` | `undefined` | 错误回调 |

## 版本文件格式

版本检查功能需要服务器提供一个 JSON 格式的版本文件：

```json
{
  "version": "1.0.0",
  "buildTime": "2023-12-01T10:00:00.000Z",
  "bundler": "vite",
  "mode": "production"
}
```

## 高级用法

### 自定义版本变更处理

```typescript
new VitePlugin({
  versionCheck: {
    enabled: true,
    onVersionChange: (oldVersion, newVersion) => {
      // 自定义处理逻辑
      const modal = document.createElement('div');
      modal.innerHTML = `
        <div class="update-modal">
          <h3>发现新版本</h3>
          <p>从 ${oldVersion} 更新到 ${newVersion}</p>
          <button onclick="location.reload()">立即更新</button>
          <button onclick="this.parentElement.remove()">稍后更新</button>
        </div>
      `;
      document.body.appendChild(modal);
    }
  }
}).apply()
```

### 环境特定配置

```typescript
const isDevelopment = process.env.NODE_ENV === 'development';

new VitePlugin({
  versionCheck: {
    enabled: true,
    checkInterval: isDevelopment ? 5000 : 60000, // 开发环境更频繁
    enableNotify: !isDevelopment, // 开发环境不显示通知
    enableConsoleLog: isDevelopment, // 只在开发环境显示日志
    minify: !isDevelopment // 生产环境压缩脚本
  }
}).apply()
```

### 错误处理

```typescript
new VitePlugin({
  versionCheck: {
    enabled: true,
    maxRetries: 5,
    retryDelay: 10000,
    onError: (error) => {
      // 发送错误到监控系统
      console.error('版本检查失败:', error);
      // 可以发送到 Sentry、LogRocket 等
    }
  }
}).apply()
```

## 浏览器兼容性

- ✅ Chrome 42+
- ✅ Firefox 39+
- ✅ Safari 10.1+
- ✅ Edge 14+
- ❌ Internet Explorer (不支持 fetch API)

## 调试

生成的脚本会在全局暴露 `window.__versionChecker` 对象，可以在浏览器控制台中使用：

```javascript
// 获取版本检查器状态
window.__versionChecker.getStatus();

// 手动启动/停止
window.__versionChecker.start();
window.__versionChecker.stop();

// 立即检查版本
window.__versionChecker.checkVersion();
```

## 故障排除

### 1. 脚本未生成

- 确保 `generateVersionFile: true`
- 检查 `versionCheck.enabled: true`
- 查看构建日志中的错误信息

### 2. 版本检查不工作

- 确保服务器能够提供 `version.json` 文件
- 检查浏览器控制台是否有错误
- 验证版本文件的 JSON 格式是否正确

### 3. 通知不显示

- 检查浏览器是否支持 Notification API
- 确认用户已授权通知权限
- 验证 `enableNotify: true`

### 4. TypeScript 编译失败

- 确保项目中安装了 TypeScript: `npm install typescript`
- 检查模板文件是否存在: `src/templates/version-checker-template.ts`
- 查看控制台中的编译错误信息

## 示例项目

查看 `examples/` 目录中的示例：

- `test-version-script.ts` - TypeScript 测试脚本
- `test-version-script.js` - JavaScript 测试脚本
- `version-check-example.ts` - 完整使用示例

## 技术实现

1. **模板系统**: 使用独立的 TypeScript 模板文件
2. **编译转换**: 使用 `ts.transpileModule` 将 TypeScript 转换为 ES5 JavaScript
3. **降级方案**: 当 TypeScript 编译器不可用时，使用预定义的 JavaScript 代码
4. **配置注入**: 在编译时将配置参数注入到脚本中
5. **错误处理**: 完善的错误重试和恢复机制
