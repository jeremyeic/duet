// Glossy, featureless mannequin meshes hung on a rig skeleton.
import * as THREE from '../three.module.min.js';
import { buildSkeleton } from './rig.js';

// a capsule that tapers from radius r1 (top, at y=0) to r2 (bottom, at y=-len)
function taper(r1, r2, len, seg = 18) {
  const pts = [], n = 8;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.cos(a) * r2, -len + Math.sin(a) * r2)); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); }
  return new THREE.LatheGeometry(pts, seg);
}
const SPH = new THREE.SphereGeometry(1, 28, 20);

export function makeMaterial(color) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0.0, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color('#ffffff') });
}

export function buildMannequin(person) {
  const fig = buildSkeleton(person);
  const { d, bones: B } = fig, H = d.H, f = d.build === 'f';
  const mat = makeMaterial(person.color);
  fig.material = mat;
  const add = (bone, geo, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x * H, y * H, z * H); m.scale.set(sx, sy, sz); m.rotation.x = rx;
    m.castShadow = true; m.receiveShadow = true; B[bone].add(m); return m;
  };
  const ell = (bone, x, y, z, rx, ry, rz, tilt = 0) => add(bone, SPH, x, y, z, rx * H, ry * H, rz * H, tilt);

  // pelvis + belly + ribcage
  ell('body', 0, 0.0, -0.004, f ? 0.098 : 0.09, 0.062, f ? 0.07 : 0.064);
  ell('spine', 0, 0.045, 0.004, f ? 0.072 : 0.078, 0.07, 0.056);
  ell('chest', 0, 0.075, 0.0, f ? 0.088 : 0.1, 0.1, f ? 0.06 : 0.066);
  ell('chest', 0, 0.135, -0.006, f ? 0.105 : 0.12, 0.04, 0.05);      // shoulder yoke
  if (f) { ell('chest', 0.04, 0.062, 0.045, 0.036, 0.034, 0.03, 0.3); ell('chest', -0.04, 0.062, 0.045, 0.036, 0.034, 0.03, 0.3); }
  else ell('chest', 0, 0.09, 0.022, 0.094, 0.05, 0.05);            // flat pectoral plate
  // neck + head
  add('neck', taper(0.03 * H, 0.033 * H, 0.04 * H), 0, 0.045, 0.004);
  ell('head', 0, 0.07, 0.006, 0.043, 0.064, 0.052);
  ell('head', 0, 0.03, 0.026, 0.034, 0.034, 0.03);                 // jaw
  const nose = add('head', new THREE.ConeGeometry(0.009 * H, 0.03 * H, 10), 0, 0.058, 0.057); nose.rotation.x = Math.PI / 2 * 0.82;
  if (f) ell('head', 0, 0.08, -0.03, 0.044, 0.05, 0.035);           // a soft bun of hair shape, so you can tell them apart at a glance
  // limbs
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    ell('uarm' + S, 0, 0, 0, 0.032, 0.032, 0.032);
    add('uarm' + S, taper((f ? 0.025 : 0.029) * H, (f ? 0.019 : 0.022) * H, d.upper * 0.98), 0, 0, 0);
    add('farm' + S, taper((f ? 0.02 : 0.023) * H, (f ? 0.014 : 0.016) * H, d.fore * 0.97), 0, 0, 0);
    const hand = ell('hand' + S, 0, -0.042, 0.004, f ? 0.014 : 0.016, 0.048, 0.03);
    ell('hand' + S, s * 0.004, -0.024, 0.025, 0.009, 0.022, 0.009, -0.35);   // thumb
    add('thigh' + S, taper((f ? 0.05 : 0.047) * H, (f ? 0.03 : 0.029) * H, d.thigh), 0, 0, 0);
    add('shin' + S, taper((f ? 0.031 : 0.031) * H, (f ? 0.018 : 0.019) * H, d.shin * 0.98), 0, 0, 0);
    ell('shin' + S, 0, -0.045, -0.012, 0.03, 0.06, 0.03);              // calf
    ell('foot' + S, 0, -0.02, 0.04, f ? 0.023 : 0.026, 0.02, 0.078);
    ell('foot' + S, 0, -0.01, -0.005, 0.021, 0.025, 0.03);             // heel/ankle
  }
  return fig;
}
