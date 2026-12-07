// 附件运行时形态（v5 只需要 tmp_url 与元信息；SDK d.ts 无 tmp_url，运行时扩展属性）
export interface AttachmentLike {
  attachmentToken?: string;
  tmp_url?: string;
  name?: string;
  size?: number;
  mimeType?: string;
}
