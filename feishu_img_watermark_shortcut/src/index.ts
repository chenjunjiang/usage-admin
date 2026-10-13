// 飞书多维表格字段捷径：附件图片加文字/记录二维码水印写回附件字段
// 返回语义（SPEC v1.8 锁定）：
//   可预期失败 = 跳过 + debugLog（非图片/超限/小图/损坏/QR 容纳不下/输出超限）
//   系统失败 = 整体 FieldCode.Error（下载非 200/超时/拒收/上传失败/换 URL 失败）
//   空附件/全跳过/行级文字空/recordURL 空 = Success data: []
//
// 凭据架构（2026-10-13 云端 1254500 同源修复，与生成包同构）：
//  - 生产 context 无 token/baseToken（官方字段表证实），凭据走 addField 声明的
//    authorizations（feishu_user OAuth2）+ context.fetch 第三参授权注入
//  - upload parent_node 必须是 app_token：生产 baseID 是无法定位表格的内部数字 id，
//    由用户表单粘贴表格链接（baseLink）后 extractAppToken 提取
import {
  basekit,
  FieldType,
  field,
  FieldComponent,
  FieldCode,
  AuthorizationType,
} from '@lark-opdev/block-basekit-server-api';
import { messages } from './i18n-messages';
import {
  normalizeSourceValue,
  normalizeSelectValue,
  normalizeAttachments,
  outputFileName,
  extractAppToken,
} from './validation';
import { downloadAttachment, AttachmentLike, MAX_BYTES, Auth } from './download';
import { decodeImage, DecodeError } from './decode';
import {
  applyWatermark,
  encodeOutput,
  makeDeadline,
  admitCpu,
  CPU_THRESHOLDS,
  Position,
  FontSizeKey,
  QR_MAX_LEN,
} from './watermark';
import { uploadOne, batchGetTmpUrls } from './upload';
import { WmColor } from './text-render';

const { t } = field;

/** QR 模式发布决策门（SPEC Task 0.2）：recordURL 生产未验证时可翻 false 关闭
 *  false 时：① formItems 移除 qr 选项 ② execute 收到 qr 参数 -> InvalidArgument */
export const QR_MODE_ENABLED = true;

/** 枚举白名单（execute 内复核，非法值 -> InvalidArgument） */
const POSITIONS = ['tl', 'tc', 'tr', 'cl', 'cc', 'cr', 'bl', 'bc', 'br'] as const;
const FONT_SIZES = ['s', 'm', 'l'] as const;
const COLORS = ['white', 'black', 'red', 'yellow'] as const;
const OPACITIES = ['100', '70', '50', '30'] as const;
const WM_TYPES = QR_MODE_ENABLED ? ['text', 'qr'] : ['text'];

/** 单附件处理数上限（超出跳过 + 日志） */
const MAX_ATTACHMENTS = 10;
/** 总 deadline（沙箱时限 Task 0 查证后校准）；收尾 8s 由批量换 URL 独占 */
const TOTAL_DEADLINE_MS = 50_000;
const RESERVE_MS = 8_000;

// 域名白名单：附件下载/上传走飞书官方域名（独立包必须自行声明）
basekit.addDomainList(['feishu.cn', 'feishucdn.com', 'open.feishu.cn']);

const qrOption = { label: t('optQr'), value: 'qr' };
const formOptions = QR_MODE_ENABLED
  ? [{ label: t('optText'), value: 'text' }, qrOption]
  : [{ label: t('optText'), value: 'text' }];

basekit.addField({
  // 三语文案（表单 label 与 option label）
  i18n: { messages },
  // 平台授权：feishu_user OAuth2（用户安装字段时授权，框架托管 token 不进沙箱代码）
  authorizations: [
    {
      id: 'feishu_user_auth',
      platform: 'feishu_user',
      type: AuthorizationType.OAuth2,
      required: true,
      label: t('authLabel'),
      // CLI 硬校验：OAuth2 必须恰好含一个 key=redirect_url 的元素（不校验 value）。
      // feishu_user 为平台内置凭证，授权页/回调由飞书托管，此值仅占位
      authorizationInputData: [{ key: 'redirect_url', value: 'https://open.feishu.cn', isEncrypt: false }],
      icon: { light: '', dark: '' },
    },
  ],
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
      // 生产 context 无法拿到 app_token，上传 parent_node 由用户粘贴表格链接提取
      key: 'baseLink',
      label: t('baseLink'),
      component: FieldComponent.Input,
      props: { placeholder: t('baseLinkPlaceholder') },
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
    data: { name: string; content: string; contentType: string; width?: number; height?: number }[];
  }> => {
    // 官方 debugLog 口径：带 logID 的结构化日志；禁记 token/URL 查询参数/水印内容/缺字 codePoint
    const debugLog = (arg: unknown) => console.log(JSON.stringify({ arg, logID: context.logID }));
    const invalid = () => ({ code: FieldCode.InvalidArgument, data: [] });

    try {
      debugLog({ step: 'start', v: 'v1' });

      // 1. 附件归一化；空附件 -> 空数组（对齐生成包空值行为）
      const attachments = normalizeAttachments(formItemParams.attachmentField);
      if (!attachments) return { code: FieldCode.Success, data: [] };

      // 2. 参数归一化 + 枚举白名单复核（非法值 -> InvalidArgument）
      const wmType = normalizeSelectValue(formItemParams.watermarkType) || 'text';
      if (!(WM_TYPES as readonly string[]).includes(wmType)) return invalid();
      const position = (normalizeSelectValue(formItemParams.position) || 'br') as Position;
      if (!(POSITIONS as readonly string[]).includes(position)) return invalid();
      const fontSizeKey = (normalizeSelectValue(formItemParams.fontSize) || 'm') as FontSizeKey;
      if (!(FONT_SIZES as readonly string[]).includes(fontSizeKey)) return invalid();
      const color = (normalizeSelectValue(formItemParams.color) || 'white') as WmColor;
      if (!(COLORS as readonly string[]).includes(color)) return invalid();
      const opacityRaw = normalizeSelectValue(formItemParams.opacity) || '70';
      if (!(OPACITIES as readonly string[]).includes(opacityRaw)) return invalid();
      const opacity = Number(opacityRaw);

      // 3. 按当前模式校验依赖字段（只校验相关字段）
      let wmOpts: Parameters<typeof applyWatermark>[1];
      if (wmType === 'text') {
        if (formItemParams.textField === undefined || formItemParams.textField === null) {
          return invalid(); // 未配置文字字段（配置错误）
        }
        const src = normalizeSourceValue(formItemParams.textField);
        if (!src.ok || !src.normalized.trim()) {
          debugLog({ step: 'empty_text' });
          return { code: FieldCode.Success, data: [] }; // 行级空值 -> 空数组
        }
        wmOpts = { type: 'text', text: src.normalized, position, fontSize: fontSizeKey, color, opacity };
      } else {
        const recordURL = typeof context.recordURL === 'string' ? context.recordURL : '';
        if (!recordURL) {
          debugLog({ step: 'empty_record_url' });
          return { code: FieldCode.Success, data: [] }; // recordURL 空（调试模式）-> 空数组
        }
        wmOpts = { type: 'qr', url: recordURL, position };
      }

      // 4. 凭据与 app_token（2026-10-13 架构）：生产走授权注入，parent_node 从 baseLink 提取；
      //    本地调试（disableCredential）回退 config.local.json 手动头，云端 require 失败自动走生产逻辑
      const baseLinkNorm = normalizeSourceValue(formItemParams.baseLink);
      let parentNode = baseLinkNorm.ok ? extractAppToken(baseLinkNorm.normalized) : null;
      let auth: Auth = { authHeader: {}, authorizationId: 'feishu_user_auth' };
      if (context.disableCredential) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const localCfg = require('../../../config.local.json');
          const localToken = localCfg.userAccessToken || localCfg.tenantAccessToken;
          if (localToken) {
            auth = { authHeader: { Authorization: `Bearer ${localToken}` }, authorizationId: undefined };
            debugLog({ step: 'dev_credential_fallback' });
          }
          if (localCfg.baseAppToken) parentNode = localCfg.baseAppToken;
        } catch {
          /* 云端无此文件，忽略 */
        }
      }
      if (!parentNode) {
        // app_token 提取不到属用户可修复的表单问题 -> InvalidArgument（1254406），非通用 Error
        debugLog({ step: 'no_parent_node', hasBaseLink: baseLinkNorm.ok });
        return { code: FieldCode.InvalidArgument, data: [] };
      }

      // 5. 逐附件串行处理（单元格全附件；>10 只处理前 10）
      const deadline = makeDeadline(TOTAL_DEADLINE_MS, RESERVE_MS);
      const list = attachments.slice(0, MAX_ATTACHMENTS) as AttachmentLike[];
      if (attachments.length > MAX_ATTACHMENTS) {
        debugLog({ step: 'attachments_capped', total: attachments.length });
      }
      const uploaded: { fileToken: string; name: string; width: number; height: number }[] = [];
      let skipped = 0;

      for (let i = 0; i < list.length; i++) {
        const att = list[i];
        // 双截止：剩余不足收尾预算 -> 停止开新附件
        if (deadline.processingRemaining() <= 0) {
          debugLog({ step: 'deadline_stop', index: i });
          break;
        }
        // a. 下载（网络阶段预算夹 processingDeadline；系统失败 -> 整体 Error）
        const dl = await downloadAttachment(att, context.fetch.bind(context), auth, Math.min(30_000, deadline.processingRemaining()));
        if (!dl.ok) {
          if (dl.kind === 'oversize') {
            skipped++;
            debugLog({ step: 'skip_oversize_download', index: i });
            continue;
          }
          debugLog({ step: 'download_failed', status: dl.status, stage: dl.stage, index: i });
          return { code: FieldCode.Error, data: [] };
        }
        // b. 解码（CPU 准入：剩余 > T_decode 才进入；可预期失败 -> 跳过）
        if (!admitCpu(deadline.processingRemaining(), CPU_THRESHOLDS.decode)) {
          debugLog({ step: 'cpu_admit_stop', phase: 'decode', index: i });
          break;
        }
        let img;
        try {
          img = decodeImage(dl.buffer);
        } catch (e) {
          if (e instanceof DecodeError) {
            skipped++;
            debugLog({ step: 'skip_' + e.kind, index: i });
            continue;
          }
          throw e;
        }
        // c. 水印合成（CPU 准入）
        if (!admitCpu(deadline.processingRemaining(), CPU_THRESHOLDS.render)) {
          debugLog({ step: 'cpu_admit_stop', phase: 'render', index: i });
          break;
        }
        const wm = await applyWatermark(img, wmOpts);
        if (!wm.ok) {
          skipped++;
          debugLog({ step: 'skip_' + wm.reason, index: i });
          continue;
        }
        if (wm.missingGlyphs) debugLog({ step: 'missing_glyphs', count: wm.missingGlyphs });
        if (wm.truncated) debugLog({ step: 'text_truncated' });
        // d. 输出编码（CPU 准入；>10MB 跳过）
        if (!admitCpu(deadline.processingRemaining(), CPU_THRESHOLDS.encode)) {
          debugLog({ step: 'cpu_admit_stop', phase: 'encode', index: i });
          break;
        }
        const enc = encodeOutput(img);
        if (!enc) {
          skipped++;
          debugLog({ step: 'skip_outputOversize', index: i });
          continue;
        }
        // e. 上传（网络预算夹 processingDeadline；Buffer 即传即释放——enc 不再被引用）
        const fileName = outputFileName(att.name, enc.ext, i);
        const up = await uploadOne(
          context.fetch.bind(context),
          auth,
          parentNode,
          fileName,
          enc.buffer,
          enc.mime,
          Math.min(30_000, deadline.processingRemaining()),
        );
        if (!up.ok) {
          debugLog({ step: 'upload_failed', status: up.status, index: i });
          return { code: FieldCode.Error, data: [] };
        }
        uploaded.push({ fileToken: up.fileToken, name: fileName, width: img.width, height: img.height });
      }

      // 全部附件被跳过（可预期类）-> 空数组（语义 = 没有可处理的图）
      if (uploaded.length === 0) {
        debugLog({ step: 'all_skipped', skipped });
        return { code: FieldCode.Success, data: [] };
      }

      // 6. 批量换 URL（独占收尾 8s：预算夹 totalDeadline；失败 -> 整体 Error + 孤儿 token 数量可观测）
      const urlRes = await batchGetTmpUrls(
        context.fetch.bind(context),
        auth,
        uploaded.map((u) => u.fileToken),
        Math.min(5_000, deadline.totalRemaining()),
      );
      if (!urlRes.ok) {
        debugLog({ step: 'batch_url_failed', status: urlRes.status, orphanCount: uploaded.length });
        return { code: FieldCode.Error, data: [] };
      }

      debugLog({ step: 'done', count: uploaded.length, skipped });
      return {
        code: FieldCode.Success,
        data: uploaded.map((u) => ({
          name: u.name,
          content: urlRes.urls.get(u.fileToken)!,
          contentType: 'attachment/url',
          width: u.width,
          height: u.height,
        })),
      };
    } catch (e) {
      debugLog({ step: 'exception', error: String(e).slice(0, 200) });
      return { code: FieldCode.Error, data: [] };
    }
  },
});

export default basekit;
