// 封闭 schema 校验与归一化（design D2/D4，spec usage-telemetry R1/R2）：
// 顶层白名单封闭（未知键/客户端越权字段/保留字段 → 整事件 4xx）；
// params 键+档位值双重白名单（越界键值剥离后入库）；
// err_kind 受控枚举（非法值剥离为 other；ok=true 携带即剥弃）；
// subject_kind/env/ts 由 ingest 派生，客户端不可提交；空串 subject_hash 等同缺失
import { SCHEMA, validateParamValue, type LineSpec } from './schema-constants';

/** 入库事件（ts 在 SQL 层以 now() 落，不经过本结构） */
export interface StoredEvent {
  event_id: string;
  env: 'prod' | 'test';
  product_line: string;
  action: string;
  ok: boolean;
  err_kind: string | null;
  params: Record<string, string>;
  subject_kind: string | null;
  subject_hash: string | null;
}

export type Channel = {
  kind: 'token' | 'origin';
  line: string;
  env: 'prod' | 'test';
};

export type IngestResult =
  | { ok: true; event: StoredEvent }
  /** code 为固定短码（不含请求内容回显） */
  | { ok: false; status: 400; code: string };

export function validateEvent(raw: unknown, channel: Channel): IngestResult {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return reject(400, 'invalid_payload');
  }
  const input = raw as Record<string, unknown>;

  const spec: LineSpec | undefined = SCHEMA.lines[channel.line];
  if (!spec) return reject(400, 'line_mismatch'); // 防御：通道线必须存在

  // 1) 顶层封闭：一切白名单外字段（含 ts/env/subject_kind/v/reserved/data/src/text）→ 整事件 4xx
  for (const key of Object.keys(input)) {
    if (!SCHEMA.topLevelAllowed.includes(key)) return reject(400, 'forbidden_or_unknown_field');
  }

  // 2) event_id：16 位小写 hex（三类生成端统一格式，摄取端校验）
  const eventId = input.event_id;
  if (typeof eventId !== 'string' || !SCHEMA.hex16.test(eventId)) {
    return reject(400, 'invalid_event_id');
  }

  // 3) product_line 必须与通道线一致（令牌即线身份 / Origin 通道固定 print_dock）
  if (input.product_line !== channel.line) return reject(400, 'line_mismatch');

  // 4) action 按线枚举
  const action = input.action;
  if (typeof action !== 'string' || !spec.actions.includes(action)) {
    return reject(400, 'invalid_action');
  }

  // 5) ok 必须布尔
  const ok = input.ok;
  if (typeof ok !== 'boolean') return reject(400, 'invalid_ok');

  // 6) err_kind：ok=false 才接受；非法值剥离为 other；ok=true 携带即剥弃（deadline 补发走独立 DO UPDATE 修正路径）
  let errKind: string | null = null;
  if (ok === false) {
    const v = input.err_kind;
    if (v !== undefined && v !== null) {
      errKind = typeof v === 'string' && SCHEMA.errKindEnum.includes(v) ? v : 'other';
    }
  }

  // 7) params：键+档位值双重白名单，越界键值剥离；非对象结构整事件 4xx；无 params 线内容一律剥离
  let params: Record<string, string> = {};
  const rawParams = input.params;
  if (rawParams !== undefined && rawParams !== null) {
    if (spec.params === null) {
      params = {}; // print_dock / scan / split_merge：无 params，整体剥离
    } else if (typeof rawParams !== 'object' || Array.isArray(rawParams)) {
      return reject(400, 'invalid_params');
    } else {
      for (const [k, v] of Object.entries(rawParams as Record<string, unknown>)) {
        // Object.hasOwn：k 来自客户端，in/index 访问可沿原型链命中 toString/constructor（评审 P1-5）
        const rule = Object.hasOwn(spec.params, k) ? spec.params[k] : undefined;
        if (rule && validateParamValue(rule, v)) params[k] = v as string;
      }
    }
  }

  // 8) subject_hash：空串=缺失（入库为空）；浏览器通道出现即拒（含空串与 null——评审 P1-3）；scan 线非空即拒（匿名上报）；
  //    非字符串有值提交在令牌通道同样 4xx（伪造通道只可能命中这里）
  if (channel.kind === 'origin' && Object.hasOwn(input, 'subject_hash')) {
    return reject(400, 'subject_forbidden'); // 出现即拒：任何形态（值/空串/null）都算出现
  }
  const rawSubject = input.subject_hash;
  let subjectHash: string | null = null;
  if (rawSubject !== undefined && rawSubject !== null && rawSubject !== '') {
    if (typeof rawSubject !== 'string' || !SCHEMA.hex16.test(rawSubject)) {
      return reject(400, 'invalid_subject_hash');
    }
    if (channel.line === 'scan') return reject(400, 'subject_forbidden');
    subjectHash = rawSubject;
  }

  // 9) subject_kind 由 ingest 派生：非空 subject_hash 且线在 tenantKeyLines → tenant_key；其余为空
  const subjectKind =
    subjectHash !== null && SCHEMA.tenantKeyLines.includes(channel.line) ? 'tenant_key' : null;

  return {
    ok: true,
    event: {
      event_id: eventId,
      env: channel.env,
      product_line: channel.line,
      action,
      ok,
      err_kind: errKind,
      params,
      subject_kind: subjectKind,
      subject_hash: subjectHash,
    },
  };
}

function reject(status: 400, code: string): IngestResult {
  return { ok: false, status, code };
}
