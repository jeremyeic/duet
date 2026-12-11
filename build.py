#!/usr/bin/env python3
"""Stamp sw.js with a content hash and the list of files to cache offline.
Run after any change you want phones to pick up: python3 build.py"""
import hashlib, os, re
ROOT = os.path.dirname(os.path.abspath(__file__))
FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'three.module.min.js',
         'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png']
FILES += sorted('assets/' + f for f in os.listdir(os.path.join(ROOT, 'assets')) if f.endswith('.bin'))
FILES += sorted('src/' + os.path.relpath(os.path.join(d, f), os.path.join(ROOT, 'src')) for d, _, fs in os.walk(os.path.join(ROOT, 'src')) for f in fs if f.endswith('.js'))
h = hashlib.sha256()
for f in FILES:
    if f != './': h.update(open(os.path.join(ROOT, f), 'rb').read())
ver = h.hexdigest()[:10]
sw = open(os.path.join(ROOT, 'tools/sw.template.js')).read()
sw = sw.replace('__VERSION__', ver).replace('__FILES__', ',\n  '.join(repr(f).replace("'", '"') for f in FILES))
open(os.path.join(ROOT, 'sw.js'), 'w').write(sw)
print('sw.js', ver, len(FILES), 'files')
