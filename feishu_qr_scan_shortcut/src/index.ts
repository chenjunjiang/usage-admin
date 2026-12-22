// 飞书多维表格字段捷径：附件图片识别二维码/条形码内容回写文本字段
// 链路：附件字段 -> 下载图片字节（download.ts 防线）-> decode.ts 解码识别 -> 文本返回
//
// 凭据架构（2026-10-15 v5 无凭据版）：附件运行时形态自带 tmp_url 签名直链
//（官方 faas.md 附件字段字段表），匿名可 GET，无需任何授权（v3 feishu_user
// 授权注入架构废弃：配置面板被迫出现「关联账号」，且个人开发者模式下关联失败）
// 返回语义（SPEC v1.4 锁定）：
//   可预期业务失败 = Success + ⚠️ 提示文本（无码/非图片/超限/损坏/缺直链）
//   系统级失败 = FieldCode.Error（直链非 200、网络错误、解码器意外崩溃）
//   空附件 = Success data:null（对齐 SDK Text 的 string|null 契约）
import {
  basekit,
  FieldType,
  field,
  FieldComponent,
  FieldCode,
} from '@lark-opdev/block-basekit-server-api';
import { messages } from './i18n-messages';
import { normalizeSelectValue, normalizeAttachments } from './validation';
import { downloadAttachment, AttachmentLike } from './download';
import { decodeImage, recognize, DecodeError, ScanMode } from './decode';
import { sendDecodeBeacon } from './usage-beacon';

const { t } = field;

// 域名白名单：附件下载走飞书官方域名（独立包必须自行声明，不继承生成包）；
// 第二层追加 admin.snapdiff.app——匿名执行统计 beacon 的外联域名（提审申报口径，design D8）
basekit.addDomainList(['feishu.cn', 'feishucdn.com', 'open.feishu.cn', 'admin.snapdiff.app']);

/** ⚠️ 状态文案：FieldContext 无 locale 通道，固定取 zh-CN（key 已在 i18n-messages 预留） */
const WARN = messages['zh-CN'];

basekit.addField({
  // 三语文案（表单 label 与 option label，i18n-messages.ts）
  i18n: { messages },
  // v5：不声明 authorizations（tmp_url 签名直链匿名可拉，无需用户授权）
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

    // 内层主流程：result.ok = null（空值不上报）/ true（识别产出）/ false（可预期或系统级失败）
    const run = async (): Promise<{ code: number; data: string | null; ok: boolean | null }> => {
      try {
        debugLog({ step: 'start', v: 'v5-no-auth' });

        // 1. 附件归一化；空附件 -> data:null（空值，不是提示文本；非识别动作，不上报）
        const attachments = normalizeAttachments(formItemParams.attachmentField);
        if (!attachments) return { code: FieldCode.Success, data: null, ok: null };

        // 2. 多附件行为确定：只认第 0 个
        const att = attachments[0] as AttachmentLike;

        // 3. 表单参数归一化（SingleSelect 两形态）
        const modeRaw = normalizeSelectValue(formItemParams.codeType) || 'auto';
        const mode: ScanMode = modeRaw === 'qr' || modeRaw === 'barcode' ? modeRaw : 'auto';

        // 4. 下载：仅走 tmp_url 签名直链（无凭据）
        const dl = await downloadAttachment(att, context.fetch.bind(context));
        if (!dl.ok) {
          if (dl.kind === 'oversize') {
            debugLog({ step: 'oversize_download', name: att.name, size: att.size });
            return { code: FieldCode.Success, data: WARN.warnOversize, ok: false };
          }
          if (dl.kind === 'noTmpUrl') {
            // 附件值缺临时直链（异常态，重传附件可修复）-> ⚠️ 提示
            debugLog({ step: 'no_tmp_url', name: att.name });
            return { code: FieldCode.Success, data: WARN.warnNoDirectLink, ok: false };
          }
          // 系统级下载失败（直链 401/403/404/429/5xx/网络）-> Error
          debugLog({ step: 'download_failed', status: dl.status });
          return { code: FieldCode.Error, data: null, ok: false };
        }

        // 5. 解码 + 识别（可预期失败 -> ⚠️ 提示文本）
        let text: string | null;
        try {
          const img = decodeImage(dl.buffer);
          text = recognize(img, mode);
        } catch (e) {
          if (e instanceof DecodeError) {
            // 临时诊断（2026-10-20 排查平台转码附件 corrupt 根因）：记录字节长度 + 魔数 16 字节
            // + 解析器报错原文。不含码内容/URL，合规；定位后回滚本行
            debugLog({ step: 'decode_' + e.kind, len: dl.buffer.length, magic: dl.buffer.subarray(0, 16).toString('hex'), msg: String(e.message).slice(0, 120) });
            const warn =
              e.kind === 'notImage' ? WARN.warnNotImage : e.kind === 'oversize' ? WARN.warnOversize : WARN.warnCorrupt;
            return { code: FieldCode.Success, data: warn, ok: false };
          }
          throw e; // 解码器意外崩溃 -> 外层 FieldCode.Error
        }
        if (!text) {
          debugLog({ step: 'no_code', mode });
          return { code: FieldCode.Success, data: WARN.warnNoCode, ok: false };
        }

        debugLog({ step: 'recognized', mode, len: text.length });
        return { code: FieldCode.Success, data: text, ok: true };
      } catch (e) {
        debugLog({ step: 'exception', error: String(e).slice(0, 200) });
        return { code: FieldCode.Error, data: null, ok: false };
      }
    };

    const result = await run();
    // 第二层：匿名执行统计 beacon（design D8，tasks 7.2）——短超时/不重试/吞错/不影响返回值
    // （空附件 ok=null 不上报；外联域名 admin.snapdiff.app 已在 addDomainList 声明）
    if (result.ok !== null) {
      await sendDecodeBeacon(context.fetch.bind(context), result.ok);
    }
    return { code: result.code, data: result.data };
  },
});

export default basekit;
