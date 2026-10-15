// 三语文案（上架硬要求：zh-CN / en-US / ja-JP）
// 表单 label 与 option label 走 field.t() 翻译；
// ⚠️ 状态文案：FieldContext 无 locale 通道，execute 固定取 zh-CN（SPEC v1.4 锁定，key 预留）

export interface I18nMessages {
  messages: Record<'zh-CN' | 'en-US' | 'ja-JP', Record<string, string>>;
}

export const messages: I18nMessages['messages'] = {
  'zh-CN': {
    source: '附件字段',
    codeType: '识别码型',
    optAuto: '自动（QR/条形码都试）',
    optQr: '仅 QR 二维码',
    optBarcode: '仅条形码（Code128/EAN-13）',
    warnNotImage: '⚠️ 仅支持 PNG/JPG 图片',
    warnNoCode: '⚠️ 未识别到码',
    warnOversize: '⚠️ 图片过大，请压缩后重试',
    warnCorrupt: '⚠️ 图片损坏或格式不支持',
    warnNoDirectLink: '⚠️ 附件缺少临时链接，请删除后重新上传附件',
  },
  'en-US': {
    source: 'Attachment Field',
    codeType: 'Code Type',
    optAuto: 'Auto (try QR and barcodes)',
    optQr: 'QR Code only',
    optBarcode: 'Barcodes only (Code128/EAN-13)',
    warnNotImage: '⚠️ Only PNG/JPG images are supported',
    warnNoCode: '⚠️ No code detected',
    warnOversize: '⚠️ Image too large, please compress and retry',
    warnCorrupt: '⚠️ Image corrupted or unsupported format',
    warnNoDirectLink: '⚠️ Attachment has no temporary link, please delete and re-upload it',
  },
  'ja-JP': {
    source: '添付ファイルフィールド',
    codeType: 'コードタイプ',
    optAuto: '自動（QR/バーコード両方）',
    optQr: 'QR コードのみ',
    optBarcode: 'バーコードのみ（Code128/EAN-13）',
    warnNotImage: '⚠️ PNG/JPG 画像のみ対応',
    warnNoCode: '⚠️ コードを認識できませんでした',
    warnOversize: '⚠️ 画像が大きすぎます。圧縮して再試行してください',
    warnCorrupt: '⚠️ 画像が破損しているか未対応の形式です',
    warnNoDirectLink: '⚠️ 添付ファイルに一時リンクがありません。削除して再アップロードしてください',
  },
};
