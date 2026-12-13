import solid from '@solidjs/vite-plugin';
import solidV2 from 'eslint-plugin-solid/configs/v2';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  plugins: [solid({ diagnostics: true })],
  optimizeDeps: { exclude: ['@ui-sdk/core'] },
  server: {
    port: 3000,
  },
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,
  },
  lint: {
    ignorePatterns: ['dist/**', '.claude/**'],
    jsPlugins: ['eslint-plugin-solid'],
    options: { typeAware: true, typeCheck: true },
    settings: solidV2.settings,
    rules: solidV2.rules,
  },
  fmt: {
    ignorePatterns: ['dist/**', '.claude/**', 'AGENTS.md', 'skills-lock.json'],
    printWidth: 80,
    singleQuote: true,
  },
});
