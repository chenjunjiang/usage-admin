"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// 飞书多维表格字段捷径：附件图片批量压缩（缩尺寸/转格式/压质量）写回附件字段
//
// 架构（v5 render-url，与水印/二维码包同构，官方 faas.md「返回附件字段」标准姿势）：
//  - 沙箱不下载/不解码/不上传：execute 归一化参数后，逐附件拼压缩服务 URL 直接返回
//  - 渲染服务 compress-render-api（cmp.snapdiff.app）拉源图（附件自带 tmp_url 签名直链，匿名可 GET）
//    -> 判定矩阵（压缩 or 原样回源）-> 飞书平台服务端拉取后转存为持久附件
//  - 无凭据、无授权、无需粘贴表格链接；源附件列永不动（输出在捷径列，天然非破坏性）
// 返回语义：
//   空附件 = Success data: []；表单错误 = InvalidArgument；缺 tmp_url 的附件 = 该条目跳过
const block_basekit_server_api_1 = require("@lark-opdev/block-basekit-server-api");
const i18n_messages_1 = require("./i18n-messages");
const validation_1 = require("./validation");
const render_url_1 = require("./render-url");
const { t } = block_basekit_server_api_1.field;
/** 枚举白名单（execute 内复核，非法值 -> InvalidArgument，与服务端逐条对齐） */
const MAX_EDGES = ['keep', '1920', '1080', 'custom'];
const QUALITIES = ['85', '75', '60'];
const FMTS = ['keep', 'jpg'];
/** 自定义最长边区间（与服务端 EDGE_MIN/EDGE_MAX 对齐） */
const EDGE_MIN = 100;
const EDGE_MAX = 8000;
/** 单附件处理数上限（超出跳过 + 日志），对齐水印包 */
const MAX_ATTACHMENTS = 10;
block_basekit_server_api_1.basekit.addField({
    // 三语文案（表单 label 与 option label）
    i18n: { messages: i18n_messages_1.messages },
    // v5：不声明 authorizations（源图走 tmp_url 签名直链，无需用户授权）
    // 返回附件字段（单元格直接缩略图预览）
    resultType: { type: block_basekit_server_api_1.FieldType.Attachment },
    formItems: [
        {
            key: 'attachmentField',
            label: t('source'),
            component: block_basekit_server_api_1.FieldComponent.FieldSelect,
            props: { supportType: [block_basekit_server_api_1.FieldType.Attachment] },
            validator: { required: true },
        },
        {
            key: 'maxEdge',
            label: t('maxEdge'),
            component: block_basekit_server_api_1.FieldComponent.SingleSelect,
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
            component: block_basekit_server_api_1.FieldComponent.Input,
            props: { placeholder: t('edgeCustomPlaceholder') },
            validator: { required: false }, // custom 模式必填（execute 内校验，先例=水印 textField）
        },
        {
            key: 'quality',
            label: t('quality'),
            component: block_basekit_server_api_1.FieldComponent.SingleSelect,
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
            component: block_basekit_server_api_1.FieldComponent.SingleSelect,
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
    execute: async (formItemParams, context) => {
        // 官方 debugLog 口径：带 logID 的结构化日志；禁记 tmp_url/文件名内容
        const debugLog = (arg) => console.log(JSON.stringify({ arg, logID: context.logID }));
        const invalid = () => ({ code: block_basekit_server_api_1.FieldCode.InvalidArgument, data: [] });
        try {
            debugLog({ step: 'start', v: 'v1-render-url' });
            // 1. 附件归一化；空附件 -> 空数组（对齐系列包空值行为）
            const attachments = (0, validation_1.normalizeAttachments)(formItemParams.attachmentField);
            if (!attachments)
                return { code: block_basekit_server_api_1.FieldCode.Success, data: [] };
            // 2. 参数归一化 + 枚举白名单复核（非法值 -> InvalidArgument）
            const maxEdge = (0, validation_1.normalizeSelectValue)(formItemParams.maxEdge) || '1920';
            if (!MAX_EDGES.includes(maxEdge))
                return invalid();
            // custom 模式：maxEdgeCustom 必填且为 100-8000 整数（配置错误 -> InvalidArgument）
            let edgeParam;
            if (maxEdge === 'custom') {
                const customRaw = (0, validation_1.normalizeSourceValue)(formItemParams.maxEdgeCustom);
                const v = customRaw.ok ? customRaw.normalized.trim() : '';
                if (!/^\d+$/.test(v))
                    return invalid();
                const n = Number(v);
                if (n < EDGE_MIN || n > EDGE_MAX)
                    return invalid();
                edgeParam = String(n);
            }
            else {
                edgeParam = maxEdge;
            }
            const quality = (0, validation_1.normalizeSelectValue)(formItemParams.quality) || '75';
            if (!QUALITIES.includes(quality))
                return invalid();
            const fmt = (0, validation_1.normalizeSelectValue)(formItemParams.outputFormat) || 'keep';
            if (!FMTS.includes(fmt))
                return invalid();
            // 3. 逐附件拼压缩 URL（>10 只处理前 10，对齐系列包）；缺 tmp_url 的附件跳过
            const list = attachments.slice(0, MAX_ATTACHMENTS);
            if (attachments.length > MAX_ATTACHMENTS) {
                debugLog({ step: 'attachments_capped', total: attachments.length });
            }
            const data = [];
            let skipped = 0;
            for (let i = 0; i < list.length; i++) {
                const att = list[i];
                if (typeof att.tmp_url !== 'string' || !att.tmp_url) {
                    skipped++;
                    debugLog({ step: 'skip_no_tmp_url', index: i });
                    continue;
                }
                // 非图片附件在捷径侧跳过（AC7 决策门：平台转换是「一格全有或全无」语义，
                // 任何条目 422 都会拖垮整格——非图片必须在进管线前滤掉；按 mimeType + 扩展名双判）
                const isImage = (typeof att.mimeType === 'string' && att.mimeType.startsWith('image/')) ||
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
                    name: (0, validation_1.outputFileName)(att.name, ext, i),
                    content: (0, render_url_1.buildCompressUrl)({ src: att.tmp_url, edge: edgeParam, q: quality, fmt }),
                    contentType: 'attachment/url',
                });
            }
            if (data.length === 0) {
                debugLog({ step: 'all_skipped', skipped });
                return { code: block_basekit_server_api_1.FieldCode.Success, data: [] };
            }
            debugLog({ step: 'done', count: data.length, skipped });
            return { code: block_basekit_server_api_1.FieldCode.Success, data };
        }
        catch (e) {
            debugLog({ step: 'exception', error: String(e).slice(0, 200) });
            return { code: block_basekit_server_api_1.FieldCode.Error, data: [] };
        }
    },
});
exports.default = block_basekit_server_api_1.basekit;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSx5Q0FBeUM7QUFDekMsRUFBRTtBQUNGLHVEQUF1RDtBQUN2RCxvREFBb0Q7QUFDcEQsOEVBQThFO0FBQzlFLDZDQUE2QztBQUM3Qyw2Q0FBNkM7QUFDN0MsUUFBUTtBQUNSLHdFQUF3RTtBQUN4RSxtRkFNOEM7QUFDOUMsbURBQTJDO0FBQzNDLDZDQUtzQjtBQUN0Qiw2Q0FBZ0Q7QUFHaEQsTUFBTSxFQUFFLENBQUMsRUFBRSxHQUFHLGdDQUFLLENBQUM7QUFFcEIseURBQXlEO0FBQ3pELE1BQU0sU0FBUyxHQUFHLENBQUMsTUFBTSxFQUFFLE1BQU0sRUFBRSxNQUFNLEVBQUUsUUFBUSxDQUFVLENBQUM7QUFDOUQsTUFBTSxTQUFTLEdBQUcsQ0FBQyxJQUFJLEVBQUUsSUFBSSxFQUFFLElBQUksQ0FBVSxDQUFDO0FBQzlDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxFQUFFLEtBQUssQ0FBVSxDQUFDO0FBQ3RDLDBDQUEwQztBQUMxQyxNQUFNLFFBQVEsR0FBRyxHQUFHLENBQUM7QUFDckIsTUFBTSxRQUFRLEdBQUcsSUFBSSxDQUFDO0FBRXRCLGdDQUFnQztBQUNoQyxNQUFNLGVBQWUsR0FBRyxFQUFFLENBQUM7QUFFM0Isa0NBQU8sQ0FBQyxRQUFRLENBQUM7SUFDZixnQ0FBZ0M7SUFDaEMsSUFBSSxFQUFFLEVBQUUsUUFBUSxFQUFSLHdCQUFRLEVBQUU7SUFDbEIsaURBQWlEO0lBQ2pELHFCQUFxQjtJQUNyQixVQUFVLEVBQUUsRUFBRSxJQUFJLEVBQUUsb0NBQVMsQ0FBQyxVQUFVLEVBQUU7SUFDMUMsU0FBUyxFQUFFO1FBQ1Q7WUFDRSxHQUFHLEVBQUUsaUJBQWlCO1lBQ3RCLEtBQUssRUFBRSxDQUFDLENBQUMsUUFBUSxDQUFDO1lBQ2xCLFNBQVMsRUFBRSx5Q0FBYyxDQUFDLFdBQVc7WUFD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