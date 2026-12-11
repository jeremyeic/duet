// Sculpted avatars: a body defined as a signed distance field (smooth-blended anatomical shapes hung on the rig's
// bones), meshed with surface nets, then skinned to the skeleton so it bends with every pose.
// Everything is in fractions of standing height H and scaled at the end.
import * as THREE from '../three.module.min.js';

// ---------------------------------------------------------------- SDF primitives (all take a local point x,y,z)
function sdEllipsoid(x, y, z, rx, ry, rz) {
  const a = x / rx, b = y / ry, c = z / rz, k0 = Math.sqrt(a * a + b * b + c * c);
  const a2 = x / (rx * rx), b2 = y / (ry * ry), c2 = z / (rz * rz), k1 = Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2);
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
}
function sdCone(x, y, z, ax, ay, az, bx, by, bz, r1, r2) {     // capsule with a tapering radius
  const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az;
  let h = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz); h = h < 0 ? 0 : h > 1 ? 1 : h;
  const qx = px - dx * h, qy = py - dy * h, qz = pz - dz * h;
  return Math.sqrt(qx * qx + qy * qy + qz * qz) - (r1 + (r2 - r1) * h);
}
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

// primitive specs: [type, bone, group, k, ...params]   E = ellipsoid (cx,cy,cz, rx,ry,rz), C = cone (ax,ay,az, bx,by,bz, r1,r2)
// groups: core | armL | armR | legL | legR.  Sided entries use 's' for the sign of x and get mirrored.
function bodySpec(f) {
  const m = !f, P = [];
  const E = (bone, g, k, cx, cy, cz, rx, ry, rz) => P.push({ t: 'E', bone, g, k, p: [cx, cy, cz, rx, ry, rz] });
  const C = (bone, g, k, ax, ay, az, bx, by, bz, r1, r2) => P.push({ t: 'C', bone, g, k, p: [ax, ay, az, bx, by, bz, r1, r2] });
  // torso
  E('body', 'core', 0.03, 0, 0.008, -0.006, f ? 0.096 : 0.086, f ? 0.068 : 0.064, f ? 0.066 : 0.06);
  for (const s of [1, -1]) E('body', 'core', 0.03, s * 0.043, -0.022, -0.038, f ? 0.054 : 0.046, f ? 0.056 : 0.05, f ? 0.05 : 0.042);   // glutes
  E('spine', 'core', 0.04, 0, 0.042, 0.008, f ? 0.068 : 0.077, 0.072, f ? 0.054 : 0.057);                                            // waist / belly
  E('chest', 'core', 0.035, 0, 0.068, 0, f ? 0.084 : 0.097, f ? 0.092 : 0.1, f ? 0.06 : 0.066);                                        // ribcage
  E('chest', 'core', 0.03, 0, 0.055, -0.026, f ? 0.088 : 0.104, 0.08, 0.048);                                                          // back / lats
  C('chest', 'core', 0.03, -0.098, 0.145, -0.01, 0.098, 0.145, -0.01, f ? 0.033 : 0.04, f ? 0.033 : 0.04);                             // shoulder girdle
  for (const s of [1, -1]) C('chest', 'core', 0.025, 0, 0.168, -0.018, s * 0.092, 0.148, -0.01, f ? 0.03 : 0.036, f ? 0.028 : 0.034);  // trapezius
  if (m) for (const s of [1, -1]) E('chest', 'core', 0.02, s * 0.046, 0.094, 0.034, 0.05, 0.04, 0.034);                               // pecs
  else for (const s of [1, -1]) E('chest', 'core', 0.016, s * 0.043, 0.066, 0.044, 0.037, 0.036, 0.034);                              // bust
  C('neck', 'core', 0.022, 0, -0.01, -0.002, 0, 0.052, 0.008, f ? 0.028 : 0.033, f ? 0.026 : 0.031);
  // head
  E('head', 'core', 0.02, 0, 0.076, -0.006, f ? 0.044 : 0.046, f ? 0.057 : 0.059, f ? 0.053 : 0.055);                                  // cranium
  E('head', 'core', 0.025, 0, 0.05, 0.02, f ? 0.037 : 0.04, f ? 0.05 : 0.053, f ? 0.034 : 0.036);                                      // face
  E('head', 'core', 0.018, 0, 0.018, 0.028, f ? 0.024 : 0.031, f ? 0.019 : 0.023, f ? 0.02 : 0.023);                                   // jaw / chin
  C('head', 'core', 0.006, 0, 0.068, 0.051, 0, 0.049, 0.062, 0.0055, 0.0085);                                                          // nose
  C('head', 'core', 0.012, -0.02, 0.078, 0.047, 0.02, 0.078, 0.047, 0.008, 0.008);                                                     // brow
  for (const s of [1, -1]) E('head', 'core', 0.006, s * 0.046, 0.058, 0.002, 0.008, 0.016, 0.011);                                     // ears
  // arms
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const g = 'arm' + S;
    E('uarm' + S, g, 0.02, s * 0.006, -0.012, 0, f ? 0.031 : 0.039, f ? 0.04 : 0.047, f ? 0.031 : 0.039);                              // deltoid
    C('uarm' + S, g, 0.02, 0, -0.01, 0, 0, -0.178, 0, f ? 0.025 : 0.03, f ? 0.019 : 0.023);
    E('uarm' + S, g, 0.02, 0, -0.092, 0.008, f ? 0.021 : 0.027, 0.05, f ? 0.021 : 0.027);                                              // biceps
    E('farm' + S, g, 0.015, 0, -0.002, -0.004, f ? 0.02 : 0.024, 0.026, f ? 0.02 : 0.024);                                             // elbow
    C('farm' + S, g, 0.02, 0, -0.005, 0, 0, -0.136, 0, f ? 0.021 : 0.026, f ? 0.0135 : 0.016);
    E('farm' + S, g, 0.02, 0, -0.042, 0.004, f ? 0.022 : 0.028, 0.046, f ? 0.02 : 0.024);                                              // forearm muscle
    E('hand' + S, g, 0.012, 0, -0.034, 0.002, f ? 0.012 : 0.0135, f ? 0.034 : 0.037, f ? 0.027 : 0.03);                               // palm
    E('hand' + S, g, 0.012, 0, -0.076, -0.002, f ? 0.0095 : 0.0105, f ? 0.033 : 0.036, f ? 0.024 : 0.026);                            // fingers
    C('hand' + S, g, 0.008, -s * 0.002, -0.018, 0.024, -s * 0.007, -0.052, 0.034, 0.0095, 0.0068);                                    // thumb
  }
  // legs
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const g = 'leg' + S;
    C('thigh' + S, g, 0.03, s * 0.004, 0.01, -0.004, 0, -0.226, 0, f ? 0.056 : 0.051, f ? 0.031 : 0.032);
    E('thigh' + S, g, 0.03, 0, -0.088, 0.012, f ? 0.049 : 0.046, 0.086, f ? 0.043 : 0.041);                                           // quads
    E('shin' + S, g, 0.02, 0, 0, 0.006, f ? 0.03 : 0.033, 0.034, f ? 0.03 : 0.033);                                                    // knee
    C('shin' + S, g, 0.02, 0, 0, 0, 0, -0.232, 0, f ? 0.029 : 0.031, f ? 0.017 : 0.019);
    E('shin' + S, g, 0.025, 0, -0.072, -0.013, f ? 0.034 : 0.036, 0.072, f ? 0.032 : 0.034);                                          // calf
    C('foot' + S, g, 0.015, 0, 0.012, -0.002, 0, -0.018, -0.004, f ? 0.019 : 0.021, f ? 0.021 : 0.023);                               // ankle
    E('foot' + S, g, 0.015, 0, -0.021, -0.012, 0.021, 0.02, 0.024);                                                                     // heel
    E('foot' + S, g, 0.02, 0, -0.025, 0.046, f ? 0.024 : 0.027, f ? 0.016 : 0.017, f ? 0.064 : 0.069);                                 // foot
    E('foot' + S, g, 0.015, 0, -0.029, 0.1, f ? 0.025 : 0.028, 0.012, 0.026);                                                           // toes
  }
  return P;
}

// hair, in the head bone's frame
function hairSDF(style) {
  return (x, y, z) => {
    if (style === 'short') {
      const shell = smin(sdEllipsoid(x, y - 0.079, z + 0.006, 0.0495, 0.0625, 0.0585), sdEllipsoid(x, y - 0.115, z - 0.012, 0.036, 0.022, 0.036), 0.02);
      const line = (y - 0.07) - 0.5 * z + 0.25 * Math.abs(x);      // hairline high at the front and temples, low at the back
      return smax(shell, -line, 0.01);
    }
    if (style === 'buzz') {
      const shell = sdEllipsoid(x, y - 0.077, z + 0.005, 0.048, 0.061, 0.057);
      return smax(shell, -((y - 0.068) - 0.6 * z), 0.01);
    }
    // her lob: cap + shoulder-length fall, face cut out, side part volume
    const cap = sdEllipsoid(x, y - 0.079, z + 0.006, 0.054, 0.066, 0.062);
    const fall = sdEllipsoid(x, y - 0.025, z + 0.016, 0.062, 0.078, 0.052);
    let d = smin(cap, fall, 0.03);
    if (style === 'bun') d = smin(smax(cap, -((y - 0.07) - 0.5 * z), 0.01), sdEllipsoid(x, y - 0.065, z + 0.07, 0.03, 0.028, 0.026), 0.015);
    const face = sdEllipsoid(x, y - 0.04, z - 0.058, 0.04, 0.066, 0.055);
    d = smax(d, -face, 0.012);
    d = smax(d, -(y + 0.035), 0.01);                                  // ends just above the shoulders
    return d;
  };
}

// ---------------------------------------------------------------- surface nets
// sdf(x,y,z) -> distance.  Narrow band: a coarse pass decides where the fine grid needs real evaluations.
function surfaceNets(sdf, min, max, cell) {
  const nx = Math.ceil((max.x - min.x) / cell) + 1, ny = Math.ceil((max.y - min.y) / cell) + 1, nz = Math.ceil((max.z - min.z) / cell) + 1;
  const C = 4, cx = Math.ceil((nx - 1) / C) + 1, cy = Math.ceil((ny - 1) / C) + 1, cz = Math.ceil((nz - 1) / C) + 1;
  const coarse = new Float32Array(cx * cy * cz);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++)
    coarse[i + cx * (j + cy * k)] = sdf(min.x + i * C * cell, min.y + j * C * cell, min.z + k * C * cell);
  const band = C * cell * 1.9;
  const near = new Uint8Array(cx * cy * cz);   // coarse cell (i,j,k) is near the surface
  for (let k = 0; k < cz - 1; k++) for (let j = 0; j < cy - 1; j++) for (let i = 0; i < cx - 1; i++) {
    let mn = Infinity;
    for (let c = 0; c < 8; c++) mn = Math.min(mn, Math.abs(coarse[(i + (c & 1)) + cx * ((j + ((c >> 1) & 1)) + cy * (k + (c >> 2)))]));
    if (mn < band) near[i + cx * (j + cy * k)] = 1;
  }
  const v = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const ci = Math.min(cx - 2, (i / C) | 0), cj = Math.min(cy - 2, (j / C) | 0), ck = Math.min(cz - 2, (k / C) | 0);
    const id = i + nx * (j + ny * k);
    if (near[ci + cx * (cj + cy * ck)]) v[id] = sdf(min.x + i * cell, min.y + j * cell, min.z + k * cell);
    else v[id] = coarse[ci + cx * (cj + cy * ck)] > 0 ? 1 : -1;
  }
  // one vertex per sign-changing cell, at the mean of its edge crossings
  const cellVert = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const pos = [];
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const corner = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { const val = v[(i + (c & 1)) + nx * ((j + ((c >> 1) & 1)) + ny * (k + (c >> 2)))]; corner[c] = val; if (val < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of EDGES) {
      const va = corner[a], vb = corner[b];
      if ((va < 0) === (vb < 0)) continue;
      const t = va / (va - vb);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++;
    }
    cellVert[i + (nx - 1) * (j + (ny - 1) * k)] = pos.length / 3;
    pos.push(min.x + (i + sx / n) * cell, min.y + (j + sy / n) * cell, min.z + (k + sz / n) * cell);
  }
  // a quad for each sign-changing grid edge, joining the four cells around it
  const idx = [];
  const cv = (i, j, k) => cellVert[i + (nx - 1) * (j + (ny - 1) * k)];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = v[i + nx * (j + ny * k)] < 0;
    for (let axis = 0; axis < 3; axis++) {
      const i2 = i + (axis === 0), j2 = j + (axis === 1), k2 = k + (axis === 2);
      if (i2 >= nx || j2 >= ny || k2 >= nz) continue;
      const b = v[i2 + nx * (j2 + ny * k2)] < 0;
      if (a === b) continue;
      let q;
      if (axis === 0) q = [cv(i, j - 1, k - 1), cv(i, j, k - 1), cv(i, j, k), cv(i, j - 1, k)];
      else if (axis === 1) q = [cv(i - 1, j, k - 1), cv(i - 1, j, k), cv(i, j, k), cv(i, j, k - 1)];
      else q = [cv(i - 1, j - 1, k), cv(i, j - 1, k), cv(i, j, k), cv(i - 1, j, k)];
      if (q.some(x => x < 0)) continue;
      if (a) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  return { pos, idx };
}

// pull vertices onto the surface and take normals from the field's gradient
function refine(sdf, pos, eps) {
  const nrm = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    for (let it = 0; it < 2; it++) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2];
      const gx = sdf(x + eps, y, z) - sdf(x - eps, y, z), gy = sdf(x, y + eps, z) - sdf(x, y - eps, z), gz = sdf(x, y, z + eps) - sdf(x, y, z - eps);
      const gl = Math.hypot(gx, gy, gz) || 1, d = sdf(x, y, z);
      const nx = gx / gl, ny = gy / gl, nz = gz / gl;
      if (it === 0) { pos[i] -= nx * d; pos[i + 1] -= ny * d; pos[i + 2] -= nz * d; }
      else { nrm[i] = nx; nrm[i + 1] = ny; nrm[i + 2] = nz; }
    }
  }
  return nrm;
}

// ---------------------------------------------------------------- body mesh, built once per (build, height) and shared
const cache = new Map();
const BONE_NAMES = ['root', 'body', 'spine', 'chest', 'neck', 'head', 'uarmL', 'farmL', 'handL', 'uarmR', 'farmR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
export { BONE_NAMES };

// fig: a skeleton already in its bind pose (world matrices current).  Returns geometry with skinIndex/skinWeight and a 'zone' per vertex.
export function sculptBody(fig, key) {
  if (cache.has(key)) return cache.get(key);
  const H = fig.d.H, f = fig.d.build === 'f';
  const spec = bodySpec(f);
  // world -> bone-local inverse matrices (in H units)
  const inv = {}, boneIndex = {};
  BONE_NAMES.forEach((n, i) => { boneIndex[n] = i; inv[n] = new THREE.Matrix4().copy(fig.bones[n].matrixWorld).invert().elements; });
  const prims = spec.map(p => {
    const q = p.p.map(v => v * H), mw = fig.bones[p.bone].matrixWorld;
    let c, r;
    if (p.t === 'E') { c = new THREE.Vector3(q[0], q[1], q[2]); r = Math.max(q[3], q[4], q[5]); }
    else { const a = new THREE.Vector3(q[0], q[1], q[2]), b = new THREE.Vector3(q[3], q[4], q[5]); c = a.clone().add(b).multiplyScalar(0.5); r = a.distanceTo(b) / 2 + Math.max(q[6], q[7]); }
    c.applyMatrix4(mw);
    return { ...p, m: inv[p.bone], bi: boneIndex[p.bone], p: q, k: p.k * H, cx: c.x, cy: c.y, cz: c.z, r };
  });
  const lower = (p, x, y, z) => Math.hypot(x - p.cx, y - p.cy, z - p.cz) - p.r;
  const GROUPS = ['core', 'armL', 'armR', 'legL', 'legR'];
  const byGroup = GROUPS.map(g => prims.filter(p => p.g === g));
  const local = (m, x, y, z, out) => { out[0] = m[0] * x + m[4] * y + m[8] * z + m[12]; out[1] = m[1] * x + m[5] * y + m[9] * z + m[13]; out[2] = m[2] * x + m[6] * y + m[10] * z + m[14]; };
  const L = [0, 0, 0];
  const primD = (p, x, y, z) => {
    local(p.m, x, y, z, L); const q = p.p;
    return p.t === 'E' ? sdEllipsoid(L[0] - q[0], L[1] - q[1], L[2] - q[2], q[3], q[4], q[5]) : sdCone(L[0], L[1], L[2], q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]);
  };
  const groupD = (gi, x, y, z) => { let d = Infinity; for (const p of byGroup[gi]) { if (lower(p, x, y, z) > d + p.k) continue; d = smin(d, primD(p, x, y, z), p.k); } return d; };
  const kj = 0.022 * H;
  const sdf = (x, y, z) => {
    let core = groupD(0, x, y, z);
    core = smin(core, groupD(1, x, y, z), kj); core = smin(core, groupD(2, x, y, z), kj);
    return Math.min(smin(core, groupD(3, x, y, z), kj * 1.2), smin(core, groupD(4, x, y, z), kj * 1.2));
  };
  // bounds from the bones
  const box = new THREE.Box3();
  for (const n of BONE_NAMES) box.expandByPoint(fig.bones[n].getWorldPosition(new THREE.Vector3()));
  box.expandByScalar(0.16 * H);
  box.min.y = Math.max(box.min.y, -0.03 * H);
  const cell = 0.0058 * H;
  const { pos, idx } = surfaceNets(sdf, box.min, box.max, cell);
  const nrm = refine(sdf, pos, cell * 0.5);
  // skin weights from how close each bone's shapes are to the vertex
  const nv = pos.length / 3, skinIndex = new Uint16Array(nv * 4), skinWeight = new Float32Array(nv * 4), zone = new Uint8Array(nv * 2);
  const s = 0.014 * H, wb = new Float32Array(BONE_NAMES.length);
  const dominantLocal = [0, 0, 0];
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    wb.fill(0);
    let dmin = Infinity; const lb = prims.map(p => lower(p, x, y, z));
    for (let i = 0; i < prims.length; i++) if (lb[i] < dmin) { const d = primD(prims[i], x, y, z); if (d < dmin) dmin = d; }
    const ds = prims.map((p, i) => lb[i] - dmin > 6 * s ? Infinity : primD(p, x, y, z));
    // keep left/right limbs from pulling on each other at the crotch and armpits
    prims.forEach((p, i) => { const e = ds[i] - dmin; if (e < 6 * s) wb[p.bi] += Math.exp(-e / s); });
    const order = [...wb.keys()].sort((a, b) => wb[b] - wb[a]).slice(0, 4);
    let tot = 0; for (const b of order) tot += wb[b];
    order.forEach((b, j) => { skinIndex[v * 4 + j] = b; skinWeight[v * 4 + j] = wb[b] / tot; });
    let dom = BONE_NAMES[order[0]];
    if (dom === 'body' || dom === 'chest' || dom === 'root') dom = 'spine';      // the torso uses one frame so hems line up
    local(inv[dom], x, y, z, dominantLocal);
    const [za, zb, t] = zoneOf(dom, dominantLocal[0] / H, dominantLocal[1] / H, dominantLocal[2] / H, f);
    zone[v * 2] = za | (zb << 4); zone[v * 2 + 1] = Math.round(t * 255);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeight, 4));
  geo.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  geo.userData.zone = zone;
  geo.computeBoundingSphere();
  const out = { geo };
  cache.set(key, out);
  return out;
}

// clothing zones: 0 skin, 1 top, 2 bottom, 3 shoes, 4 brows, 5 lips.  Each vertex blends two zones (a -> b by t)
// across a narrow band, so hems come out smooth rather than stair-stepped.
export const ZONES = { skin: 0, top: 1, bottom: 2, shoes: 3, brows: 4, lips: 5 };
const W = 0.0035;
const step = (v, e) => Math.min(1, Math.max(0, (v - e) / (2 * W) + 0.5));   // 0 below the edge, 1 above
function zoneOf(bone, x, y, z, f) {
  switch (bone) {
    case 'head': {
      const ax = Math.abs(x);
      if (z > 0.04 && ax > 0.006 && ax < 0.032) {                                   // brows: a soft arch
        const by = 0.0815 + 0.004 * Math.sin((ax - 0.006) / 0.026 * Math.PI) - (ax - 0.006) * 0.08;
        const d = Math.abs(y - by);
        if (d < 0.0055) return [0, 4, Math.min(1, (0.0055 - d) / 0.003)];
      }
      if (z > 0.038 && ax < 0.017 && y > 0.022 && y < 0.037) {                      // lips
        const e = Math.min((0.017 - ax) / 0.004, (y - 0.022) / 0.003, (0.037 - y) / 0.003, 1);
        return [0, 5, Math.max(0, e) * 0.85];
      }
      return [0, 0, 0];
    }
    case 'neck': return [1, 0, step(y, f ? -0.006 : 0.004)];
    case 'spine': {
      // spine frame: waistband at y ~ 0.008, neckline at the top of the chest (~0.25 up)
      const waist = step(y, 0.006);
      if (waist < 1) return [2, 1, waist];
      if (f && z > 0) {                                                               // her scoop neckline
        const ny = 0.218 + Math.pow(Math.min(1, Math.abs(x) / 0.055), 2) * 0.04;
        const t = step(y, ny);
        if (t > 0) return [1, 0, t];
      }
      return [1, 1, 0];
    }
    case 'uarmL': case 'uarmR': return [0, 1, step(y, f ? -0.078 : -0.105)];
    case 'farmL': case 'farmR': case 'handL': case 'handR': return [0, 0, 0];
    case 'thighL': case 'thighR': case 'shinL': case 'shinR': return [2, 2, 0];
    case 'footL': case 'footR': return [3, 2, step(y, 0.004)];
  }
  return [1, 1, 0];
}

const hairCache = new Map();
export function sculptHair(H, style) {
  const key = style + '|' + H.toFixed(4);
  if (hairCache.has(key)) return hairCache.get(key);
  const base = hairSDF(style);
  const sdf = (x, y, z) => base(x / H, y / H, z / H) * H;
  const cell = 0.0042 * H;
  const { pos, idx } = surfaceNets(sdf, new THREE.Vector3(-0.08 * H, -0.06 * H, -0.11 * H), new THREE.Vector3(0.08 * H, 0.16 * H, 0.09 * H), cell);
  const nrm = refine(sdf, pos, cell * 0.5);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  geo.setIndex(idx);
  hairCache.set(key, geo);
  return geo;
}
