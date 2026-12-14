import crypto from 'node:crypto';

/**
 * M0-01② 短期加密存储模块（AES-256-GCM，带 TTL 与销毁接口）
 * 生产环境接外部托管 KV（Upstash Redis REST / Neon 密文表），Workflows 中仅传 jobId，绝不传明文凭据。
 */
export interface EncryptedEnvelope {
  v: 1;
  iv: string;
  tag: string;
  ct: string;
  expiresAt: number;
}

function deriveKey(secretHex: string): Buffer {
  const buf = Buffer.from(secretHex, 'hex');
  if (buf.length === 32) return buf;
  return crypto.createHash('sha256').update(secretHex, 'utf-8').digest();
}

export function encryptSecret(plaintext: string, keyHex: string, ttlMs = 3600_000): EncryptedEnvelope {
  const key = deriveKey(keyHex);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cipher.update(plaintext, 'utf-8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ct: ct.toString('base64'),
    expiresAt: Date.now() + ttlMs,
  };
}

export function decryptSecret(env: EncryptedEnvelope, keyHex: string): string {
  if (Date.now() > env.expiresAt) {
    throw new Error('SECRET_EXPIRED');
  }
  const key = deriveKey(keyHex);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(env.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(env.tag, 'base64'));
  const pt = Buffer.concat([decipher.update(Buffer.from(env.ct, 'base64')), decipher.final()]);
  return pt.toString('utf-8');
}
