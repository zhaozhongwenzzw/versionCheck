import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
// import { VitePlugin } from 'universal-build-plugin-version-check';
import { VitePlugin } from '../../src';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VitePlugin({
      debug: true,
      versionInfo: {
        versionType: 'custom',
        customVersion: () => new Date().getTime(),
      },
      versionCheck: { checkInterval: 5000, enableNotify: true },
    }),
  ],
});
