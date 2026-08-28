// vitest 全局初始化
import "@testing-library/jest-dom/vitest";
import "vitest-canvas-mock";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import translationZH from "../src/locales/zh.json";

// 组件测试用 i18n（zh 源）
void i18n.use(initReactI18next).init({
  resources: { zh: { translation: translationZH } },
  lng: "zh",
  fallbackLng: "zh",
  interpolation: { escapeValue: false },
});
