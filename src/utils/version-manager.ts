import { promises as fs } from 'fs';
import * as path from 'path';
import type { VersionInfoOption } from '../types';
import { exec } from 'child_process'; // 使用 import 语法
import { promisify } from 'util';
/**
 * 版本信息接口
 */
export interface VersionInfo {
  /** 版本号 */
  version: string | number;
  /** 构建时间 */
  buildTime: string;
  /** Git 提交哈希 */
  gitCommit?: string;
  /** Git 分支 */
  gitBranch?: string;
  /** 项目名称 */
  projectName?: string;

  meta?: {
    [key: string]: any;
  };
}

/**
 * 版本管理工具类
 */
export class VersionManager {
  private rootDir: string;
  private versionFilePath: string;

  constructor(rootDir: string = process.cwd()) {
    this.rootDir = rootDir;
    this.versionFilePath = path.join(rootDir, 'version.json');
  }

  /**
   * 生成版本信息
   */
  async generateVersionInfo(options: VersionInfoOption): Promise<VersionInfo> {
    let version,
      gitCommit = '',
      gitBranch = '';
    switch (options.versionType) {
      case 'git-hash': {
        const gitInfo = await this.generateGitHashVersionInfo();
        version = gitInfo.version;
        gitCommit = gitInfo.gitCommit;
        gitBranch = gitInfo.gitBranch;
        break;
      }
      case 'package': {
        version = await this.generatePackageInfo();
        break;
      }
      case 'custom': {
        version = await this.generateCustomVersionInfo(options);
        break;
      }
      default: {
        console.log(
          '❌ 未知的版本类型，已切换至 package.json 版本 | Unknown version type, fallback to package.json version'
        );
        version = await this.generatePackageInfo();
        break;
      }
    }
    const versionInfo: VersionInfo = {
      version,
      gitCommit,
      gitBranch,
      buildTime: new Date().toISOString(),
      meta: options?.meta ?? {},
    };
    return versionInfo;
  }

  /**
   * git 生成版本号
   */
  async generateGitHashVersionInfo(): Promise<{
    version: string;
    gitCommit: string;
    gitBranch: string;
  }> {
    // 尝试获取 Git 信息
    const versionInfo = {
      version: '',
      gitCommit: '',
      gitBranch: '',
    };
    try {
      const gitInfo = await this.getGitInfo();
      versionInfo.version = gitInfo.commit;
      versionInfo.gitCommit = gitInfo.commit;
      versionInfo.gitBranch = gitInfo.branch;
    } catch (error) {
      console.warn(error);
      versionInfo.version = this.generateTimestampVersion();
    }

    return versionInfo;
  }

  /**
   *  自定义配置版本生成信息
   */

  async generateCustomVersionInfo(options: VersionInfoOption) {
    // 通过判别式联合收窄到 CustomVersionOption
    if (options.versionType !== 'custom') {
      throw new Error('Invalid versionType: expected "custom"');
    }

    const { customVersion } = options;
    if (!customVersion) {
      throw new Error('Custom version must be provided');
    }

    if (typeof customVersion === 'function') {
      return this.isAsyncFunction(customVersion) ? await customVersion() : customVersion();
    } else {
      return customVersion;
    }
  }

  /**
   * 读取package.json生成信息, 兜底方案，如果所有都生成错误，会使用当前时间戳生成
   */

  async generatePackageInfo() {
    let version = '';
    try {
      const packageJsonPath = path.join(this.rootDir, 'package.json');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'));
      version = packageJson.version || this.generateTimestampVersion();
    } catch (error) {
      console.error(
        '📦 读取或解析 package.json 失败 | Failed to read or parse package.json:',
        error
      );
      version = this.generateTimestampVersion();
    }
    return version;
  }

  /**
   * 时间戳生成版本号，降级处理
   */
  generateTimestampVersion(): string {
    console.warn(
      '🔧 版本生成失败，已自动切换至时间戳模式 | Version generation failed, fallback to timestamp mode'
    );
    // 获取当前的时间戳（以毫秒为单位）
    const timestamp = Date.now();
    return timestamp.toString();
  }

  /**
   * 写入版本文件
   * @param versionInfo 版本信息
   * @param outputDir 可选的输出目录，如果不提供则使用默认的项目根目录
   */
  async writeVersionFile(versionInfo: VersionInfo, outputDir?: string): Promise<void> {
    try {
      // 确定版本文件的输出路径
      const targetDir = outputDir || this.rootDir;
      const versionFilePath = path.join(targetDir, 'version.json');

      // 确保输出目录存在
      await fs.mkdir(targetDir, { recursive: true });

      const versionJson = JSON.stringify(versionInfo, null, 2);
      await fs.writeFile(versionFilePath, versionJson, 'utf-8');
      console.log(`✅ Version file generated: ${versionFilePath}`);
    } catch (error) {
      console.error('Failed to write version file:', error);
      throw error;
    }
  }

  /**
   * 读取现有版本文件
   */
  async readVersionFile(): Promise<VersionInfo | null> {
    try {
      const content = await fs.readFile(this.versionFilePath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.error('Failed to read version file:', error);
      return null;
    }
  }

  /**
   * 获取 Git 信息
   */
  private async getGitInfo(): Promise<{ commit: string; branch: string }> {
    const execAsync = promisify(exec);

    try {
      const [commitResult, branchResult] = await Promise.all([
        execAsync('git rev-parse HEAD', { cwd: this.rootDir }),
        execAsync('git rev-parse --abbrev-ref HEAD', { cwd: this.rootDir }),
      ]);

      return {
        commit: commitResult.stdout.trim(),
        branch: branchResult.stdout.trim(),
      };
    } catch (error) {
      throw new Error('❌ Not a git repository or git not available\n' + error);
    }
  }

  /**
   * 清理版本文件
   */
  async cleanVersionFile(): Promise<void> {
    try {
      await fs.unlink(this.versionFilePath);
      console.log('Version file cleaned');
    } catch (error) {
      // 文件不存在时忽略错误
    }
  }

  isAsyncFunction(fn: unknown): fn is (...args: any[]) => Promise<any> {
    return typeof fn === 'function' && fn.constructor.name === 'AsyncFunction';
  }
}
