"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildCompressUrl = exports.RENDER_BASE = void 0;
// 渲染服务 URL 拼接（v5 render-url 架构核心，与水印/二维码包 render-url.ts 同构）
// 官方 faas.md「返回附件字段」：attachment/url 的 content 必须是「可通过 http.Get
// 直接下载的公共资源 URL」，飞书平台服务端拉取后转存为持久附件
exports.RENDER_BASE = 'https://cmp.snapdiff.app/api/compress';
/** 拼压缩 URL。URLSearchParams 自动百分号编码（tmp_url 的签名参数安全透传） */
function buildCompressUrl(p) {
    const params = new URLSearchParams();
    params.set('src', p.src);
    params.set('edge', p.edge);
    params.set('q', p.q);
    params.set('fmt', p.fmt);
    return `${exports.RENDER_BASE}?${params.toString()}`;
}
exports.buildCompressUrl = buildCompressUrl;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVuZGVyLXVybC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9yZW5kZXItdXJsLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDREQUE0RDtBQUM1RCwrREFBK0Q7QUFDL0QsbUNBQW1DO0FBQ3RCLFFBQUEsV0FBVyxHQUFHLHVDQUF1QyxDQUFDO0FBYW5FLHlEQUF5RDtBQUN6RCxTQUFnQixnQkFBZ0IsQ0FBQyxDQUFvQjtJQUNuRCxNQUFNLE1BQU0sR0FBRyxJQUFJLGVBQWUsRUFBRSxDQUFDO0lBQ3JDLE1BQU0sQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUN6QixNQUFNLENBQUMsR0FBRyxDQUFDLE1BQU0sRUFBRSxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDM0IsTUFBTSxDQUFDLEdBQUcsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO0lBQ3JCLE1BQU0sQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUN6QixPQUFPLEdBQUcsbUJBQVcsSUFBSSxNQUFNLENBQUMsUUFBUSxFQUFFLEVBQUUsQ0FBQztBQUMvQyxDQUFDO0FBUEQsNENBT0MifQ==