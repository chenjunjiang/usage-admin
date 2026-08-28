import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    // canvas/Worker 在 jsdom 不存在：toImage/watermark 的渲染链路不测，
    // 纯函数部分单测 + vitest-canvas-mock 验证参数传递（工程决策 E2）
  },
});
