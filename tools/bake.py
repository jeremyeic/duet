#!/usr/bin/env python3
"""Bake the sculpted avatar bodies (height 1.0) into assets/body-m.bin and assets/body-f.bin.
Layout (little endian): u32 vertCount, u32 indexCount, f32 min[3], f32 size[3],
then u16 pos[3n] (quantised in the box), i8 nrm[3n], u8 skinIndex[4n], u8 skinWeight[4n], u8 zone[2n] (zoneA | zoneB<<4, blend), u16 idx[m].
Usage: python3 tools/bake.py"""
import json, os, struct, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSC = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
data = json.loads(subprocess.check_output([JSC, '-m', 'tools/bake_avatars.js'], cwd=ROOT))
for build, d in data.items():
    pos = [v / 1e5 for v in d['pos']]; n = len(pos) // 3
    mn = [min(pos[i::3]) for i in range(3)]; mx = [max(pos[i::3]) for i in range(3)]
    size = [mx[i] - mn[i] for i in range(3)]
    q = [round((pos[i] - mn[i % 3]) / size[i % 3] * 65535) for i in range(len(pos))]
    sw = d['sw']
    for v in range(n):   # make each vertex's 4 weights sum to exactly 255
        w = sw[v * 4:v * 4 + 4]; w[0] += 255 - sum(w); sw[v * 4:v * 4 + 4] = w
    assert n < 65536, 'too many vertices for u16 indices'
    b = struct.pack('<II3f3f', n, len(d['idx']), *mn, *size)
    b += struct.pack(f'<{3*n}H', *q) + struct.pack(f'<{3*n}b', *d['nrm']) + bytes(d['si']) + bytes(sw) + bytes(d['zone'])
    b += struct.pack(f'<{len(d["idx"])}H', *d['idx'])
    open(os.path.join(ROOT, f'assets/body-{build}.bin'), 'wb').write(b)
    print(f'assets/body-{build}.bin', n, 'verts', len(d['idx']) // 3, 'tris', len(b) // 1024, 'KB')
