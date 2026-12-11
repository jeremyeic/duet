#!/usr/bin/env python3
"""Render icons/icon.svg to the PNG sizes the manifest and iOS need. Usage: <venv>/bin/python tools/icons.py"""
import os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
svg = open(os.path.join(ROOT, 'icons/icon.svg')).read()
with sync_playwright() as p:
    b = p.chromium.launch()
    for n in (180, 192, 512):
        pg = b.new_page(viewport={'width': n, 'height': n})
        pg.set_content(f'<body style="margin:0">{svg.replace("<svg ", f"<svg width={n} height={n} ", 1)}</body>')
        pg.screenshot(path=os.path.join(ROOT, f'icons/icon-{n}.png'))
    b.close()
