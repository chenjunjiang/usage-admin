// i18n 初始化（zh 为源，en/jp 由官方翻译工具产出后替换，T6）
// 语言跟随飞书界面语言（bitable.bridge.getLanguage）
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { bitable } from "@lark-base-open/js-sdk";
import translationZH from "./zh.json";
import translationEN from "./en.json";
import translationJP from "./jp.json";

void i18n.use(initReactI18next).init({
  resources: {
    zh: { translation: translationZH },
    en: { translation: translationEN },
    jp: { translation: translationJP },
  },
  lng: "zh",
  fallbackLng: "zh",
  interpolation: { escapeValue: false },
});

// 跟随飞书界面语言（zh/en/jp 之外的语言回退 en）
void bitable.bridge.getLanguage().then((lng) => {
  const target = ["zh", "en", "jp"].includes(lng) ? lng : "en";
  if (i18n.language !== target) void i18n.changeLanguage(target);
});

export default i18n;
