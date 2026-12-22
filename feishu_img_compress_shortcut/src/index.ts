// 飞书多维表格字段捷径：附件图片批量压缩（缩尺寸/转格式/压质量）写回附件字段
//
// 架构（v5 render-url，与水印/二维码包同构，官方 faas.md「返回附件字段」标准姿势）：
//  - 沙箱不下载/不解码/不上传：execute 归一化参数后，逐附件拼压缩服务 URL 直接返回
//  - 渲染服务 compress-render-api（cmp.snapdiff.app）拉源图（附件自带 tmp_url 签名直链，匿名可 GET）
//    -> 判定矩阵（压缩 or 原样回源）-> 飞书平台服务端拉取后转存为持久附件
//  - 无凭据、无授权、无需粘贴表格链接；源附件列永不动（输出在捷径列，天然非破坏性）
// 返回语义：
//   空附件 = Success data: []；表单错误 = InvalidArgument；缺 tmp_url 的附件 = 该条目跳过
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
import { buildCompressUrl } from './render-url';
import { computeTk } from './usage-tk';
import { AttachmentLike } from './attachment';

const { t } = field;

/** 枚举白名单（execute 内复核，非法值 -> InvalidArgument，与服务端逐条对齐） */
const MAX_EDGES = ['keep', '1920', '1080', 'custom'] as const;
const QUALITIES = ['85', '75', '60'] as const;
const FMTS = ['keep', 'jpg'] as const;
/** 自定义最长边区间（与服务端 EDGE_MIN/EDGE_MAX 对齐） */
const EDGE_MIN = 100;
const EDGE_MAX = 8000;

/** 单附件处理数上限（超出跳过 + 日志），对齐水印包 */
const MAX_ATTACHMENTS = 10;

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
      key: 'maxEdge',
      label: t('maxEdge'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: t('edgeKeep'), value: 'keep' },
          { label: '1920px', value: '1920' },
          { label: '1080px', value: '1080' },
          { label: t('edgeCustom'), value: 'custom' },
        ],
        defaultValue: '1920',
      },
      validator: { required: true },
    },
    {
      key: 'maxEdgeCustom',
      label: t('edgeCustomVal'),
      component: FieldComponent.Input,
      props: { placeholder: t('edgeCustomPlaceholder') },
      validator: { required: false }, // custom 模式必填（execute 内校验，先例=水印 textField）
    },
    {
      key: 'quality',
      label: t('quality'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: t('qHigh'), value: '85' },
          { label: t('qMid'), value: '75' },
          { label: t('qLow'), value: '60' },
        ],
        defaultValue: '75',
      },
      validator: { required: false },
    },
    {
      key: 'outputFormat',
      label: t('outFmt'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: t('fmtKeep'), value: 'keep' },
          { label: t('fmtJpg'), value: 'jpg' },
        ],
        defaultValue: 'keep',
      },
      validator: { required: true },
    },
  ],
  execute: async (
    formItemParams: Record<string, unknown>,
    context: Record<string, any>,
  ): Promise<{
    code: number;
    data: { name: string; content: string; contentType: string }[];
  }> => {
    // 官方 debugLog 口径：带 logID 的结构化日志；禁记 tmp_url/文件名内容
    const debugLog = (arg: unknown) => console.log(JSON.stringify({ arg, logID: context.logID }));
    const invalid = () => ({ code: FieldCode.InvalidArgument, data: [] });

    try {
      debugLog({ step: 'start', v: 'v1-render-url' });

      // 1. 附件归一化；空附件 -> 空数组（对齐系列包空值行为）
      const attachments = normalizeAttachments(formItemParams.attachmentField);
      if (!attachments) return { code: FieldCode.Success, data: [] };

      // 2. 参数归一化 + 枚举白名单复核（非法值 -> InvalidArgument）
      const maxEdge = normalizeSelectValue(formItemParams.maxEdge) || '1920';
      if (!(MAX_EDGES as readonly string[]).includes(maxEdge)) return invalid();
      // custom 模式：maxEdgeCustom 必填且为 100-8000 整数（配置错误 -> InvalidArgument）
      let edgeParam: string;
      if (maxEdge === 'custom') {
        const customRaw = normalizeSourceValue(formItemParams.maxEdgeCustom);
        const v = customRaw.ok ? customRaw.normalized.trim() : '';
        if (!/^\d+$/.test(v)) return invalid();
        const n = Number(v);
        if (n < EDGE_MIN || n > EDGE_MAX) return invalid();
        edgeParam = String(n);
      } else {
        edgeParam = maxEdge;
      }
      const quality = normalizeSelectValue(formItemParams.quality) || '75';
      if (!(QUALITIES as readonly string[]).includes(quality)) return invalid();
      const fmt = normalizeSelectValue(formItemParams.outputFormat) || 'keep';
      if (!(FMTS as readonly string[]).includes(fmt)) return invalid();

      // 3. 逐附件拼压缩 URL（>10 只处理前 10，对齐系列包）；缺 tmp_url 的附件跳过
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
        // 非图片附件在捷径侧跳过（AC7 决策门：平台转换是「一格全有或全无」语义，
        // 任何条目 422 都会拖垮整格——非图片必须在进管线前滤掉；按 mimeType + 扩展名双判）
        const isImage =
          (typeof att.mimeType === 'string' && att.mimeType.startsWith('image/')) ||
          /\.(png|jpe?g)$/i.test(String(att.name || ''));
        if (!isImage) {
          skipped++;
          debugLog({ step: 'skip_not_image', index: i });
          continue;
        }
        // 输出扩展名：fmt=jpg 恒 .jpg；keep 按源格式推断（同水印 index 推断逻辑；
        // re-serve 兜底时扩展名可能与实际内容不符——SPEC 已锁定该已知取舍，以内容字节为准）
        const ext = fmt === 'jpg' || att.mimeType === 'image/jpeg' || /\.jpe?g$/i.test(String(att.name || '')) ? 'jpg' : 'png';
        data.push({
          name: outputFileName(att.name, ext, i),
          content: buildCompressUrl({ src: att.tmp_url, edge: edgeParam, q: quality, fmt, tk }),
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
