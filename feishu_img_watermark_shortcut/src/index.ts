// 飞书多维表格字段捷径：附件图片加文字/记录二维码水印写回附件字段
//
// 架构（2026-10-15 v5 render-url，与二维码生成包同构，官方 faas.md「返回附件字段」标准姿势）：
//  - 沙箱不下载/不渲染/不上传：execute 归一化参数后，逐附件拼渲染服务 URL 直接返回
//  - 渲染服务 wm-render-api（wm.snapdiff.app）拉源图（附件自带 tmp_url 签名直链，匿名可 GET）
//    -> 解码 -> 加水印（中文字体/QR）-> 编码，飞书平台服务端拉取后转存为持久附件
//  - 无凭据、无授权、无需粘贴表格链接（v3 feishu_user 授权注入架构废弃：
//    配置面板被迫出现「关联账号+粘贴表格链接」，且个人开发者模式下授权关联失败）
// 返回语义：
//   空附件/行级文字空/recordURL 空 = Success data: []
//   表单错误 = InvalidArgument；缺 tmp_url 的附件 = 该条目跳过（渲染服务侧失败不影响同批其他附件）
import {
  basekit,
  FieldType,
  field,
  FieldComponent,
  FieldCode,
} from '@lark-opdev/block-basekit-server-api';
import { messages } from './i18n-messages';
import {
  normalizeSourceValue,
  normalizeSelectValue,
  normalizeAttachments,
  outputFileName,
} from './validation';
import { buildWatermarkUrl } from './render-url';
import { computeTk } from './usage-tk';
import { AttachmentLike } from './attachment';

const { t } = field;

/** QR 模式开关（对齐 v3 发布决策门） */
export const QR_MODE_ENABLED = true;

/** 枚举白名单（execute 内复核，非法值 -> InvalidArgument） */
const POSITIONS = ['tl', 'tc', 'tr', 'cl', 'cc', 'cr', 'bl', 'bc', 'br'] as const;
const FONT_SIZES = ['s', 'm', 'l'] as const;
const COLORS = ['white', 'black', 'red', 'yellow'] as const;
const OPACITIES = ['100', '70', '50', '30'] as const;
const WM_TYPES = QR_MODE_ENABLED ? ['text', 'qr'] : ['text'];

/** 单附件处理数上限（超出跳过 + 日志），对齐 v3 */
const MAX_ATTACHMENTS = 10;

const qrOption = { label: t('optQr'), value: 'qr' };
const formOptions = QR_MODE_ENABLED
  ? [{ label: t('optText'), value: 'text' }, qrOption]
  : [{ label: t('optText'), value: 'text' }];

basekit.addField({
  // 三语文案（表单 label 与 option label）
  i18n: { messages },
  // v5：不声明 authorizations（源图走 tmp_url 签名直链，无需用户授权）
  // 返回附件字段（单元格直接缩略图预览）
  resultType: { type: FieldType.Attachment },
  formItems: [
    {
      key: 'attachmentField',
      label: t('source'),
      component: FieldComponent.FieldSelect,
      props: { supportType: [FieldType.Attachment] },
      validator: { required: true },
    },
    {
      key: 'watermarkType',
      label: t('wmType'),
      component: FieldComponent.SingleSelect,
      props: { options: formOptions, defaultValue: 'text' },
      validator: { required: true },
    },
    {
      key: 'textField',
      label: t('textSource'),
      component: FieldComponent.FieldSelect,
      props: { supportType: [FieldType.Text, FieldType.Url, FieldType.Number] },
      validator: { required: false },
    },
    {
      key: 'position',
      label: t('position'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: t('posTL'), value: 'tl' }, { label: t('posTC'), value: 'tc' }, { label: t('posTR'), value: 'tr' },
          { label: t('posCL'), value: 'cl' }, { label: t('posCC'), value: 'cc' }, { label: t('posCR'), value: 'cr' },
          { label: t('posBL'), value: 'bl' }, { label: t('posBC'), value: 'bc' }, { label: t('posBR'), value: 'br' },
        ],
        defaultValue: 'br',
      },
      validator: { required: false },
    },
    {
      key: 'fontSize',
      label: t('fontSize'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: t('sizeS'), value: 's' }, { label: t('sizeM'), value: 'm' }, { label: t('sizeL'), value: 'l' },
        ],
        defaultValue: 'm',
      },
      validator: { required: false },
    },
    {
      key: 'color',
      label: t('color'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: t('colorWhite'), value: 'white' }, { label: t('colorBlack'), value: 'black' },
          { label: t('colorRed'), value: 'red' }, { label: t('colorYellow'), value: 'yellow' },
        ],
        defaultValue: 'white',
      },
      validator: { required: false },
    },
    {
      key: 'opacity',
      label: t('opacity'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: '100%', value: '100' }, { label: '70%', value: '70' },
          { label: '50%', value: '50' }, { label: '30%', value: '30' },
        ],
        defaultValue: '70',
      },
      validator: { required: false },
    },
  ],
  execute: async (
    formItemParams: Record<string, unknown>,
    context: Record<string, any>,
  ): Promise<{
    code: number;
    data: { name: string; content: string; contentType: string }[];
  }> => {
    // 官方 debugLog 口径：带 logID 的结构化日志；禁记水印内容/记录 URL
    const debugLog = (arg: unknown) => console.log(JSON.stringify({ arg, logID: context.logID }));
    const invalid = () => ({ code: FieldCode.InvalidArgument, data: [] });

    try {
      debugLog({ step: 'start', v: 'v5-render-url' });

      // 1. 附件归一化；空附件 -> 空数组
      const attachments = normalizeAttachments(formItemParams.attachmentField);
      if (!attachments) return { code: FieldCode.Success, data: [] };

      // 2. 参数归一化 + 枚举白名单复核（非法值 -> InvalidArgument）
      const wmType = normalizeSelectValue(formItemParams.watermarkType) || 'text';
      if (!(WM_TYPES as readonly string[]).includes(wmType)) return invalid();
      const position = (normalizeSelectValue(formItemParams.position) || 'br') as 'tl' | 'tc' | 'tr' | 'cl' | 'cc' | 'cr' | 'bl' | 'bc' | 'br';
      if (!(POSITIONS as readonly string[]).includes(position)) return invalid();
      const fontSizeKey = (normalizeSelectValue(formItemParams.fontSize) || 'm') as 's' | 'm' | 'l';
      if (!(FONT_SIZES as readonly string[]).includes(fontSizeKey)) return invalid();
      const color = (normalizeSelectValue(formItemParams.color) || 'white') as 'white' | 'black' | 'red' | 'yellow';
      if (!(COLORS as readonly string[]).includes(color)) return invalid();
      const opacityRaw = normalizeSelectValue(formItemParams.opacity) || '70';
      if (!(OPACITIES as readonly string[]).includes(opacityRaw)) return invalid();

      // 3. 按当前模式取水印内容（行级空值 -> 空数组，对齐 v3）
      let wmText: string;
      if (wmType === 'text') {
        if (formItemParams.textField === undefined || formItemParams.textField === null) {
          return invalid(); // 未配置文字字段（配置错误）
        }
        const src = normalizeSourceValue(formItemParams.textField);
        if (!src.ok || !src.normalized.trim()) {
          debugLog({ step: 'empty_text' });
          return { code: FieldCode.Success, data: [] };
        }
        wmText = src.normalized;
      } else {
        const recordURL = typeof context.recordURL === 'string' ? context.recordURL : '';
        if (!recordURL) {
          debugLog({ step: 'empty_record_url' });
          return { code: FieldCode.Success, data: [] }; // recordURL 空（调试模式）-> 空数组
        }
        wmText = recordURL;
      }

      // 4. 逐附件拼渲染 URL（>10 只处理前 10，对齐 v3）；缺 tmp_url 的附件跳过
      const list = attachments.slice(0, MAX_ATTACHMENTS) as AttachmentLike[];
      if (attachments.length > MAX_ATTACHMENTS) {
        debugLog({ step: 'attachments_capped', total: attachments.length });
      }
      const data: { name: string; content: string; contentType: string }[] = [];
      let skipped = 0;
      // 第二层：附加租户假名 tk（SHA-256 加盐哈希，原文不出沙箱；缺失/空串不发键——design D3）
      const tk = computeTk(context?.tenantKey);
      debugLog({ step: 'usage_tk', has_tk: tk !== '' });

      for (let i = 0; i < list.length; i++) {
        const att = list[i];
        if (typeof att.tmp_url !== 'string' || !att.tmp_url) {
          skipped++;
          debugLog({ step: 'skip_no_tmp_url', index: i });
          continue;
        }
        const ext = att.mimeType === 'image/jpeg' || /\.jpe?g$/i.test(String(att.name || '')) ? 'jpg' : 'png';
        data.push({
          name: outputFileName(att.name, ext, i),
          content: buildWatermarkUrl({
            src: att.tmp_url,
            type: wmType as 'text' | 'qr',
            text: wmText,
            pos: position,
            size: fontSizeKey,
            color,
            opacity: opacityRaw,
            tk,
          }),
          contentType: 'attachment/url',
        });
      }

      if (data.length === 0) {
        debugLog({ step: 'all_skipped', skipped });
        return { code: FieldCode.Success, data: [] };
      }

      debugLog({ step: 'done', count: data.length, skipped });
      return { code: FieldCode.Success, data };
    } catch (e) {
      debugLog({ step: 'exception', error: String(e).slice(0, 200) });
      return { code: FieldCode.Error, data: [] };
    }
  },
});

export default basekit;
