#!/usr/bin/env bash
# 墨格原型预览：起一个只监听本机的静态服务（挂载 moge-suite/，响应一律不缓存），并在默认浏览器里打开。
#
# 用法：
#   docs/sdd/moge-suite/tools/preview.sh                            # 打开飞书侧边栏外壳预览首页
#   docs/sdd/moge-suite/tools/preview.sh design/pages/index.html    # 直接打开插件单页
#   docs/sdd/moge-suite/tools/preview.sh ?theme=dark&width=360      # 带参数打开外壳预览
# 环境变量：
#   MOGE_PREVIEW_PORT       默认 4173
#   MOGE_PREVIEW_NO_OPEN=1  只启动并核验地址，不拉起浏览器
set -euo pipefail

PORT="${MOGE_PREVIEW_PORT:-4173}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "${HERE}/.." && pwd)"
LOG="${TMPDIR:-/tmp}/moge-http.log"
PIDFILE="${TMPDIR:-/tmp}/moge-http.pid"
ARG="${1:-tools/lark-host.html}"
TARGET="${ARG#./}"
if [[ "${TARGET}" == \?* ]]; then TARGET="tools/lark-host.html${TARGET}"; fi
BASE="http://127.0.0.1:${PORT}"

alive() { curl -fsS -o /dev/null --max-time 2 "${BASE}/tools/lark-host.html" 2>/dev/null; }

# 停掉本项目自己的旧预览服务（早期用 http.server，现在用 tools/serve.py）；
# 别的程序占用该端口时不擅自杀，直接报错让人处理（见端口就杀会误伤 vite preview 之类的工具）。
stop_own_server() {
  for pid in $(lsof -tiTCP:"${PORT}" -sTCP:LISTEN 2>/dev/null); do
    args=$(ps -p "${pid}" -o args= 2>/dev/null || true)
    case "${args}" in
      *http.server*moge-suite*|*moge-suite/tools/serve.py*) kill "${pid}" 2>/dev/null || true ;;
      *) echo "端口 ${PORT} 被其他程序占用（PID ${pid}: ${args}），不自动处理；请换端口：MOGE_PREVIEW_PORT=<端口>" >&2; exit 1 ;;
    esac
  done
  for _ in $(seq 1 30); do
    lsof -tiTCP:"${PORT}" -sTCP:LISTEN >/dev/null 2>&1 || break
    sleep 0.1
  done
}

if [[ "${MOGE_PREVIEW_RESTART:-}" == "1" ]] || ! alive; then
  if lsof -tiTCP:"${PORT}" -sTCP:LISTEN >/dev/null 2>&1; then stop_own_server; fi
  # -I：不把当前目录与 PYTHONPATH 当作模块搜索路径；只读静态目录，绑定 127.0.0.1 不对外网开放
  nohup python3 -I "${HERE}/serve.py" "${PORT}" "${ROOT}" >"${LOG}" 2>&1 </dev/null &
  echo $! >"${PIDFILE}"
  for _ in $(seq 1 50); do
    alive && break
    sleep 0.1
  done
fi

if ! alive; then
  echo "本机静态服务未启动成功，日志见 ${LOG}" >&2
  exit 1
fi

PATH_ONLY="${TARGET%%\?*}"
if ! curl -fsS -o /dev/null --max-time 2 "${BASE}/${PATH_ONLY}" 2>/dev/null; then
  echo "页面不存在：${PATH_ONLY}（相对 ${ROOT}）" >&2
  exit 1
fi

echo "${BASE}/${TARGET}"
if [[ "${MOGE_PREVIEW_NO_OPEN:-}" != "1" ]]; then
  open "${BASE}/${TARGET}"
fi
