// Engine checks for the rig and every pose.  Run: jsc -m tests/rig_test.js
import * as R from '../src/rig.js';
import { POSES, CATEGORIES } from '../src/poses/index.js';
import { penetrations } from '../src/collide.js';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; print('FAIL ' + m); } };
const figs = { him: R.buildSkeleton(R.PEOPLE.him), her: R.buildSkeleton(R.PEOPLE.her) };
// standing heights match the real people
R.applyPose(figs, { him: {}, her: {} });
for (const id of ['him', 'her']) {
  const top = R.anchorPos(figs[id], 'headTop').y, want = R.PEOPLE[id].heightIn * R.INCH;
  ok(Math.abs(top - want) < 0.03, `${id} standing height ${top.toFixed(3)} vs ${want.toFixed(3)}`);
}
const ratio = R.anchorPos(figs.her, 'headTop').y / R.anchorPos(figs.him, 'headTop').y;
ok(Math.abs(ratio - 68 / 73) < 0.01, 'height ratio ' + ratio.toFixed(3));
const cats = new Set(CATEGORIES.map(c => c[0])), ids = new Set();
for (const p of POSES) {
  const tag = p.id || '(no id)';
  ok(p.id && /^[a-z0-9-]+$/.test(p.id), tag + ': id');
  ok(!ids.has(p.id), tag + ': duplicate id'); ids.add(p.id);
  ok(p.name && p.name.length <= 24, tag + ': name');
  ok(Array.isArray(p.cats) && p.cats.length && p.cats.every(c => cats.has(c)), tag + ': cats ' + p.cats);
  ok(Array.isArray(p.tips) && p.tips.length >= 2, tag + ': tips');
  const who = ['him', 'her'].filter(id => p[id]);
  ok(who.length >= 1, tag + ': at least one figure');
  if (who.length === 1) ok(!JSON.stringify(p[who[0]]).includes(who[0] === 'him' ? 'her.' : 'him.'), tag + ': solo pose refers only to itself');
  for (const pose of [p, R.mirrorPose(p)]) {
    try { R.applyPose(figs, pose); } catch (e) { ok(false, tag + ': ' + e.message); continue; }
    for (const e of R.contactErrors(figs, pose)) ok(e.err < 0.03, `${tag}${pose === p ? '' : ' (mirrored)'}: ${e.who}.arm${e.arm} -> ${e.to} misses by ${(e.err * 100).toFixed(1)}cm`);
    for (const id of ['him', 'her'].filter(i => pose[i])) {
      const sp = pose[id], low = R.lowestPoint(figs[id]);
      if (sp.y === undefined && sp.seat === undefined) ok(Math.abs(low - (sp.lift || 0)) < 0.005, `${tag}: ${id} grounded (${low.toFixed(3)})`);
      else if (typeof sp.seat !== 'string') ok(low > -0.015, `${tag}: ${id} not below the floor (${low.toFixed(3)})`);
    }
  }
  // the mirror of the mirror is the pose
  ok(R.mirrorPose(R.mirrorPose(p)) === p, tag + ': mirror twice is identity');
  // nothing passes through anything by more than 3 cm (a hand resting on its target may sink 4)
  const hits = penetrations(figs, (R.applyPose(figs, p), p), { min: 0.03 });
  ok(!hits.length, tag + ': intersects ' + hits.slice(0, 2).map(h => `${h.a}>${h.b} ${(h.depth * 100).toFixed(1)}cm`).join(' '));
  // the flipped pose is an exact mirror image, settled arms and all
  const snap = () => who.flatMap(id => Object.entries(figs[id].bones).map(([k, b]) => [id + '.' + k, b.getWorldPosition(b.position.clone())]));
  const A = new Map(snap()); R.applyPose(figs, R.mirrorPose(p)); let md = 0;
  for (const [k, v] of snap()) { const o = A.get(k.replace(/L$/, '#').replace(/R$/, 'L').replace(/#$/, 'R')); if (o) md = Math.max(md, Math.hypot(v.x + o.x, v.y - o.y, v.z - o.z)); }
  ok(md < 1e-4, tag + ': flipped pose is a mirror image (off by ' + (md * 100).toFixed(1) + ' cm)');
}
print(`${n - fails}/${n} passed, ${POSES.length} poses`);
if (fails) throw new Error(fails + ' failures');
