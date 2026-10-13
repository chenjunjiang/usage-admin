// 飞书多维表格字段捷径：附件图片识别二维码/条形码内容回写文本字段
// 链路：附件字段 -> 下载图片字节（download.ts 防线）-> decode.ts 解码识别 -> 文本返回
//
// 凭据架构（2026-10-13 云端 1254500 同源修复，与生成包同构）：
//  生产 context 无 token（官方字段表证实），鉴权下载路径走 addField 声明的
//  authorizations（feishu_user OAuth2）+ context.fetch 第三参授权注入；
//  本地调试（disableCredential）回退 config.local.json 手动头
// 返回语义（SPEC v1.4 锁定）：
//   可预期业务失败 = Success + ⚠️ 提示文本（无码/非图片/超限/损坏）
//   系统级失败 = FieldCode.Error（鉴权路径任意非 200 含 404、网络错误、解码器意外崩溃）
//   空附件 = Success data:null（对齐 SDK Text 的 string|null 契约）
import {
  basekit,
  FieldType,
  field,
  FieldComponent,
  FieldCode,
  AuthorizationType,
} from '@lark-opdev/block-basekit-server-api';
import { messages } from './i18n-messages';
import { normalizeSelectValue, normalizeAttachments } from './validation';
import { downloadAttachment, AttachmentLike, Auth } from './download';
import { decodeImage, recognize, DecodeError, ScanMode } from './decode';

const { t } = field;

// 域名白名单：附件下载走飞书官方域名（独立包必须自行声明，不继承生成包）
basekit.addDomainList(['feishu.cn', 'feishucdn.com', 'open.feishu.cn']);

/** ⚠️ 状态文案：FieldContext 无 locale 通道，固定取 zh-CN（key 已在 i18n-messages 预留） */
const WARN = messages['zh-CN'];

basekit.addField({
  // 三语文案（表单 label 与 option label，i18n-messages.ts）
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
  // 锁定：Text；data 为 string | null
  resultType: { type: FieldType.Text },
  // 配置表单
  formItems: [
    {
      key: 'attachmentField',
      label: t('source'),
      component: FieldComponent.FieldSelect,
      props: { supportType: [FieldType.Attachment] },
      validator: { required: true },
    },
    {
      key: 'codeType',
      label: t('codeType'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: t('optAuto'), value: 'auto' },
          { label: t('optQr'), value: 'qr' },
          { label: t('optBarcode'), value: 'barcode' },
        ],
        defaultValue: 'auto',
      },
      validator: { required: false },
    },
  ],
  execute: async (
    formItemParams: Record<string, unknown>,
    context: Record<string, any>,
  ): Promise<{ code: number; data: string | null }> => {
    // 官方 debugLog 口径：带 logID 的结构化日志；禁记 token/URL 查询参数/码内容
    const debugLog = (arg: unknown) => console.log(JSON.stringify({ arg, logID: context.logID }));

    try {
      debugLog({ step: 'start', v: 'v1' });

      // 1. 附件归一化；空附件 -> data:null（空值，不是提示文本）
      const attachments = normalizeAttachments(formItemParams.attachmentField);
      if (!attachments) return { code: FieldCode.Success, data: null };

      // 2. 多附件行为确定：只认第 0 个
      const att = attachments[0] as AttachmentLike;

      // 3. 表单参数归一化（SingleSelect 两形态）
      const modeRaw = normalizeSelectValue(formItemParams.codeType) || 'auto';
      const mode: ScanMode = modeRaw === 'qr' || modeRaw === 'barcode' ? modeRaw : 'auto';

      // 4. 下载凭据：生产走授权注入（fetch 第三参）；本地调试（disableCredential）回退
      //    config.local.json 手动头，该文件仅在本机，云端 require 失败自动走生产逻辑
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
        } catch {
          /* 云端无此文件，忽略 */
        }
      }
      const dl = await downloadAttachment(att, context.fetch.bind(context), auth);
      if (!dl.ok) {
        if (dl.kind === 'oversize') {
          debugLog({ step: 'oversize_download', name: att.name, size: att.size });
          return { code: FieldCode.Success, data: WARN.warnOversize };
        }
        // 系统级下载失败（401/403/404/429/5xx/网络）-> Error
        debugLog({ step: 'download_failed', status: dl.status, stage: dl.stage });
        return { code: FieldCode.Error, data: null };
      }

      // 5. 解码 + 识别（可预期失败 -> ⚠️ 提示文本）
      let text: string | null;
      try {
        const img = decodeImage(dl.buffer);
        text = recognize(img, mode);
      } catch (e) {
        if (e instanceof DecodeError) {
          debugLog({ step: 'decode_' + e.kind, via: dl.via });
          const warn =
            e.kind === 'notImage' ? WARN.warnNotImage : e.kind === 'oversize' ? WARN.warnOversize : WARN.warnCorrupt;
          return { code: FieldCode.Success, data: warn };
        }
        throw e; // 解码器意外崩溃 -> 外层 FieldCode.Error
      }
      if (!text) {
        debugLog({ step: 'no_code', mode });
        return { code: FieldCode.Success, data: WARN.warnNoCode };
      }

      debugLog({ step: 'recognized', mode, via: dl.via, len: text.length });
      return { code: FieldCode.Success, data: text };
    } catch (e) {
      debugLog({ step: 'exception', error: String(e).slice(0, 200) });
      return { code: FieldCode.Error, data: null };
    }
  },
});

export default basekit;
