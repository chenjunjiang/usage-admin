#!/usr/bin/env python3
"""墨格原型本机预览服务。

只读静态目录，只监听 127.0.0.1；所有响应带 Cache-Control: no-store，
改完 CSS / JS 后刷新页面即生效（浏览器默认的启发式缓存会让旧样式残留）。
由 tools/preview.sh 调用，用法：python3 -I serve.py <端口> <静态根目录>
"""
import functools
import http.server
import sys

PORT, ROOT = int(sys.argv[1]), sys.argv[2]


class NoStoreHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        # 预览服务不需要访问日志
        pass


if __name__ == "__main__":
    handler = functools.partial(NoStoreHandler, directory=ROOT)
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        httpd.serve_forever()
