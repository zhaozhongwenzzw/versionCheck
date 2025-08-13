import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 版本检查注入脚本工具
 * 该工具从模板文件生成版本检查脚本，并使用 TypeScript 编译器转换为 JavaScript
 */

/**
 * 生成版本检查注入脚本
 * @param config 配置参数
 * @returns 注入脚本字符串
 */
export function generateVersionCheckScript(config: {
  currentVersion: string;
  checkInterval?: number;
  enableNotify?: boolean;
  versionFile?: string;
  enableConsoleLog?: boolean;
  maxRetries?: number;
  retryDelay?: number;
}): string {
  try {
    // 读取模板文件 - 支持多种可能的路径
    let templatePath: string = '';
    let tsCode: string = '';

    // 尝试多个可能的路径
    const possiblePaths = [
      path.resolve(__dirname, '../templates/version-checker-template.ts'), // 源码路径
      path.resolve(__dirname, './templates/version-checker-template.ts'), // 打包后路径1
      path.resolve(__dirname, 'templates/version-checker-template.ts'), // 打包后路径2
      path.resolve(__dirname, '../dist/templates/version-checker-template.ts'), // 相对dist路径
      path.resolve(process.cwd(), 'dist/templates/version-checker-template.ts'), // 绝对路径
      // npm包中的路径
      path.resolve(__dirname, '../../templates/version-checker-template.ts'),
      path.resolve(__dirname, '../../../templates/version-checker-template.ts'),
    ];

    let templateFound = false;
    for (const possiblePath of possiblePaths) {
      try {
        if (fs.existsSync(possiblePath)) {
          templatePath = possiblePath;
          tsCode = fs.readFileSync(templatePath, 'utf-8');
          templateFound = true;
          break;
        }
      } catch (error) {
        // 继续尝试下一个路径
        continue;
      }
    }

    if (!templateFound) {
      throw new Error('无法找到模板文件，尝试的路径: ' + possiblePaths.join(', '));
    }

    // 替换配置占位符
    tsCode = tsCode.replace('__VERSION_CHECK_CONFIG__', JSON.stringify(config));

    // 使用 TypeScript 编译器转换为 JavaScript
    const result = ts.transpileModule(tsCode, {
      compilerOptions: {
        target: ts.ScriptTarget.ES5, // 目标 ES5，兼容性更好
        module: ts.ModuleKind.None, // 不使用模块化语法
        lib: ['ES2015', 'DOM'], // 支持 ES2015 和 DOM API
        strict: false, // 不启用严格模式
        removeComments: true, // 移除注释
        downlevelIteration: true, // 支持迭代器降级
      },
    });

    return result.outputText;
  } catch (error) {
    console.warn('从模板文件生成版本检查脚本失败');
    return '';
  }
}

/**
 * 默认的版本检查配置
 */
export const DEFAULT_VERSION_CHECK_CONFIG = {
  checkInterval: 30000, // 30秒检查一次
  enableNotify: true, // 启用通知
  versionFile: 'version.json', // 版本文件路径
  enableConsoleLog: true, // 启用控制台日志
  maxRetries: 3, // 最大重试次数
  retryDelay: 5000, // 重试延迟时间
  injectPosition: 'head' as 'head' | 'body', // 注入位置
  minify: false, // 是否压缩脚本
};
