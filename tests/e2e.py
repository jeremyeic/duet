#!/usr/bin/env python3
"""End-to-end tests with Playwright at phone size.  Chromium gets a fake camera so the line-up mode and the shutter run.
Run: <venv>/bin/python tests/e2e.py [--webkit] [--shots DIR]"""
import os, sys, threading, http.server, functools, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEBKIT = '--webkit' in sys.argv
SHOTS = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
results = []

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'

def check(name, cond, extra=''):
    results.append((name, bool(cond))); print(('ok   ' if cond else 'FAIL ') + name + (' ' + str(extra) if extra and not cond else ''))

def shot(pg, name):
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, name + ('-webkit' if WEBKIT else '') + '.png'))

with sync_playwright() as p:
    if WEBKIT: b = p.webkit.launch()
    else: b = p.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=False,
                        permissions=[] if WEBKIT else ['camera'])
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto(URL)
    pg.wait_for_selector('.card')
    n = pg.evaluate('DUET.POSES.filter(p => p.him && p.her).length')
    check('all couple poses listed under Together', pg.locator('.card').count() == n, n)
    pg.wait_for_function('document.querySelectorAll(".card img.ready").length >= 4', timeout=30000)
    check('thumbnails render', pg.locator('.card img.ready').count() >= 4)
    blank = pg.evaluate('''() => { const im = document.querySelector('.card img.ready'); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) k++; return k / (d.length / 4); }''')
    check('thumbnail has a figure in it', 0.03 < blank < 0.9, blank)
    shot(pg, '01-home')

    # search + chips
    pg.fill('#q', 'kiss')
    k = pg.locator('.card').count()
    check('search narrows the list', 0 < k < n, k)
    pg.fill('#q', 'zzzzqq'); check('no results message', pg.locator('#empty').is_visible())
    pg.fill('#q', '')
    chip = pg.locator('.chip[data-cat="sitting"]')
    if chip.count():
        chip.click(); names = pg.evaluate('DUET.state.list.every(p => p.cats.includes("sitting"))')
        check('category chip filters', names and pg.locator('.card').count() > 0)
    pg.locator('.chip[data-cat="all"]').click()

    # who filter: solo poses for each of them
    for who in ('him', 'her'):
        seg = pg.locator(f'#seg [data-who="{who}"]')
        if seg.count():
            seg.click()
            ok_solo = pg.evaluate(f'DUET.state.list.length > 0 && DUET.state.list.every(p => p.{who} && !p.{"her" if who == "him" else "him"})')
            check(f'{who} filter shows only his/her solo poses', ok_solo)
            if who == 'her': shot(pg, '01b-solo-her')
    pg.locator('#seg [data-who="us"]').click()

    # save, persists across reload, saved chip
    first = pg.locator('.card').first; fid = first.get_attribute('data-id')
    first.locator('.heart').click()
    check('heart toggles on', 'on' in first.locator('.heart').get_attribute('class'))
    pg.reload(); pg.wait_for_selector('.card')
    check('saved survives reload', 'on' in pg.locator(f'.card[data-id="{fid}"] .heart').get_attribute('class'))
    pg.locator('.chip[data-cat="saved"]').click()
    check('saved chip shows it', pg.locator('.card').count() == 1)
    pg.locator('.chip[data-cat="all"]').click()

    # detail
    pg.locator('.card').nth(1).click()
    pg.wait_for_selector('#detail:not([hidden])')
    name1 = pg.text_content('#d-name')
    check('detail shows name and tips', name1 and pg.locator('#d-tips li').count() >= 2)
    pg.wait_for_timeout(400)
    def canvas_ink(sel):
        return pg.evaluate(f'''() => {{ DUET.drawNow(); const c = document.querySelector('{sel}'); const t = document.createElement('canvas'); t.width = 120; t.height = 160;
            const g = t.getContext('2d'); g.drawImage(c, 0, 0, 120, 160); const d = g.getImageData(0, 0, 120, 160).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) k++; return k / (120 * 160); }}''')
    check('3D viewer draws', canvas_ink('#d-canvas') > 0.03, canvas_ink('#d-canvas'))
    shot(pg, '02-detail')
    box = pg.locator('#viewer').bounding_box()
    before = pg.evaluate('DUET.state.idx')
    pg.mouse.move(box['x'] + box['width'] * 0.7, box['y'] + 200); pg.mouse.down(); pg.mouse.move(box['x'] + box['width'] * 0.3, box['y'] + 210, steps=8); pg.mouse.up()
    check('drag does not change pose', pg.evaluate('DUET.state.idx') == before)
    pg.locator('#angles button[data-a="side"]').click(); pg.wait_for_timeout(500)
    check('angle button marks itself', 'on' in (pg.locator('#angles button[data-a="side"]').get_attribute('class') or ''))
    pg.click('#d-flip'); pg.wait_for_timeout(100); check('flip swaps sides', pg.evaluate('DUET.state.flip') is True)
    pg.click('#d-flip')
    pg.click('#d-next'); check('next pose', pg.text_content('#d-name') != name1)
    pg.click('#d-prev'); check('previous pose', pg.text_content('#d-name') == name1)
    check('hash deep link set', pg.evaluate('location.hash.length > 1'))

    # camera
    if not WEBKIT:
        pg.click('#d-camera'); pg.wait_for_selector('#cam:not([hidden])')
        pg.wait_for_function('document.querySelector("#cam-video").videoWidth > 0', timeout=10000)
        check('camera stream plays', pg.evaluate('document.querySelector("#cam-video").videoWidth') > 0)
        pg.wait_for_timeout(300)
        check('ghost drawn over viewfinder', canvas_ink('#cam-canvas') > 0.02, canvas_ink('#cam-canvas'))
        gx = pg.evaluate('DUET.ghost().x'); pg.mouse.move(195, 420); pg.mouse.down(); pg.mouse.move(255, 420, steps=5); pg.mouse.up()
        check('dragging moves the ghost', pg.evaluate('DUET.ghost().x') > gx + 0.1)
        shot(pg, '03-camera')
        pg.click('#cam-snap'); pg.wait_for_selector('#cam-last:not([hidden])', timeout=5000)
        check('shutter makes a photo', pg.locator('#cam-last').get_attribute('href').startswith('blob:'))
        pg.click('#cam-timer'); pg.click('#cam-grid')
        check('grid shows', pg.locator('#cam-gridlines').is_visible())
        pg.click('#cam-snap'); pg.wait_for_timeout(1200)
        check('timer counts down', pg.locator('#cam-count').is_visible())
        pg.wait_for_function('document.querySelector("#cam-n").textContent === "4"', timeout=9000)
        check('timer takes a burst of 3', pg.text_content('#cam-n') == '4')
        pg.click('#cam-next'); check('next pose in camera', pg.text_content('#cam-name') != name1)
        pg.click('#cam-close'); check('camera closes and stops', pg.evaluate('document.querySelector("#cam").hidden'))
    pg.click('#d-back'); check('detail closes', pg.locator('#detail').is_hidden())

    # settings: heights rescale the mannequins
    pg.click('#btn-settings')
    pg.select_option('.person[data-id="him"] .in', '3')
    pg.fill('.person[data-id="her"] .nm', 'Mia')
    pg.locator('.looks[data-id="her"] .sw-row[data-k="top"] .sw').nth(2).click()
    check('look swatch selects', 'on' in pg.locator('.looks[data-id="her"] .sw-row[data-k="top"] .sw').nth(2).get_attribute('class'))
    pg.click('#s-done')
    sub = pg.text_content('#sub')
    check('settings update names and heights', 'Mia' in sub and '6′3″' in sub, sub)
    pg.wait_for_function('document.querySelectorAll(".card img.ready").length >= 4', timeout=30000)
    check('thumbnails re-render with the new look', pg.locator('.card img.ready').count() >= 4)
    pg.reload(); pg.wait_for_selector('.card')
    check('settings persist', 'Mia' in pg.text_content('#sub') and pg.evaluate('JSON.parse(localStorage["duet.looks"]).her.top') is not None)
    pg.click('#btn-settings'); pg.click('#s-reset'); pg.click('#s-done')
    check('reset to real heights', '6′1″' in pg.text_content('#sub') and '5′8″' in pg.text_content('#sub'))

    # surprise me
    pg.click('#btn-random'); pg.wait_for_selector('#detail:not([hidden])'); check('surprise me opens a pose', len(pg.text_content('#d-name')) > 0)
    errs = [e for e in errors if 'GPU stall' not in e and 'WebGL' not in e]
    check('no page errors', not errs, errs[:3])
    b.close()

fails = [r for r in results if not r[1]]
print(f'{len(results) - len(fails)}/{len(results)} passed' + (' (webkit)' if WEBKIT else ''))
sys.exit(1 if fails else 0)
