// 状态变更接口 Origin 白名单（spec usage-admin R1：登录/登出 SHALL 校验；P1-1 抽共用）
export function originAllowed(origin: string | string[] | undefined): boolean {
  const o = typeof origin === 'string' ? origin : Array.isArray(origin) ? origin[0] : undefined;
  // 缺 Origin 放行：同源表单提交与 curl 场景（P2-2 处置：保留，fetch 场景浏览器必带 Origin）
  if (o === undefined) return true;
  if (o === 'https://admin.snapdiff.app') return true;
  if (process.env.ALLOW_LOCALHOST_ORIGIN === '1' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return true;
  return false;
}
