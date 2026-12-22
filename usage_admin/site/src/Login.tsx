// 登录视图（真实 /api/admin/login；错误文案不透露用户名或密码哪个错）
import { useState } from 'react';
import { ApiError, login } from './api';

export function Login({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    const u = user.trim();
    if (!u) return setErr('请输入用户名。');
    if (!pass) return setErr('请输入密码。');
    setBusy(true);
    setErr(null);
    try {
      await login(u, pass);
      onSuccess();
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 401) setErr('用户名或密码不正确。');
        else if (e.status === 423) {
          const min = Math.max(1, Math.ceil((e.retryAfterSec ?? 60) / 60));
          setErr(`失败次数过多，已临时锁定，约 ${min} 分钟后自动解除。`);
        } else if (e.status === 503) setErr('登录服务暂不可用，请稍后再试或联系运维。');
        else if (e.status === 403) setErr('请求来源被拒绝。');
        else setErr('登录失败，请稍后再试。');
      } else {
        setErr('网络异常，请稍后再试。');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1>用量管理台</h1>
        <div className="sub">snapdiff 全家用量埋点 · admin.snapdiff.app</div>
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="f-user">管理员用户名</label>
            <input id="f-user" autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-pass">密码</label>
            <input
              id="f-pass"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </div>
          <button className="btn primary" id="login-btn" type="submit" disabled={busy} style={{ width: '100%', padding: 9 }}>
            {busy ? '登录中…' : '登录'}
          </button>
          {err ? (
            <div className="login-err" role="alert" style={{ display: 'flex' }}>
              <span className="err-icon">✕</span>
              <span>{err}</span>
            </div>
          ) : null}
        </form>
        <div className="login-hint">
          登录会话有效期 7 天；连续失败将触发临时锁定（同账号 5 次/10 分钟）。
        </div>
      </div>
    </div>
  );
}
