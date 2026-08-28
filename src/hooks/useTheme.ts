// 深浅主题 hook（官方指南方案：getTheme + onThemeChange，实时响应切换）
import { useEffect, useState } from "react";
import { bitable, ThemeModeType } from "@lark-base-open/js-sdk";

export function useTheme(): ThemeModeType {
  const [theme, setTheme] = useState<ThemeModeType>(ThemeModeType.LIGHT);

  useEffect(() => {
    let mounted = true;
    void bitable.bridge.getTheme().then((t) => {
      if (mounted) setTheme(t);
    });
    // onThemeChange 返回取消订阅函数
    const off = bitable.bridge.onThemeChange((ev) => {
      setTheme(ev.data.theme);
    });
    return () => {
      mounted = false;
      off();
    };
  }, []);

  useEffect(() => {
    // CSS 变量挂到根节点，组件层用 var() 取色
    document.documentElement.dataset.theme = theme === ThemeModeType.DARK ? "dark" : "light";
  }, [theme]);

  return theme;
}
