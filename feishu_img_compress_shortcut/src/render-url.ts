// 渲染服务 URL 拼接（v5 render-url 架构核心，与水印/二维码包 render-url.ts 同构）
// 官方 faas.md「返回附件字段」：attachment/url 的 content 必须是「可通过 http.Get
// 直接下载的公共资源 URL」，飞书平台服务端拉取后转存为持久附件
export const RENDER_BASE = 'https://cmp.snapdiff.app/api/compress';

export interface CompressUrlParams {
  /** 源图直链（飞书附件自带 tmp_url 签名地址） */
  src: string;
  /** 最长边目标：keep / 1920 / 1080 / <100-8000> */
  edge: string;
  /** JPEG 质量档：85 / 75 / 60（仅 JPG 编码生效） */
  q: string;
  /** 输出格式：keep=保留源格式；jpg=统一 JPG（alpha 合成白底） */
  fmt: string;
  /** 用量主体假名（第二层，design D3；缺失/空串不发键——usage-tk.computeTk 产出） */
  tk?: string;
}

/** 拼压缩 URL。URLSearchParams 自动百分号编码（tmp_url 的签名参数安全透传） */
export function buildCompressUrl(p: CompressUrlParams): string {
  const params = new URLSearchParams();
  params.set('src', p.src);
  params.set('edge', p.edge);
  params.set('q', p.q);
  params.set('fmt', p.fmt);
  // 第二层：tk 非空才发键（缺失等同缺失入库，spec「tk 四态」）
  if (p.tk) params.set('tk', p.tk);
  return `${RENDER_BASE}?${params.toString()}`;
}
