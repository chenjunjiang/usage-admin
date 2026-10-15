// 三语文案（上架硬要求：zh-CN / en-US / ja-JP）

export interface I18nMessages {
  messages: Record<'zh-CN' | 'en-US' | 'ja-JP', Record<string, string>>;
}

export const messages: I18nMessages['messages'] = {
  'zh-CN': {
    source: '图片附件字段',
    wmType: '水印类型',
    optText: '文字水印',
    optQr: '记录二维码水印',
    textSource: '文字内容字段',
    position: '水印位置',
    posTL: '左上', posTC: '上中', posTR: '右上',
    posCL: '左中', posCC: '正中', posCR: '右中',
    posBL: '左下', posBC: '下中', posBR: '右下',
    fontSize: '字号',
    sizeS: '小', sizeM: '中', sizeL: '大',
    color: '颜色',
    colorWhite: '白色', colorBlack: '黑色', colorRed: '红色', colorYellow: '黄色',
    opacity: '透明度',
  },
  'en-US': {
    source: 'Image Attachment Field',
    wmType: 'Watermark Type',
    optText: 'Text Watermark',
    optQr: 'Record QR Watermark',
    textSource: 'Text Source Field',
    position: 'Position',
    posTL: 'Top Left', posTC: 'Top Center', posTR: 'Top Right',
    posCL: 'Middle Left', posCC: 'Center', posCR: 'Middle Right',
    posBL: 'Bottom Left', posBC: 'Bottom Center', posBR: 'Bottom Right',
    fontSize: 'Font Size',
    sizeS: 'Small', sizeM: 'Medium', sizeL: 'Large',
    color: 'Color',
    colorWhite: 'White', colorBlack: 'Black', colorRed: 'Red', colorYellow: 'Yellow',
    opacity: 'Opacity',
  },
  'ja-JP': {
    source: '画像添付フィールド',
    wmType: '透かしタイプ',
    optText: 'テキスト透かし',
    optQr: 'レコード QR 透かし',
    textSource: 'テキストフィールド',
    position: '位置',
    posTL: '左上', posTC: '中央上', posTR: '右上',
    posCL: '左中', posCC: '中央', posCR: '右中',
    posBL: '左下', posBC: '中央下', posBR: '右下',
    fontSize: 'フォントサイズ',
    sizeS: '小', sizeM: '中', sizeL: '大',
    color: '色',
    colorWhite: '白', colorBlack: '黒', colorRed: '赤', colorYellow: '黄',
    opacity: '不透明度',
  },
};
