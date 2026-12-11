// time the avatar sculpt under jsc: jsc -m tools/bench_sculpt.js
import { buildSkeleton, applyPose, PEOPLE } from '../src/rig.js';
import { sculptBody, sculptHair } from '../src/sculpt.js';
for (const id of ['him', 'her']) {
  const fig = buildSkeleton(PEOPLE[id]);
  applyPose({ me: fig }, { me: { armL: { el: 40, az: 8, bend: 8 }, armR: { el: 40, az: 8, bend: 8 }, legL: { side: 7 }, legR: { side: 7 } } });
  fig.root.updateMatrixWorld(true);
  let t = Date.now();
  const { geo } = sculptBody(fig, id);
  print(id, 'body', Date.now() - t, 'ms', geo.getAttribute('position').count, 'verts', geo.getIndex().count / 3, 'tris');
  t = Date.now(); const h = sculptHair(fig.d.H, id === 'him' ? 'short' : 'lob');
  print(id, 'hair', Date.now() - t, 'ms', h.getAttribute('position').count, 'verts');
}
