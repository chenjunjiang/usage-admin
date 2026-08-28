import { defineConfig } from "vitest/config";

// 注意：不引入 @vitejs/plugin-react（v2 与 vitest 的 preamble 注入冲突）；
// 测试环境 JSX 由 esbuild 按 tsconfig 的 react-jsx 自动处理，无需插件
export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    // canvas/Worker 在 jsdom 不存在：toImage/watermark 的渲染链路不测，
    // 纯函数部分单测 + vitest-canvas-mock 验证参数传递（工程决策 E2）
  },
});
