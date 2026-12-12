// Duet mannequin rig: a jointed skeleton sized to a real height, posed from a small, human-readable spec,
// with two-bone IK for touch points (hand on partner's waist...), head look-at and auto-grounding.
// No DOM here: the engine test runs this under jsc.  Meshes are attached by mannequin.js.
//
// Frames: a figure faces +Z.  Its LEFT is +X.  Y is up.  Angles in the spec are degrees.
import * as THREE from '../three.module.min.js';
import { armDepth, bodyNormal, otherBodies } from './collide.js';

export const INCH = 0.0254;

// The two of you.  Heights in inches (6'1" and 5'8").  Change them in Settings; everything rescales.
export const PEOPLE = {
  him: { id: 'him', name: 'Him', heightIn: 73, build: 'm', color: '#6f98a3' },
  her: { id: 'her', name: 'Her', heightIn: 68, build: 'f', color: '#b4563f' },
};

// Proportions as fractions of standing height H.
const PROP = {
  m: { hip: 0.52, hipW: 0.05, lumbar: 0.575, chest: 0.665, shY: 0.815, shW: 0.112, neck: 0.832, head: 0.87,
       upper: 0.186, fore: 0.146, hand: 0.105, thigh: 0.235, shin: 0.246, ankle: 0.039 },
  f: { hip: 0.52, hipW: 0.054, lumbar: 0.578, chest: 0.665, shY: 0.812, shW: 0.102, neck: 0.832, head: 0.87,
       upper: 0.184, fore: 0.144, hand: 0.102, thigh: 0.237, shin: 0.244, ankle: 0.039 },
};

const D2R = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1);

export function dims(person) {
  const H = person.heightIn * INCH, p = PROP[person.build] || PROP.m;
  const d = { H, build: person.build };
  for (const k in p) d[k] = p[k] * H;
  return d;
}

// Anchors: named touch points, [bone, x, y, z] in fractions of H, in that bone's frame.  'L' names mirror to 'R'.
const ANCHORS = {
  headTop: ['head', 0, 0.128, 0.005], head: ['head', 0, 0.065, 0.005], forehead: ['head', 0, 0.092, 0.048],
  face: ['head', 0, 0.06, 0.05], nose: ['head', 0, 0.058, 0.056], lips: ['head', 0, 0.03, 0.048], chin: ['head', 0, 0.008, 0.04],
  backHead: ['head', 0, 0.07, -0.05], cheekL: ['head', 0.04, 0.045, 0.03], earL: ['head', 0.045, 0.06, 0],
  neck: ['neck', 0, 0.02, 0.02], nape: ['neck', 0, 0.025, -0.025],
  shoulderL: ['chest', 0.11, 0.165, -0.005], chest: ['chest', 0, 0.09, 0.068], upperBack: ['chest', 0, 0.1, -0.066],
  shoulderBladeL: ['chest', 0.055, 0.11, -0.062], ribsL: ['chest', 0.085, 0.03, 0.01],
  midBack: ['chest', 0, 0.01, -0.062], waistL: ['spine', 0.072, 0.035, 0], waistBackL: ['spine', 0.05, 0.035, -0.045], lowBack: ['spine', 0, 0.03, -0.055],
  belly: ['spine', 0, 0.035, 0.058], waistFrontL: ['spine', 0.045, 0.035, 0.05],
  hipL: ['body', 0.098, -0.015, 0], seatL: ['body', 0.045, -0.035, -0.065], lapL: ['thighL', 0, -0.12, 0.045],
  thighL: ['thighL', 0.035, -0.12, 0], kneeL: ['shinL', 0, 0.0, 0.03], shinL: ['shinL', 0, -0.12, 0.022],
  armL: ['uarmL', 0.0, -0.09, 0], elbowL: ['farmL', 0, 0, -0.012], forearmL: ['farmL', 0, -0.07, 0],
  handL: ['handL', 0, -0.045, 0], wristL: ['handL', 0, -0.01, 0],
};

// Points sampled to find the lowest part of a body (for grounding) and its rough extent.
const GROUND_PTS = [
  ['footL', 0, -0.037, 0.112], ['footL', 0, -0.037, -0.03], ['footL', 0.02, -0.037, 0.05],
  ['footR', 0, -0.037, 0.112], ['footR', 0, -0.037, -0.03], ['footR', -0.02, -0.037, 0.05],
  ['shinL', 0, 0, 0.026], ['shinR', 0, 0, 0.026], ['shinL', 0, -0.12, -0.03], ['shinR', 0, -0.12, -0.03],
  ['body', 0.045, -0.06, -0.03], ['body', -0.045, -0.06, -0.03], ['body', 0.05, -0.02, -0.072], ['body', -0.05, -0.02, -0.072],
  ['body', 0.1, 0, 0], ['body', -0.1, 0, 0],
  ['body', 0.05, -0.02, 0.07], ['body', -0.05, -0.02, 0.07], ['spine', 0, 0.035, 0.06],
  ['chest', 0, 0.07, -0.07], ['chest', 0, 0.07, 0.072], ['chest', 0.1, 0.07, 0], ['chest', -0.1, 0.07, 0],
  ['head', 0, 0.07, -0.055], ['head', 0, 0.07, 0.055], ['head', 0.045, 0.065, 0], ['head', -0.045, 0.065, 0], ['head', 0, 0.13, 0],
  ['farmL', 0, 0, 0], ['farmR', 0, 0, 0], ['handL', 0, -0.05, 0], ['handR', 0, -0.05, 0],
];

// ---------------------------------------------------------------- skeleton
export function buildSkeleton(person) {
  const d = dims(person);
  const g = (name, parent, x, y, z) => { const o = new THREE.Bone(); o.name = name; o.position.set(x, y, z); if (parent) parent.add(o); return o; };
  const root = g('root', null, 0, d.hip, 0);
  const b = { root };
  b.body = g('body', root, 0, 0, 0);
  b.spine = g('spine', b.body, 0, d.lumbar - d.hip, -0.004 * d.H);
  b.chest = g('chest', b.spine, 0, d.chest - d.lumbar, 0);
  b.neck = g('neck', b.chest, 0, d.neck - d.chest, -0.008 * d.H);
  b.head = g('head', b.neck, 0, d.head - d.neck, 0.004 * d.H);
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    b['uarm' + S] = g('uarm' + S, b.chest, s * d.shW, d.shY - d.chest, -0.006 * d.H);
    b['farm' + S] = g('farm' + S, b['uarm' + S], 0, -d.upper, 0);
    b['hand' + S] = g('hand' + S, b['farm' + S], 0, -d.fore, 0);
    b['thigh' + S] = g('thigh' + S, b.body, s * d.hipW, 0, 0);
    b['shin' + S] = g('shin' + S, b['thigh' + S], 0, -d.thigh, 0);
    b['foot' + S] = g('foot' + S, b['shin' + S], 0, -d.shin, 0);
  }
  return { person, d, bones: b, root };
}

const rad = a => (a || 0) * D2R;

function armDir(s, el, az) {
  const e = rad(el), a = rad(az);
  return V(s * Math.cos(a) * Math.sin(e), -Math.cos(e), Math.sin(a) * Math.sin(e)).normalize();
}

function resetFig(fig) {
  for (const k in fig.bones) if (k !== 'root') fig.bones[k].quaternion.identity();
  fig.root.rotation.set(0, 0, 0);
}

// FK part of a figure spec (everything except IK arms and look-at heads).
function applyFK(fig, sp) {
  const B = fig.bones;
  resetFig(fig);
  fig.root.position.set(sp.x || 0, fig.d.hip, sp.z || 0);
  fig.root.rotation.set(0, rad(sp.yaw), 0);
  B.body.quaternion.setFromEuler(_e.set(rad(sp.pitch), 0, -rad(sp.roll), 'YXZ'));
  const sv = sp.spine || {};
  // split bend/side/twist between the lumbar and chest joints
  const lw = 0.45;
  B.spine.quaternion.setFromEuler(_e.set(rad(sv.bend) * lw, rad(sv.twist) * lw, -rad(sv.side) * lw, 'YXZ'));
  B.chest.quaternion.setFromEuler(_e.set(rad(sv.bend) * (1 - lw), rad(sv.twist) * (1 - lw), -rad(sv.side) * (1 - lw), 'YXZ'));
  const hv = sp.head || {};
  if (!hv.look) setHead(fig, hv.nod, hv.turn, hv.tilt);
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const a = sp['arm' + S] || { el: 6, bend: 12 };
    if (!a.to) setArmFK(fig, S, s, a);
    else setArmFK(fig, S, s, { el: 8, bend: 10 });   // placeholder until IK
    const l = sp['leg' + S] || {};
    // order: twist, swing forward, open sideways, then 'spread' (turn the raised thigh outward about the vertical)
    _q.setFromAxisAngle(AZ, s * rad(l.side));
    _q2.setFromAxisAngle(AX, -rad(l.fwd));
    B['thigh' + S].quaternion.setFromAxisAngle(AY, s * rad(l.spread)).multiply(_q).multiply(_q2).multiply(new THREE.Quaternion().setFromAxisAngle(AY, s * rad(l.twist)));
    B['shin' + S].quaternion.setFromAxisAngle(AX, rad(l.knee));
    B['foot' + S].quaternion.setFromEuler(_e.set(rad(l.foot), s * rad(l.toeOut), 0, 'YXZ'));
  }
}

function setHead(fig, nod, turn, tilt) {
  const B = fig.bones;
  // a little of the motion goes to the neck so big turns don't look broken
  B.neck.quaternion.setFromEuler(_e.set(rad(nod) * 0.35, rad(turn) * 0.3, -rad(tilt) * 0.3, 'YXZ'));
  B.head.quaternion.setFromEuler(_e.set(rad(nod) * 0.65, rad(turn) * 0.7, -rad(tilt) * 0.7, 'YXZ'));
}

function setArmFK(fig, S, s, a) {
  const B = fig.bones, dir = armDir(s, a.el ?? 6, a.az ?? 0);
  _q.setFromUnitVectors(V(0, -1, 0), dir);
  _q2.setFromAxisAngle(dir, s * rad(a.twist));
  B['uarm' + S].quaternion.copy(_q2).multiply(_q);
  B['farm' + S].quaternion.setFromAxisAngle(AX, -rad(a.bend ?? 10));
  B['hand' + S].quaternion.setFromEuler(_e.set(-rad(a.wrist), 0, 0));
}

// world position of an anchor on a figure
export function anchorPos(fig, name, out = new THREE.Vector3()) {
  let s = 1, key = name;
  if (!ANCHORS[key] && /R$/.test(key) && ANCHORS[key.slice(0, -1) + 'L']) { key = key.slice(0, -1) + 'L'; s = -1; }
  const a = ANCHORS[key];
  if (!a) throw new Error('unknown anchor ' + name);
  let bone = a[0];
  if (s < 0) bone = bone.replace(/L$/, 'R');
  const H = fig.d.H;
  out.set(a[1] * H * s, a[2] * H, a[3] * H);
  return fig.bones[bone].localToWorld(out);
}
export const ANCHOR_NAMES = Object.keys(ANCHORS);

export function samplePoints(fig, skip) {
  const H = fig.d.H, out = [];
  for (const [bone, x, y, z] of GROUND_PTS) if (!skip || !skip.has(bone)) out.push(fig.bones[bone].localToWorld(V(x * H, y * H, z * H)));
  return out;
}

// resolve 'her.waistL' / 'self.hipL' / [x,y,z]
function target(figs, self, ref, off) {
  let p;
  if (Array.isArray(ref)) p = V(ref[0], ref[1], ref[2]);
  else {
    const [who, an] = ref.includes('.') ? ref.split('.') : ['self', ref];
    const f = who === 'self' ? self : figs[who];
    if (!f) throw new Error('unknown figure in ' + ref);
    p = anchorPos(f, an);
  }
  if (off) p.add(V(off[0], off[1], off[2]));
  return p;
}

// two-bone IK: put the palm of arm S on world point T, elbow toward the pole (figure-local, x = outward)
function solveArmIK(fig, S, s, T, pole, swing = 0) {
  const B = fig.bones, d = fig.d;
  fig.root.updateMatrixWorld(true);
  const Sw = B['uarm' + S].getWorldPosition(V(0, 0, 0));
  const a = d.upper, bl = d.fore + d.hand * 0.43;
  const toT = _v1.copy(T).sub(Sw);
  let dist = toT.length();
  const u = toT.clone().normalize();
  dist = Math.min(Math.max(dist, Math.abs(a - bl) + 1e-4), a + bl - 1e-4);
  const pl = pole || [0.35, -1, -0.45];
  const chestQ = B.chest.getWorldQuaternion(new THREE.Quaternion());
  const p = V(pl[0] * s, pl[1], pl[2]).normalize().applyQuaternion(chestQ);
  p.sub(_v2.copy(u).multiplyScalar(p.dot(u)));
  if (p.lengthSq() < 1e-8) p.set(0, -1, 0); p.normalize();
  if (swing) p.applyAxisAngle(u, swing * s * D2R);   // settle: swing the elbow around the shoulder-hand line (mirrored per side)
  const x = (a * a - bl * bl + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, a * a - x * x));
  const E = Sw.clone().addScaledVector(u, x).addScaledVector(p, h);
  const Tc = Sw.clone().addScaledVector(u, dist);
  const ua = E.clone().sub(Sw).normalize(), f = Tc.clone().sub(E).normalize();
  const z = f.clone().sub(_v3.copy(ua).multiplyScalar(f.dot(ua)));
  if (z.lengthSq() < 1e-8) z.copy(p).negate(); z.normalize();
  const Y = ua.clone().negate(), X = new THREE.Vector3().crossVectors(Y, z).normalize();
  const Z = new THREE.Vector3().crossVectors(X, Y).normalize();
  _m.makeBasis(X, Y, Z);
  const wq = new THREE.Quaternion().setFromRotationMatrix(_m);
  B['uarm' + S].quaternion.copy(chestQ.invert().multiply(wq));
  const bend = Math.acos(Math.max(-1, Math.min(1, ua.dot(f))));
  B['farm' + S].quaternion.setFromAxisAngle(AX, -bend);
  B['hand' + S].quaternion.identity();
}

function lookAt(fig, Tw, tilt) {
  const B = fig.bones;
  setHead(fig, 0, 0, 0);
  fig.root.updateMatrixWorld(true);
  const Hp = B.head.localToWorld(V(0, 0.06 * fig.d.H, 0));
  const nq = B.chest.getWorldQuaternion(new THREE.Quaternion()).invert();
  const dl = Tw.clone().sub(Hp).applyQuaternion(nq);
  let turn = Math.atan2(dl.x, dl.z) / D2R, nod = -Math.atan2(dl.y, Math.hypot(dl.x, dl.z)) / D2R;
  turn = Math.max(-85, Math.min(85, turn)); nod = Math.max(-55, Math.min(60, nod));
  setHead(fig, nod, turn, tilt || 0);
}

const SETTLED = new WeakMap(), MIRROR_OF = new WeakMap(), MIRRORED = new WeakMap();
const SWINGS = [15, -15, 30, -30, 45, -45, 60, -60, 80, -80, 100, -100, 125, -125];
const HOLDS = /(hand|wrist)[LR]?$/;
// Move one IK arm so it doesn't pass through a body: try swinging the elbow around the shoulder-hand line, then
// lift the palm until it rests on the surface it targets instead of sinking in.
function settleArm(figs, ids, k, solve) {
  const fig = figs[k.id], others = otherBodies(figs, ids, k.id);
  const depth = stride => armDepth(figs, ids, k.id, k.S, { stride, others });
  const score = stride => { const d = depth(stride); return d.arm + Math.max(0, d.hand - 0.02); };
  const base = score(1);
  if (base > 0.012) {
    let best = { sw: 0, sc: score(3) };
    for (const sw of SWINGS) {
      k.swing = sw; solve(k);
      const sc = score(3) + Math.abs(sw) * 0.0001;   // prefer the authored elbow when it's close
      if (sc < best.sc - 0.004) best = { sw, sc };
      if (best.sc < 0.008) break;
    }
    k.swing = best.sw; solve(k);
  }
  const ref = k.a.to;
  if (typeof ref !== 'string' || HOLDS.test(ref)) return;
  const who = ref.includes('.') ? ref.split('.')[0] : 'self', tf = who === 'self' ? fig : figs[who];
  if (!tf) return;
  const { n } = bodyNormal(tf, T0of(figs, k), true);
  const reachErr = () => anchorPos(fig, 'hand' + k.S).distanceTo(k.T);
  const err0 = reachErr();
  for (let i = 0; i < 3; i++) {
    const d = depth(1).hand;
    if (d < 0.014) break;
    const room = 0.025 - k.push.length();
    if (room <= 0.002) break;
    k.push.addScaledVector(n, Math.min(room, d - 0.01)); solve(k);
  }
  // never lift a hand off its target: if lifting puts it out of reach, back off
  while (k.push.lengthSq() > 1e-6 && reachErr() > Math.max(0.015, err0 + 0.004)) { k.push.multiplyScalar(0.5); if (k.push.length() < 0.003) k.push.set(0, 0, 0); solve(k); }
}
const T0of = (figs, k) => target(figs, figs[k.id], k.a.to, k.a.off);

// Pose both figures.  figs: {him, her} skeletons.  pose: {him:{...}, her:{...}}
export function applyPose(figs, pose, { noSettle = false } = {}) {
  const ids = Object.keys(figs).filter(k => pose[k]);
  for (const id of ids) applyFK(figs[id], pose[id]);
  // ground (a figure sitting on the other person's lap goes after that person)
  const order = [...ids].sort((a, b) => (typeof pose[a].seat === 'string') - (typeof pose[b].seat === 'string'));
  for (const id of order) {
    const f = figs[id], sp = pose[id];
    f.root.updateMatrixWorld(true);
    if (typeof sp.y === 'number') { f.root.position.y = sp.y; continue; }
    if (sp.seat !== undefined) {
      const H = f.d.H;
      const sb = Math.min(f.bones.body.localToWorld(V(0.045 * H, -0.06 * H, -0.03 * H)).y,
        f.bones.body.localToWorld(V(-0.045 * H, -0.06 * H, -0.03 * H)).y);
      let h = sp.seat;
      if (typeof h === 'string') { figs[h.split('.')[0]].root.updateMatrixWorld(true); h = target(figs, f, h).y; }
      f.root.position.y += h - sb;
      f.root.updateMatrixWorld(true);
      continue;
    }
    // ground on everything except IK arms: they're still a hanging placeholder here and land after
    const skip = new Set();
    for (const S of ['L', 'R']) if (sp['arm' + S]?.to) { skip.add('farm' + S); skip.add('hand' + S); }
    let low = Infinity;
    for (const p of samplePoints(f, skip)) low = Math.min(low, p.y);
    f.root.position.y -= low - (sp.lift || 0);
    f.root.updateMatrixWorld(true);
  }
  for (const id of ids) figs[id].root.updateMatrixWorld(true);
  // heads first, so a hand reaching for a face finds it where it will end up
  const ARMY = /(hand|wrist|forearm|elbow|arm)[LR]$/;
  const heads = onlyArmTargets => {
    for (const id of ids) {
      const hv = pose[id].head;
      if (!hv || !hv.look) continue;
      if (onlyArmTargets && !(typeof hv.look === 'string' && ARMY.test(hv.look))) continue;
      lookAt(figs[id], target(figs, figs[id], hv.look, hv.off), hv.tilt); figs[id].root.updateMatrixWorld(true);
    }
  };
  heads(false);
  // IK arms, two passes so a hand that reaches for a hand that just moved still lands
  const ikArms = [];
  // a flipped pose solves its arms right-first, the original's order reflected, so hand-to-hand chains land the same
  const sides = MIRROR_OF.has(pose) ? [['R', -1], ['L', 1]] : [['L', 1], ['R', -1]];
  for (const id of ids) for (const [S, s] of sides) { const a = pose[id]['arm' + S]; if (a && a.to) ikArms.push({ id, S, s, a, swing: 0, push: V(0, 0, 0) }); }
  const T0 = k => target(figs, figs[k.id], k.a.to, k.a.off);
  const solve = k => { k.T = T0(k).add(k.push); solveArmIK(figs[k.id], k.S, k.s, k.T, k.a.pole, k.swing); figs[k.id].root.updateMatrixWorld(true); };
  for (let pass = 0; pass < 2; pass++) for (const k of ikArms) solve(k);
  // settle: swing elbows clear of both bodies and lift palms out of what they rest on
  if (pose.settle !== false && !noSettle && ikArms.length) {
    // settled elbows and palms depend only on the pose and the two heights, so work them out once
    const key = ids.map(id => figs[id].d.H.toFixed(4) + figs[id].d.build).join('|');
    let memo = SETTLED.get(pose); if (!memo) SETTLED.set(pose, memo = {});
    const src = MIRROR_OF.get(pose);
    if (!memo[key] && src) {
      // a flipped pose reuses the original's settling, reflected, so it is an exact mirror image
      let om = SETTLED.get(src)?.[key];
      if (!om) { applyPose(figs, src); om = SETTLED.get(src)[key]; applyPose(figs, pose, { noSettle: true }); }
      memo[key] = {};
      for (const [arm, r] of Object.entries(om)) memo[key][arm.replace(/[LR]$/, m => (m === 'L' ? 'R' : 'L'))] = { swing: r.swing, push: V(-r.push.x, r.push.y, r.push.z) };
    }
    const hit = memo[key];
    if (hit) ikArms.forEach(k => { const r = hit[k.id + k.S]; if (r) { k.swing = r.swing; k.push.copy(r.push); } });
    else { for (const k of ikArms) settleArm(figs, ids, k, solve); memo[key] = Object.fromEntries(ikArms.map(k => [k.id + k.S, { swing: k.swing, push: k.push.clone() }])); }
    for (let pass = 0; pass < 2; pass++) for (const k of ikArms) solve(k);   // a hand holding a hand (or an elbow) follows it
  }
  for (const id of ids) figs[id].push = {};
  for (const k of ikArms) figs[k.id].push[k.S] = k.push;
  // heads that watch a hand look again now the hands are placed
  heads(true);
}

// how far each IK hand ended up from its target (meters) - the engine test and the pose lab use this
export function contactErrors(figs, pose) {
  const out = [];
  for (const id of Object.keys(figs)) {
    const sp = pose[id]; if (!sp) continue;
    for (const [S] of [['L'], ['R']]) {
      const a = sp['arm' + S];
      if (!a || !a.to) continue;
      const T = target(figs, figs[id], a.to, a.off);
      if (figs[id].push?.[S]) T.add(figs[id].push[S]);
      const P = anchorPos(figs[id], 'hand' + S);
      out.push({ who: id, arm: S, to: Array.isArray(a.to) ? 'point' : a.to, err: P.distanceTo(T) });
    }
  }
  return out;
}

// a box around the body (for camera framing), from the sampled surface points
export function figureBounds(fig, box = new THREE.Box3()) {
  for (const p of samplePoints(fig)) box.expandByPoint(p);
  return box.expandByScalar(0.035 * fig.d.H);
}

export function lowestPoint(fig) {
  let low = Infinity; for (const p of samplePoints(fig)) low = Math.min(low, p.y); return low;
}

// Mirror a pose left/right (the "Flip" button).
export function mirrorPose(pose) {
  // the same flipped object every time, so its settled arms are worked out once; flipping twice gives the original back
  if (MIRROR_OF.has(pose)) return MIRROR_OF.get(pose);
  if (MIRRORED.has(pose)) return MIRRORED.get(pose);
  const out = mirrorCopy(pose);
  MIRRORED.set(pose, out); MIRROR_OF.set(out, pose);
  return out;
}
function mirrorCopy(pose) {
  const swap = s => typeof s === 'string' ? s.replace(/([LR])$/, m => (m === 'L' ? 'R' : 'L')) : s;
  const mirFig = sp => {
    const o = JSON.parse(JSON.stringify(sp));
    if (o.x) o.x = -o.x; if (o.yaw) o.yaw = -o.yaw; if (o.roll) o.roll = -o.roll;
    if (typeof o.seat === 'string') o.seat = swap(o.seat);
    if (o.spine) { if (o.spine.side) o.spine.side = -o.spine.side; if (o.spine.twist) o.spine.twist = -o.spine.twist; }
    if (o.head) { if (o.head.turn) o.head.turn = -o.head.turn; if (o.head.tilt) o.head.tilt = -o.head.tilt;
      if (o.head.look && typeof o.head.look === 'string') o.head.look = swap(o.head.look);
      if (o.head.off) o.head.off[0] = -o.head.off[0]; }
    const aL = o.armL, aR = o.armR, lL = o.legL, lR = o.legR;
    o.armL = aR; o.armR = aL; o.legL = lR; o.legR = lL;
    for (const k of ['armL', 'armR']) {
      const a = o[k]; if (!a) continue;
      if (typeof a.to === 'string') a.to = swap(a.to); else if (Array.isArray(a.to)) a.to = [-a.to[0], a.to[1], a.to[2]];
      if (a.off) a.off = [-a.off[0], a.off[1], a.off[2]];
    }
    for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k];
    return o;
  };
  const out = { ...pose };
  for (const id of ['him', 'her']) if (pose[id]) out[id] = mirFig(pose[id]);
  if (pose.props) out.props = pose.props.map(p => ({ ...p, x: -(p.x || 0), yaw: -(p.yaw || 0) }));
  if (pose.view) out.view = { ...pose.view, yaw: -(pose.view.yaw || 0) };
  return out;
}
