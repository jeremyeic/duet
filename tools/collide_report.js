// Lists body intersections for every pose, the ids given, or one pose file.
// Run: jsc -m tools/collide_report.js [-- min_cm [id,id | file:embrace3 | all]]
// Each pose is checked as authored and mirrored (the app's flip button); mirrored hits are marked (m).
import * as R from '../src/rig.js';
import { POSES } from '../src/poses/index.js';
import { penetrations } from '../src/collide.js';
const args = typeof scriptArgs !== 'undefined' ? scriptArgs : typeof arguments !== 'undefined' ? [...arguments] : [];
const min = (+args[0] || 3) / 100;
let only = args[1] && args[1] !== 'all' && !args[1].startsWith('file:') ? new Set(args[1].split(',')) : null;
if (args[1]?.startsWith('file:')) only = new Set((await import('../src/poses/' + args[1].slice(5) + '.js')).default.map(p => p.id));
const figs = { him: R.buildSkeleton(R.PEOPLE.him), her: R.buildSkeleton(R.PEOPLE.her) };
let bad = 0;
const t0 = Date.now();
for (const p of POSES) {
  if (only && !only.has(p.id)) continue;
  const lines = [];
  for (const [q, tag] of [[p, ''], [R.mirrorPose(p), ' (m)']]) {
    R.applyPose(figs, q);
    const hits = penetrations(figs, q, { min });
    if (hits.length) lines.push(tag + ' ' + hits.slice(0, 4).map(h => `${h.a}>${h.b} ${(h.depth * 100).toFixed(1)}`).join('  '));
  }
  if (!lines.length) continue;
  bad++;
  print(p.id + ' ' + lines.join('  |'));
}
print(`${bad} poses with intersections over ${(min * 100).toFixed(1)} cm (${Date.now() - t0} ms)`);
