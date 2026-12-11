// One scene, two mannequins, simple props.  Renders into a canvas (the detail viewer, the camera overlay)
// or into thumbnails (one shared WebGL context for the whole grid - iPhone caps contexts).
import * as THREE from '../three.module.min.js';
import { buildMannequin } from './mannequin.js';
import { buildAvatar } from './avatar.js';
import { applyPose, PEOPLE, figureBounds } from './rig.js';

const PROP_MAT = new THREE.MeshStandardMaterial({ color: '#efe6da', roughness: 0.85 });
const PROP_MAT2 = new THREE.MeshStandardMaterial({ color: '#d9cbb8', roughness: 0.9 });

function buildProp(p) {
  const g = new THREE.Group(), w = p.w ?? 1.2, dd = p.d ?? 0.42, h = p.h ?? 0.45;
  const box = (sx, sy, sz, x, y, z, m = PROP_MAT) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  if (p.type === 'bench') {
    box(w, 0.05, dd, 0, h - 0.025, 0);
    for (const sx of [-1, 1]) box(0.06, h - 0.05, dd * 0.8, sx * (w / 2 - 0.08), (h - 0.05) / 2, 0, PROP_MAT2);
    if (p.back) box(w, 0.42, 0.05, 0, h + 0.21, -dd / 2 + 0.025);
  } else if (p.type === 'wall') {
    box(w || 3, p.h ?? 2.4, 0.12, 0, (p.h ?? 2.4) / 2, 0, PROP_MAT2);
  } else if (p.type === 'rail') {
    box(w, 0.06, 0.08, 0, h, 0); for (const sx of [-1, 0, 1]) box(0.05, h, 0.05, sx * (w / 2 - 0.05), h / 2, 0, PROP_MAT2);
  } else if (p.type === 'blanket') {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, dd), new THREE.MeshStandardMaterial({ color: '#cfd8c6', roughness: 1 })); o.position.y = 0.006; o.receiveShadow = true; g.add(o);
  } else { // box / step / stool
    box(w, h, dd, 0, h / 2, 0);
  }
  g.position.set(p.x || 0, 0, p.z || 0); g.rotation.y = (p.yaw || 0) * Math.PI / 180;
  return g;
}

// a soft photo-studio environment (warm gradient + two softboxes) so satin surfaces get gentle highlights
let envCache = null;
function studioEnv(renderer) {
  if (envCache) return envCache;
  const env = new THREE.Scene();
  const sky = new THREE.SphereGeometry(10, 32, 16), col = [], pos = sky.getAttribute('position');
  const top = new THREE.Color('#fffaf4'), bot = new THREE.Color('#a8988a'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { c.copy(bot).lerp(top, THREE.MathUtils.smoothstep(pos.getY(i), -6, 8)); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  env.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [x, y, z, w, h, k] of [[5, 5, 6, 5, 4, 3.2], [-6, 3, -4, 3, 5, 1.6]]) {
    const box = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(k), side: THREE.DoubleSide }));
    box.position.set(x, y, z); box.lookAt(0, 1, 0); env.add(box);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  envCache = pm.fromScene(env, 0.04).texture; pm.dispose();
  return envCache;
}

export function createStage(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve });
  renderer.setPixelRatio(opts.pixelRatio || Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = opts.shadows !== false; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov || 30, 1, 0.05, 60);
  scene.environment = studioEnv(renderer); scene.environmentIntensity = 0.4;
  scene.add(new THREE.HemisphereLight('#fff8f0', '#a8968a', 0.9));
  const key = new THREE.DirectionalLight('#fff4e8', 2.2); key.position.set(2.5, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 15 }); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#ffe9df', 1.1); rim.position.set(-3, 3, -4); scene.add(rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  let people = { him: { ...PEOPLE.him }, her: { ...PEOPLE.her } };
  let figs = {};
  let looks = opts.looks || { him: {}, her: {} };
  const propGroup = new THREE.Group(); scene.add(propGroup);
  function build() {
    for (const id in figs) scene.remove(figs[id].object || figs[id].root);
    figs = {};
    for (const id of ['him', 'her']) {
      figs[id] = opts.avatar === 'sculpt' ? buildAvatar(people[id], looks[id]) : buildMannequin(people[id]);
      scene.add(figs[id].object || figs[id].root);
    }
  }
  build();

  let current = null;
  const stage = {
    renderer, scene, camera, get figs() { return figs; },
    setLooks(l) { looks = l; for (const id in figs) figs[id].setLook?.(l[id] || {}); },
    setPeople(p) { people = { him: { ...PEOPLE.him, ...p.him }, her: { ...PEOPLE.her, ...p.her } }; build(); if (current) stage.setPose(current); },
    // camera overlay: no floor shadow (the canvas itself is faded with CSS, so no see-through joints)
    setGhost(on) { ground.visible = !on; },
    setPose(pose) {
      current = pose;
      for (const id of ['him', 'her']) (figs[id].object || figs[id].root).visible = !!pose[id];
      applyPose(figs, pose);
      propGroup.clear();
      for (const p of pose.props || []) propGroup.add(buildProp(p));
      scene.updateMatrixWorld(true);
    },
    // bounding box of what's on stage
    bounds() {
      const b = new THREE.Box3();
      for (const id in figs) if ((figs[id].object || figs[id].root).visible) figureBounds(figs[id], b);
      for (const c of propGroup.children) if (c.userData.frame !== false) b.expandByObject(c);
      return b;
    },
    // place the camera at yaw/pitch (deg) around the scene so it fills the frame
    frame(yaw = 20, pitch = 6, aspect = 1, pad = 1.1, zoom = 1) {
      const b = stage.bounds(), c = b.getCenter(new THREE.Vector3());
      camera.aspect = aspect;
      const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
      const fwd = new THREE.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));   // from center toward the camera
      const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), fwd).normalize();
      const up = new THREE.Vector3().crossVectors(fwd, right).normalize();
      let w = 0, h = 0, dep = 0;
      for (let i = 0; i < 8; i++) {
        const q = new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c);
        w = Math.max(w, Math.abs(q.dot(right))); h = Math.max(h, Math.abs(q.dot(up))); dep = Math.max(dep, q.dot(fwd));
      }
      const vf = camera.fov * Math.PI / 360, hf = Math.atan(Math.tan(vf) * aspect);
      const dist = (Math.max(h / Math.tan(vf), w / Math.tan(hf)) * pad + dep) / zoom;
      camera.position.copy(c).addScaledVector(fwd, dist);
      camera.near = Math.max(0.05, dist - 6); camera.far = dist + 8;
      camera.lookAt(c); camera.updateProjectionMatrix();
      return { center: c, dist };
    },
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    render() { renderer.render(scene, camera); },
  };
  return stage;
}
