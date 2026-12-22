-- usage_admin 生产库 schema（design D4 v2.9）
-- 无内容哈希字段、无 v 字段（第三轮 P2-3）；测试库标记表 contract_marker 不在本文件
-- （测试库标记表初始化走 scripts/init-test-db.mjs，严禁写入生产库——第八轮 P2-1）

CREATE TABLE IF NOT EXISTS events (
  id bigserial PRIMARY KEY,
  event_id text NOT NULL UNIQUE,
  ts timestamptz NOT NULL DEFAULT now(),
  env text NOT NULL CHECK (env IN ('prod', 'test')),
  product_line text NOT NULL,
  action text NOT NULL,
  ok boolean NOT NULL,
  err_kind text CHECK (err_kind IS NULL OR err_kind IN ('render', 'upstream_timeout', 'deadline', 'other')),
  params jsonb NOT NULL DEFAULT '{}'::jsonb,
  subject_kind text,
  subject_hash text,
  reserved jsonb
);

CREATE INDEX IF NOT EXISTS idx_events_line_ts ON events (product_line, ts);
CREATE INDEX IF NOT EXISTS idx_events_subject_ts ON events (subject_hash, ts) WHERE env = 'prod';
-- 保留期清理与全线聚合的前导列（评审 P2-4）
CREATE INDEX IF NOT EXISTS idx_events_ts ON events (ts);

CREATE TABLE IF NOT EXISTS counters (
  env text NOT NULL,
  product_line text NOT NULL,
  day date NOT NULL,
  n bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (env, product_line, day)
);

CREATE TABLE IF NOT EXISTS login_failures (
  id bigserial PRIMARY KEY,
  ip_hash text NOT NULL,
  account text NOT NULL,
  ts timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_login_failures_ts ON login_failures (ts);
