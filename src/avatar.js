// Sculpted, skinned avatars (see sculpt.js) with clothing colours, skin tone and hair.
import * as THREE from '../three.module.min.js';
import { buildSkeleton, applyPose } from './rig.js';
import { sculptBody, sculptHair, BONE_NAMES } from './sculpt.js';
import { BIND } from './avatar-bind.js';

export const LOOKS = {
  him: { skin: '#c8987a', hair: '#2f251f', hairStyle: 'short', top: '#6f98a3', bottom: '#363c48', shoes: '#efebe4' },
  her: { skin: '#c8987a', hair: '#4b3326', hairStyle: 'lob', top: '#b4563f', bottom: '#4f6e93', shoes: '#efebe4' },
};
export const SKIN_TONES = ['#f1d3bf', '#e2b597', '#c8987a', '#a87557', '#7d5139', '#55362a'];
export const HAIR_COLORS = ['#1c1714', '#2f251f', '#4b3326', '#7a5233', '#b88a55', '#d9bd8c', '#8f8a86', '#9c3f22'];

// Baked bodies (tools/bake.py) at height 1.0, rescaled per person.  Without them we sculpt at runtime (slow on phones).
const baked = {};
export async function preloadAvatars(base = new URL('../assets/', import.meta.url)) {
  await Promise.all(['m', 'f'].map(async b => {
    try { const r = await fetch(new URL(`body-${b}.bin`, base)); if (r.ok) baked[b] = parseBody(await r.arrayBuffer()); } catch (e) { console.warn('avatar bake missing', b, e); }
  }));
}
function parseBody(buf) {
  const dv = new DataView(buf), n = dv.getUint32(0, true), m = dv.getUint32(4, true);
  const mn = [0, 1, 2].map(i => dv.getFloat32(8 + i * 4, true)), size = [0, 1, 2].map(i => dv.getFloat32(20 + i * 4, true));
  let o = 32;
  const q = new Uint16Array(buf.slice(o, o + n * 6)); o += n * 6;
  const nr = new Int8Array(buf, o, n * 3); o += n * 3;
  const si = new Uint8Array(buf, o, n * 4); o += n * 4;
  const sw = new Uint8Array(buf, o, n * 4); o += n * 4;
  const zone = new Uint8Array(buf.slice(o, o + n * 2)); o += n * 2;
  const idx = new Uint16Array(buf.slice(o, o + m * 2));
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), skw = new Float32Array(n * 4);
  for (let i = 0; i < n * 3; i++) { pos[i] = mn[i % 3] + q[i] / 65535 * size[i % 3]; nrm[i] = nr[i] / 127; }
  for (let i = 0; i < n * 4; i++) skw[i] = sw[i] / 255;
  return { pos, nrm, skinIndex: new Uint16Array(si), skinWeight: skw, zone, idx };
}
export const mannequinTint = c => {   // keep the person's hue, as a light, clean satin colour
  const hsl = new THREE.Color(c).getHSL({});
  return '#' + new THREE.Color().setHSL(hsl.h, Math.max(0.5, hsl.s * 0.8), 0.66).getHexString();
};
const scaled = new Map();
function bakedGeometry(build, H) {
  const key = build + '|' + H.toFixed(4);
  if (scaled.has(key)) return scaled.get(key);
  const b = baked[build], g = new THREE.BufferGeometry(), p = new Float32Array(b.pos.length);
  for (let i = 0; i < p.length; i++) p[i] = b.pos[i] * H;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(b.nrm, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(b.skinIndex, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(b.skinWeight, 4));
  g.setIndex(new THREE.BufferAttribute(b.idx, 1));
  g.userData.zone = b.zone; g.computeBoundingSphere();
  const out = { geo: g }; scaled.set(key, out); return out;
}

export function buildAvatar(person, look = {}) {
  const fig = buildSkeleton(person);
  const object = new THREE.Group();
  object.add(fig.root);
  applyPose({ me: fig }, { me: BIND });
  object.updateMatrixWorld(true);
  const key = person.build + '|' + fig.d.H.toFixed(4);
  const { geo } = baked[person.build] ? bakedGeometry(person.build, fig.d.H) : sculptBody(fig, key);
  const g = new THREE.BufferGeometry();
  for (const n of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(n, geo.getAttribute(n));
  g.setIndex(geo.getIndex()); g.boundingSphere = geo.boundingSphere;
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count * 3), 3));
  const dressed = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
  // satin display-mannequin finish: a pale tint of the person's colour with a soft clear coat
  const plain = new THREE.MeshPhysicalMaterial({ color: mannequinTint(person.color), roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.25, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff') });
  const mesh = new THREE.SkinnedMesh(g, dressed);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  object.add(mesh);
  mesh.bind(new THREE.Skeleton(BONE_NAMES.map(n => fig.bones[n])));
  const hairMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 });
  let hair = null;
  fig.object = object; fig.mesh = mesh;
  fig.setLook = (lk = {}) => {
    const L = { ...LOOKS[person.id], ...lk };
    const skin = new THREE.Color(L.skin);
    const cols = [skin, new THREE.Color(L.top), new THREE.Color(L.bottom), new THREE.Color(L.shoes),
      new THREE.Color(L.hair).lerp(skin, 0.25), skin.clone().lerp(new THREE.Color('#a0463e'), 0.32).multiplyScalar(0.92)];
    const z = geo.userData.zone, ca = g.getAttribute('color'), tmp = new THREE.Color();
    for (let i = 0; i < z.length / 2; i++) { const a = z[i * 2] & 15, b = z[i * 2] >> 4; tmp.copy(cols[a]).lerp(cols[b], z[i * 2 + 1] / 255); ca.setXYZ(i, tmp.r, tmp.g, tmp.b); }
    ca.needsUpdate = true;
    const mannequin = L.style === 'mannequin';
    mesh.material = mannequin ? plain : dressed;
    if (hair) { fig.bones.head.remove(hair); hair = null; }
    if (!mannequin) {   // mannequins are bald and faceless, like display forms
      hair = new THREE.Mesh(sculptHair(fig.d.H, L.hairStyle), hairMat);
      hair.castShadow = true; hairMat.color.set(L.hair);
      fig.bones.head.add(hair);
    }
  };
  fig.setLook(look);
  fig.material = dressed;
  return fig;
}
