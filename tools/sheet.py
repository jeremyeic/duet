#!/usr/bin/env python3
"""Render a contact sheet of poses with the pose lab, headless.
Each pose gets 4 views: its own view, front, side (from his/her left... yaw 90) and back.
Usage: <venv>/bin/python tools/sheet.py FILE [OUT.png] [--only id,id] [--mirror] [--big] [--sculpt] [--one]
FILE is a module in src/poses (e.g. seed) or 'all'.  Prints contact errors (cm) as JSON."""
import sys, os, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
file = args[0] if args else 'all'
out = args[1] if len(args) > 1 else os.path.join(ROOT, 'shots', f'sheet-{file}.png')
only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
if only and only in args: args.remove(only)
os.makedirs(os.path.dirname(out), exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/tools/lab.html?file={file}' + (f'&only={only}' if only else '') + ('&mirror=1' if '--mirror' in sys.argv else '') + ('&big=1' if '--big' in sys.argv else '') + ('&avatar=sculpt' if '--sculpt' in sys.argv else '') + ('&one=1' if '--one' in sys.argv else '') + ('&style=dressed' if '--dressed' in sys.argv else '')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1180, 'height': 900})
    errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'log') else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.wait_for_function('window.LAB_DONE', timeout=120000)
    pg.screenshot(path=out, full_page=True)
    print(json.dumps(pg.evaluate('window.LAB_DONE')))
    for e in errs: print('ERR', e)
    b.close()
print(out)
