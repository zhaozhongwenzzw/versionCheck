import { defineConfig } from 'vite';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync } from 'fs';

export default defineConfig({
  build: {
    lib: {
      // 入口文件
      entry: resolve(__dirname, 'src/index.ts'),
      // 库名称
      name: 'UniversalBuildPlugin',
      // 输出文件名格式
      fileName: format => `index.${format === 'es' ? 'esm' : format}.js`,
      // 输出格式
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      // 确保外部化处理那些你不想打包进库的依赖
      external: [
        'vite',
        'webpack',
        'rollup',
        'fs',
        'path',
        'child_process',
        'util',
        'fs/promises',
        'os',
        'crypto',
        'events',
        'stream',
        'buffer',
        'url',
        'querystring',
        'assert',
        'constants',
      ],
      output: {
        // 在 UMD 构建模式下为这些外部化的依赖提供一个全局变量
        globals: {
          vite: 'Vite',
          webpack: 'Webpack',
          rollup: 'Rollup',
          fs: 'fs',
          path: 'path',
          child_process: 'child_process',
          util: 'util',
        },
      },
    },
    // 目标环境为 Node.js
    target: 'node16',
    // 生成 sourcemap
    sourcemap: false,
    // 输出目录
    outDir: 'dist',
    // 清空输出目录
    emptyOutDir: true,
  },
  plugins: [
    // 自定义插件：复制模板文件
    {
      name: 'copy-templates',
      writeBundle() {
        // 确保 templates 目录存在
        const templatesDir = resolve(__dirname, 'dist/templates');
        if (!existsSync(templatesDir)) {
          mkdirSync(templatesDir, { recursive: true });
        }

        // 复制模板文件
        const sourceTemplate = resolve(__dirname, 'src/templates/version-checker-template.ts');
        const targetTemplate = resolve(__dirname, 'dist/templates/version-checker-template.ts');

        if (existsSync(sourceTemplate)) {
          copyFileSync(sourceTemplate, targetTemplate);
          console.log('✓ 模板文件已复制到 dist/templates/');
        }
      },
    },
  ],
});
