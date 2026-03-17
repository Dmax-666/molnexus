import { defineConfig } from 'vite';

export default defineConfig({
  // 基本公共路径
  base: '/',
  // 服务器配置
  server: {
    port: 3000,
    open: true
  },
  // 构建配置
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // 启用源码映射用于调试
    sourcemap: true
  }
});