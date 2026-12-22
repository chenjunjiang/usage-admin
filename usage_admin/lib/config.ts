// env 配置读取：按线日写入上限（design D1，第三轮 P2-5/第四轮 P3-4）
// 键形：INGEST_DAILY_LIMIT_PROD_QR / INGEST_DAILY_LIMIT_TEST_QR …；缺省回退初始值（prod 10000 / test 500）

export function ingestDailyLimit(env: 'prod' | 'test', line: string): number {
  const key = `INGEST_DAILY_LIMIT_${env.toUpperCase()}_${line.toUpperCase()}`;
  const raw = process.env[key];
  const parsed = raw !== undefined ? Number.parseInt(raw, 10) : Number.NaN;
  if (Number.isInteger(parsed) && parsed > 0) return parsed;
  return env === 'prod' ? 10000 : 500;
}
