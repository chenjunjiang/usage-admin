// Neon HTTP 驱动连接管理（design D1：@neondatabase/serverless，每次查询走 HTTP，无 TCP 连接池）
// 连接串仅从 env 读取；错误信息只含变量名，绝不含连接串内容
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export type Sql = NeonQueryFunction<false, false>;

const cache = new Map<string, Sql>();

function fromEnv(key: string): Sql {
  const cached = cache.get(key);
  if (cached) return cached;
  const url = process.env[key];
  if (!url) throw new Error(`missing_env:${key}`);
  const sql = neon(url);
  cache.set(key, sql);
  return sql;
}

/** 生产库连接（usage_admin 独立库，专用角色 usage_admin_app） */
export function getProdSql(): Sql {
  return fromEnv('DATABASE_URL');
}

/** 测试库连接（usage_admin_test，专用角色 usage_admin_test_app；集成测试与测试令牌事件用） */
export function getTestSql(): Sql {
  return fromEnv('DATABASE_URL_TEST');
}
