import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // 集成测试连真实 Neon 测试分支（原则 6 零 Mock 零跳过），冷启动 5s 挂起需宽超时
    testTimeout: 30000,
    hookTimeout: 60000,
    // 集成套件共享同一测试分支（有状态），文件间禁止并行，防清库互相踩踏
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json'],
      include: ['lib/**/*.ts', 'api/**/*.ts'],
    },
  },
});
