import { defineConfig } from 'vitest/config';

// 独立测试配置：node 环境（纯函数测试，无 DOM），与生成包口径一致
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/**/*.test.ts'],
  },
});
