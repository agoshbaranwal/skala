#!/usr/bin/env python3
"""Serves the game folder for local play, telling browsers to check for a newer copy
every time. Plain `python3 -m http.server` says nothing about that, so a phone kept
playing an old copy of the game for hours (7 Nov 2026).

  python3 tools/serve.py 5191 [--bind 0.0.0.0]
"""
import http.server, os, sys

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5190
    bind = sys.argv[sys.argv.index("--bind") + 1] if "--bind" in sys.argv else "127.0.0.1"
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    http.server.ThreadingHTTPServer((bind, port), Handler).serve_forever()
