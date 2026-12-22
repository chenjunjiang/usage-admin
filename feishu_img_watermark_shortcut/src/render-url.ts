// 渲染服务 URL 拼接（v5 render-url 架构核心，与二维码生成包 render-url.ts 同构）
// 官方 faas.md「返回附件字段」：attachment/url 的 content 必须是「可通过 http.Get
// 直接下载的公共资源 URL」，飞书平台服务端拉取后转存为持久附件
export const RENDER_BASE = 'https://wm.snapdiff.app/api/watermark';

export interface WatermarkUrlParams {
  /** 源图直链（飞书附件自带 tmp_url 签名地址） */
  src: string;
  /** 水印类型：text=文字水印；qr=记录二维码水印 */
  type: 'text' | 'qr';
  /** text=水印文字；qr=记录 URL */
  text: string;
  /** 九宫格位置 tl/tc/tr/cl/cc/cr/bl/bc/br */
  pos: string;
  /** 字号档位 s/m/l（仅 text 生效） */
  size: string;
  /** 颜色 white/black/red/yellow（仅 text 生效） */
  color: string;
  /** 不透明度 100/70/50/30（仅 text 生效） */
  opacity: string;
  /** 用量主体假名（第二层，design D3；缺失/空串不发键——usage-tk.computeTk 产出） */
  tk?: string;
}

/** 拼渲染 URL。URLSearchParams 自动百分号编码（中文/换行/& 等特殊字符安全） */
export function buildWatermarkUrl(p: WatermarkUrlParams): string {
  const params = new URLSearchParams();
  params.set('src', p.src);
  params.set('type', p.type);
  params.set('text', p.text);
  params.set('pos', p.pos);
  if (p.type === 'text') {
    // QR 模式视觉锁：服务端忽略 color/size/opacity，不传避免歧义
    params.set('size', p.size);
    params.set('color', p.color);
    params.set('opacity', p.opacity);
  }
  // 第二层：tk 非空才发键（缺失等同缺失入库，spec「tk 四态」）
  if (p.tk) params.set('tk', p.tk);
  return `${RENDER_BASE}?${params.toString()}`;
}
