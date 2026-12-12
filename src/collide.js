// Body intersection check: how far one body (or limb) sinks into another, measured against the same sculpted
// shapes the avatars are meshed from (sculpt.js), hung rigidly on the posed bones.
// Used by tests/rig_test.js and tools/collide_report.js.
import * as THREE from '../three.module.min.js';
import { bodySpec, sdEllipsoid, sdCone, smin } from './sculpt.js';

const GROUPS = ['core', 'armL', 'armR', 'legL', 'legR'];
const shapes = {};   // build -> primitives at H = 1 with surface samples (bone-local)

function fib(n) {   // evenly spread unit directions
  const out = [], g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y); out.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]); }
  return out;
}
// mirrored copies too, so a flipped pose measures exactly like the original
const sym = d => d.concat(d.map(([x, y, z]) => [-x, y, z]));
const DIRS = sym(fib(32)), DIRS_SMALL = sym(fib(12));

function buildShapes(build) {
  if (shapes[build]) return shapes[build];
  const prims = bodySpec(build === 'f').map(p => {
    const q = p.p, pts = [];
    if (p.t === 'E') {
      const big = Math.max(q[3], q[4], q[5]) > 0.03;
      for (const [x, y, z] of big ? DIRS : DIRS_SMALL) pts.push([q[0] + x * q[3], q[1] + y * q[4], q[2] + z * q[5]]);
    } else {
      const a = new THREE.Vector3(q[0], q[1], q[2]), b = new THREE.Vector3(q[3], q[4], q[5]), ax = b.clone().sub(a);
      const len = ax.length(); ax.normalize();
      const u = new THREE.Vector3(ax.y, -ax.x, 0); if (u.lengthSq() < 1e-6) u.set(0, ax.z, -ax.y); u.normalize();
      const v = ax.clone().cross(u);
      const rings = Math.max(3, Math.ceil(len / 0.025));
      for (let i = 0; i <= rings; i++) {
        const t = i / rings, r = q[6] + (q[7] - q[6]) * t, c = a.clone().addScaledVector(ax, len * t);
        for (let k = 0; k < 10; k++) { const ang = k / 10 * Math.PI * 2; pts.push(c.clone().addScaledVector(u, Math.cos(ang) * r).addScaledVector(v, Math.sin(ang) * r).toArray()); }
      }
      pts.push(a.clone().addScaledVector(ax, -q[6]).toArray(), b.clone().addScaledVector(ax, q[7]).toArray());
    }
    const bound = p.t === 'E' ? [q[0], q[1], q[2], Math.max(q[3], q[4], q[5])]
      : [(q[0] + q[3]) / 2, (q[1] + q[4]) / 2, (q[2] + q[5]) / 2, Math.hypot(q[3] - q[0], q[4] - q[1], q[5] - q[2]) / 2 + Math.max(q[6], q[7])];
    return { ...p, gi: GROUPS.indexOf(p.g), pts, bound };
  });
  return (shapes[build] = prims);
}

// a posed body: primitives with world->local matrices and world bounding spheres (all in meters)
function posed(fig) {
  fig.root.updateMatrixWorld(true);
  const H = fig.d.H, inv = {}, out = [];
  for (const p of buildShapes(fig.d.build)) {
    const bone = fig.bones[p.bone];
    if (!inv[p.bone]) inv[p.bone] = { m: bone.matrixWorld.clone().invert().elements, w: bone.matrixWorld.elements };
    const w = inv[p.bone].w, b = p.bound;
    const cx = (w[0] * b[0] + w[4] * b[1] + w[8] * b[2]) * H + w[12], cy = (w[1] * b[0] + w[5] * b[1] + w[9] * b[2]) * H + w[13], cz = (w[2] * b[0] + w[6] * b[1] + w[10] * b[2]) * H + w[14];
    out.push({ p, H, m: inv[p.bone].m, w, cx, cy, cz, r: b[3] * H });
  }
  return out;
}

function primD(e, x, y, z) {
  const m = e.m, H = e.H, q = e.p.p;
  const lx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / H, ly = (m[1] * x + m[5] * y + m[9] * z + m[13]) / H, lz = (m[2] * x + m[6] * y + m[10] * z + m[14]) / H;
  return H * (e.p.t === 'E' ? sdEllipsoid(lx - q[0], ly - q[1], lz - q[2], q[3], q[4], q[5]) : sdCone(lx, ly, lz, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]));
}

// signed distance from a world point to the union of the chosen primitives; also the bone of the nearest one
function sdf(list, x, y, z, keep) {
  const g = [Infinity, Infinity, Infinity, Infinity, Infinity];
  let best = Infinity, bone = null;
  for (const e of list) {
    if (keep && !keep(e)) continue;
    const gi = e.p.gi;
    if (Math.hypot(x - e.cx, y - e.cy, z - e.cz) - e.r > g[gi] + e.p.k * e.H) continue;
    const d = primD(e, x, y, z);
    if (d < best) { best = d; bone = e.p.bone; }
    g[gi] = smin(g[gi], d, e.p.k * e.H);
  }
  return { d: Math.min(...g), bone };
}

function worldPts(e) {
  const w = e.w, H = e.H;
  return e.p.pts.map(([a, b, c]) => [(w[0] * a + w[4] * b + w[8] * c) * H + w[12], (w[1] * a + w[5] * b + w[9] * c) * H + w[13], (w[2] * a + w[6] * b + w[10] * c) * H + w[14]]);
}

const isArm = b => /^(uarm|farm|hand)/.test(b), isLeg = b => /^(thigh|shin|foot)/.test(b);
// own-body pairs that touch by construction (shoulders, hips) are not collisions
function selfKeep(src) {
  const b = src.p.bone, g = src.p.g;
  return e => {
    if (e.p.g === g) return false;                                                     // same limb
    if (e.p.g === 'core') {
      if (g === 'core') return false;
      if (/^uarm/.test(b) && /^(chest|neck|spine)$/.test(e.p.bone)) return false;    // upper arm against the shoulder and side
      if (/^thigh/.test(b) && /^(body|spine)$/.test(e.p.bone)) return false;          // thigh against the hip and belly
      return true;
    }
    if (g === 'core') return false;                                                    // limbs vs core is checked from the limb side
    if (isLeg(b) && isLeg(e.p.bone) && /^thigh/.test(b) && /^thigh/.test(e.p.bone)) return false;   // inner thighs meet
    return true;
  };
}

// All intersections deeper than `min` (meters).  Returns [{a: 'him.farmL', b: 'her.chest', depth}], deepest first.
export function penetrations(figs, pose, { min = 0.02, self = true, handMin = 0.04 } = {}) {
  // a hand aimed at someone (or at itself) may sink into that body a little more: it's resting there on purpose
  const aimed = {};
  for (const id of ['him', 'her']) for (const S of ['L', 'R']) {
    const to = pose[id]?.['arm' + S]?.to;
    if (typeof to === 'string') aimed[id + S] = to.includes('.') ? (to.split('.')[0] === 'self' ? id : to.split('.')[0]) : id;
  }
  const who = ['him', 'her'].filter(id => pose[id] && figs[id]);
  const bodies = {}; for (const id of who) bodies[id] = posed(figs[id]);
  const worst = new Map();
  const note = (a, b, depth) => { const k = a + '|' + b; if (depth > (worst.get(k) || 0)) worst.set(k, depth); };
  for (const id of who) {
    const mine = bodies[id];
    for (const src of mine) {
      const pts = worldPts(src);
      const sameGroup = e => e.p.g === src.p.g, keepSelf = selfKeep(src);
      const hand = src.p.bone.startsWith('hand') ? aimed[id + src.p.bone.slice(-1)] : null;
      const lim = who => (hand === who ? Math.max(min, handMin) : min);
      for (const [x, y, z] of pts) {
        if (sdf(mine, x, y, z, sameGroup).d < -0.004) continue;                          // buried inside its own limb: not surface
        const surface = sdf(mine, x, y, z).d > -0.004;                                    // on the outside of the whole body
        for (const other of who) {
          if (other === id) {
            if (!self || src.p.g === 'core') continue;
            const r = sdf(mine, x, y, z, keepSelf);
            if (r.d < -lim(id)) note(id + '.' + src.p.bone, id + '.' + r.bone, -r.d);
          } else {   // checked from both people's surfaces
            if (!surface) continue;
            const r = sdf(bodies[other], x, y, z);
            if (r.d < -lim(other)) note(id + '.' + src.p.bone, other + '.' + r.bone, -r.d);
          }
        }
      }
    }
  }
  return [...worst].map(([k, depth]) => { const [a, b] = k.split('|'); return { a, b, depth }; }).sort((p, q) => q.depth - p.depth);
}

// ---------------------------------------------------------------- helpers for the rig's arm settling (rig.js)
// How deep arm S of figs[id] sinks into everything else: {arm} for the upper arm and forearm, {hand} for the hand.
export function armDepth(figs, ids, id, S, { stride = 1, others = null } = {}) {
  const mine = posed(figs[id]), g = 'arm' + S;
  const rest = others || ids.filter(k => k !== id).map(k => posed(figs[k]));
  let arm = 0, hand = 0;
  for (const src of mine) {
    if (src.p.g !== g) continue;
    const isHand = src.p.bone.startsWith('hand'), keepSelf = selfKeep(src), sameGroup = e => e.p.g === g;
    const pts = worldPts(src);
    for (let i = 0; i < pts.length; i += stride) {
      const [x, y, z] = pts[i];
      if (sdf(mine, x, y, z, sameGroup).d < -0.004) continue;
      let dep = Math.max(-y, -sdf(mine, x, y, z, keepSelf).d);   // the floor counts too
      for (const b of rest) dep = Math.max(dep, -sdf(b, x, y, z).d);
      if (isHand) hand = Math.max(hand, dep); else arm = Math.max(arm, dep);
    }
  }
  return { arm, hand };
}
// the other people's posed bodies, to reuse across many armDepth calls while only one arm moves
export function otherBodies(figs, ids, id) { return ids.filter(k => k !== id).map(k => posed(figs[k])); }

// Outward surface normal of a figure's body at a world point (arms of that figure ignored when `noArms`).
export function bodyNormal(fig, p, noArms) {
  const body = posed(fig), keep = noArms ? (e => e.p.g !== 'armL' && e.p.g !== 'armR') : null, e = 0.004;
  const f = (x, y, z) => sdf(body, x, y, z, keep).d;
  const n = new THREE.Vector3(f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z), f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z), f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e));
  return { n: n.normalize(), d: f(p.x, p.y, p.z) };
}
