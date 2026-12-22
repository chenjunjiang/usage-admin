// 会话门：加载时以一次轻量 stats 探测鉴权态（401/403 → 登录视图；未认证绝不渲染任何聚合数值）
import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchStats } from './api';
import { Login } from './Login';
import { Dashboard } from './Dashboard';

export function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [probeErr, setProbeErr] = useState<string | null>(null);

  const probe = useCallback(() => {
    setAuthed(null);
    setProbeErr(null);
    fetchStats(1, 'day', 'qr')
      .then(() => setAuthed(true))
      .catch((e) => {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) setAuthed(false);
        else setProbeErr(e instanceof ApiError ? `服务暂不可用（HTTP ${e.status}）` : '网络异常，请稍后再试。');
      });
  }, []);

  useEffect(() => {
    probe();
  }, [probe]);

  if (authed === null) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <h1>用量管理台</h1>
          <div className="sub">snapdiff 全家用量埋点 · admin.snapdiff.app</div>
          {probeErr ? (
            <>
              <div className="login-err" role="alert" style={{ display: 'flex' }}>
                <span className="err-icon">✕</span>
                <span>{probeErr}</span>
              </div>
              <button className="btn" onClick={probe}>重试</button>
            </>
          ) : (
            <div className="login-hint">正在检查会话…</div>
          )}
        </div>
      </div>
    );
  }
  return authed ? <Dashboard onLogout={() => setAuthed(false)} /> : <Login onSuccess={() => setAuthed(true)} />;
}
