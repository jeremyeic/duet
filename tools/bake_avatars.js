// Sculpt both bodies at height 1.0 and print them as JSON (tools/bake.py packs them into assets/body-*.bin).
import { buildSkeleton, applyPose } from '../src/rig.js';
import { sculptBody } from '../src/sculpt.js';
import { BIND } from '../src/avatar-bind.js';
const out = {};
for (const build of ['m', 'f']) {
  const fig = buildSkeleton({ id: build, heightIn: 1 / 0.0254, build });
  applyPose({ me: fig }, { me: BIND });
  fig.root.updateMatrixWorld(true);
  const { geo } = sculptBody(fig, 'bake-' + build);
  const r = (a, k) => Array.from(a, v => Math.round(v * k));
  out[build] = { pos: r(geo.getAttribute('position').array, 1e5), nrm: r(geo.getAttribute('normal').array, 127),
    si: Array.from(geo.getAttribute('skinIndex').array), sw: r(geo.getAttribute('skinWeight').array, 255),
    zone: Array.from(geo.userData.zone), idx: Array.from(geo.getIndex().array) };
}
print(JSON.stringify(out));
