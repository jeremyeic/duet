// Duet app: browse, search, save, view in 3D, line it up in the camera.
import { POSES, CATEGORIES } from './poses/index.js';
import { createStage } from './stage.js';
import { preloadAvatars, LOOKS, SKIN_TONES, HAIR_COLORS } from './avatar.js';
import { mirrorPose, PEOPLE } from './rig.js';

const $ = s => document.querySelector(s);
const LS = { saved: 'duet.saved', people: 'duet.people', looks: 'duet.looks' };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let saved = new Set(load(LS.saved, []));
let people = load(LS.people, null) || { him: { name: PEOPLE.him.name, heightIn: PEOPLE.him.heightIn }, her: { name: PEOPLE.her.name, heightIn: PEOPLE.her.heightIn } };
let looks = load(LS.looks, null) || { v: 2, style: 'mannequin', him: {}, her: {} };
if (!looks.v) looks = { ...looks, v: 2, style: 'mannequin' };   // mannequin became the default look
const fullLooks = () => ({ him: { ...LOOKS.him, ...looks.him, style: looks.style }, her: { ...LOOKS.her, ...looks.her, style: looks.style } });
const personColor = id => looks.style === 'mannequin' ? fullPeople()[id].color : fullLooks()[id].top;
const STAGE = () => ({ avatar: 'sculpt', looks: fullLooks() });
const fullPeople = () => ({ him: { ...PEOPLE.him, ...people.him }, her: { ...PEOPLE.her, ...people.her } });
const ftin = n => `${Math.floor(n / 12)}′${n % 12}″`;
const CAT = Object.fromEntries(CATEGORIES);

const state = { cat: 'all', q: '', who: 'us', list: POSES, idx: -1, flip: false };
window.DUET = { state, POSES, drawNow: () => { drawDetailNow(); drawCamNow(); }, ghost: () => ghost };   // for tests

// ------------------------------------------------------------ thumbnails (one WebGL context for all of them)
let thumbStage = null;
const thumbCache = new Map();
const queue = [];
let pumping = false;
function thumbKey(p) { return p.id + '|' + people.him.heightIn + '|' + people.her.heightIn + '|' + JSON.stringify(looks); }
// cards only ask for a thumbnail once they come near the screen, so a long list doesn't render 300+ at once
const nearView = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { nearView.unobserve(e.target); const job = e.target._thumb; if (job) { e.target._thumb = null; queue.push(job); } }
  pump();
}, { rootMargin: '400px 0px' });
function requestThumb(p, img) {
  const k = thumbKey(p);
  if (thumbCache.has(k)) { setImg(img, thumbCache.get(k)); return; }
  img._thumb = { p, img, k }; nearView.observe(img);
}
function setImg(img, url) { img.src = url; img.onload = () => img.classList.add('ready'); }
function pump() {
  if (pumping) return; pumping = true;
  const step = () => {
    // cards on screen first
    let i = queue.findIndex(j => j.img.isConnected && inView(j.img)); if (i < 0) i = 0;
    const job = queue.splice(i, 1)[0];
    if (!job) { pumping = false; return; }
    if (job.img.isConnected) {
      if (!thumbCache.has(job.k)) {
        if (!thumbStage) { const cv = $('#thumb-canvas'); thumbStage = createStage(cv, { preserve: true, pixelRatio: 1, ...STAGE() }); thumbStage.setPeople(fullPeople()); thumbStage.resize(300 * 2, 380 * 2); }
        try {
          thumbStage.setPose(job.p);
          const v = job.p.view || {};
          thumbStage.frame(v.yaw ?? 15, v.pitch ?? 5, 30 / 38, 1.12);
          thumbStage.render();
          thumbCache.set(job.k, thumbStage.renderer.domElement.toDataURL('image/webp', 0.85));
        } catch (e) { console.error('thumb', job.p.id, e); thumbCache.set(job.k, ''); }
      }
      setImg(job.img, thumbCache.get(job.k));
    }
    requestAnimationFrame(() => setTimeout(step, 0));   // one thumbnail per frame, so scrolling and taps stay smooth
  };
  step();
}
function inView(el) { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; }

// ------------------------------------------------------------ home
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function matches(p, q) {
  if (!q) return true;
  const hay = norm([p.name, ...(p.tags || []), ...(p.cats || []).map(c => CAT[c] || c), ...(p.tips || [])].join(' '));
  return norm(q).split(/\s+/).filter(Boolean).every(w => hay.includes(w));
}
const whoOf = p => p.him && p.her ? 'us' : p.him ? 'him' : 'her';
const inWho = p => whoOf(p) === state.who;
function filtered() {
  return POSES.filter(p => inWho(p) && (state.cat === 'all' || (state.cat === 'saved' ? saved.has(p.id) : p.cats.includes(state.cat))) && matches(p, state.q));
}
function renderChips() {
  const pool = POSES.filter(p => inWho(p) && matches(p, state.q));
  const counts = {}; for (const p of pool) for (const c of p.cats) counts[c] = (counts[c] || 0) + 1;
  const all = pool.length, sv = pool.filter(p => saved.has(p.id)).length;
  if (state.cat !== 'all' && state.cat !== 'saved' && !counts[state.cat]) state.cat = 'all';
  const chip = (id, label, n, extra = '') => `<button class="chip${state.cat === id ? ' on' : ''}" data-cat="${id}">${extra}${label} <small>${n}</small></button>`;
  $('#chips').innerHTML = chip('all', 'All', all) + chip('saved', 'Saved', sv, '<span class="h">♥</span>') +
    CATEGORIES.filter(([id]) => counts[id]).map(([id, l]) => chip(id, l, counts[id])).join('');
}
const HEART = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
function renderGrid() {
  state.list = filtered();
  const grid = $('#grid');
  grid.innerHTML = '';
  state.list.forEach((p, i) => {
    const b = document.createElement('div');
    b.className = 'card'; b.dataset.id = p.id; b.setAttribute('role', 'button'); b.tabIndex = 0; b.style.animationDelay = Math.min(i, 12) * 25 + 'ms';
    b.innerHTML = `<img alt=""><span class="ct">${CAT[p.cats[0]] || ''}</span><span class="nm">${p.name}</span><button class="heart${saved.has(p.id) ? ' on' : ''}" aria-label="Save ${p.name}">${HEART}</button>`;
    grid.appendChild(b);
    requestThumb(p, b.querySelector('img'));
  });
  $('#empty').hidden = state.list.length > 0;
  if (state.cat === 'saved' && !state.list.length) $('#empty').textContent = 'Tap the ♥ on a pose to save it here - your shot list for the day.';
  else $('#empty').textContent = 'No poses match. Try another word.';
  renderChips();
}
function renderSub() {
  const P = fullPeople();
  const nUs = POSES.filter(p => whoOf(p) === 'us').length, nSolo = POSES.length - nUs;
  $('#sub').innerHTML = `${nUs} couple poses${nSolo ? ` and ${nSolo} solo` : ''}, built for <b>${P.him.name}</b> (${ftin(P.him.heightIn)}) and <b>${P.her.name}</b> (${ftin(P.her.heightIn)}).`;
  $('#seg').innerHTML = [['us', 'Together'], ['him', P.him.name], ['her', P.her.name]].filter(([w]) => POSES.some(p => whoOf(p) === w))
    .map(([w, l]) => `<button data-who="${w}" class="${state.who === w ? 'on' : ''}">${w === 'us' ? '' : `<i style="background:${personColor(w)}"></i>`}${l}</button>`).join('');
}
function toggleSave(id) {
  saved.has(id) ? saved.delete(id) : saved.add(id); save(LS.saved, [...saved]);
  document.querySelectorAll(`.card[data-id="${id}"] .heart`).forEach(h => h.classList.toggle('on', saved.has(id)));
  if (state.idx >= 0 && currentPose()?.id === id) $('#d-save').classList.toggle('on', saved.has(id));
  renderChips();
  if (state.cat === 'saved' && $('#detail').hidden) renderGrid();
}

$('#seg').addEventListener('click', e => { const b = e.target.closest('[data-who]'); if (!b) return; state.who = b.dataset.who; state.cat = 'all'; renderSub(); renderGrid(); });
$('#q').addEventListener('input', e => { state.q = e.target.value.trim(); renderGrid(); });
$('#chips').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; state.cat = c.dataset.cat; renderGrid(); c.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' }); });
$('#grid').addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  if (e.target.closest('.heart')) { toggleSave(card.dataset.id); return; }
  openDetail(state.list.findIndex(p => p.id === card.dataset.id));
});
$('#grid').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.closest('.card')?.click(); });
$('#btn-random').addEventListener('click', () => { const l = state.list.length ? state.list : POSES; openDetail(Math.floor(Math.random() * l.length), l); });

// ------------------------------------------------------------ detail viewer
let dStage = null;
const view = { yaw: 15, pitch: 5, zoom: 1 };
const ANGLES = { front: [0, 4], three: [32, 6], side: [90, 4], above: [20, 55] };
function currentPose() { const p = state.list[state.idx]; if (!p) return null; return state.flip ? mirrorPose(p) : p; }
function openDetail(i, list) {
  if (list) state.list = list;
  if (i < 0 || !state.list[i]) return;
  state.idx = i;
  const p = state.list[i];
  $('#detail').hidden = false; document.body.style.overflow = 'hidden';
  if (!dStage) { dStage = createStage($('#d-canvas'), STAGE()); dStage.setPeople(fullPeople()); }
  const v = p.view || {}; view.yaw = v.yaw ?? 15; view.pitch = v.pitch ?? 5; view.zoom = 1;
  dStage.setPose(currentPose());
  $('#d-name').textContent = p.name;
  $('#d-cats').innerHTML = p.cats.map(c => `<span>${CAT[c] || c}</span>`).join('');
  $('#d-tips').innerHTML = (p.tips || []).map(t => `<li>${t}</li>`).join('');
  $('#d-tags').innerHTML = (p.tags || []).map(t => `<button data-tag="${t}">#${t}</button>`).join('');
  $('#d-save').classList.toggle('on', saved.has(p.id));
  const P = fullPeople();
  $('#legend').innerHTML = ['him', 'her'].filter(id => p[id]).map(id => `<span><i style="background:${personColor(id)}"></i>${P[id].name} · ${ftin(P[id].heightIn)}</span>`).join('');
  markAngle(); sizeDetail(); drawDetail();
  $('#detail').scrollTop = 0;
  history.replaceState(null, '', '#' + p.id);
}
function closeDetail() { $('#detail').hidden = true; document.body.style.overflow = ''; state.idx = -1; history.replaceState(null, '', location.pathname + location.search); if (state.cat === 'saved') renderGrid(); }
function sizeDetail() { const c = $('#viewer'); dStage.resize(c.clientWidth, c.clientHeight); }
let raf = 0;
function drawDetail() {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; drawDetailNow(); });
}
function drawDetailNow() { if (!dStage || $('#detail').hidden) return; const c = $('#viewer'); dStage.frame(view.yaw, view.pitch, c.clientWidth / c.clientHeight, 1.08, view.zoom); dStage.render(); }
function markAngle() {
  for (const b of document.querySelectorAll('#angles button')) { const [y, pi] = ANGLES[b.dataset.a]; b.classList.toggle('on', Math.abs(((view.yaw - y) % 360 + 540) % 360 - 180) < 4 && Math.abs(view.pitch - pi) < 4); }
}
$('#angles').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const [y, pi] = ANGLES[b.dataset.a]; animateView(y, pi);
});
function animateView(y, pi) {
  const y0 = view.yaw, p0 = view.pitch, dy = ((y - y0) % 360 + 540) % 360 - 180, t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - k, 3); view.yaw = y0 + dy * e; view.pitch = p0 + (pi - p0) * e; drawDetail(); if (k < 1) requestAnimationFrame(tick); else markAngle(); };
  requestAnimationFrame(tick);
}
// drag to orbit, pinch to zoom, double-tap to reset
(() => {
  const el = $('#viewer'), pts = new Map(); let last = null, pinch = 0, lastTap = 0, moved = 0;
  el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) view.zoom = Math.min(3, Math.max(0.7, view.zoom * d / pinch)); pinch = d; moved = 99; drawDetail(); return; }
    const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
    view.yaw -= dx * 0.45; view.pitch = Math.min(80, Math.max(-10, view.pitch + dy * 0.3)); drawDetail(); $('#d-hint').style.opacity = 0;
  });
  const up = e => { pts.delete(e.pointerId); pinch = 0; markAngle(); if (moved < 6 && e.type === 'pointerup') { const t = performance.now(); if (t - lastTap < 320) { const v = currentPose().view || {}; view.zoom = 1; animateView(v.yaw ?? 15, v.pitch ?? 5); } lastTap = t; } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { e.preventDefault(); view.zoom = Math.min(3, Math.max(0.7, view.zoom * Math.exp(-e.deltaY * 0.002))); drawDetail(); }, { passive: false });
})();
function step(d) { const n = state.list.length; if (!n) return; openDetail((state.idx + d + n) % n); }
$('#d-prev').addEventListener('click', () => step(-1));
$('#d-next').addEventListener('click', () => step(1));
$('#d-back').addEventListener('click', closeDetail);
$('#d-save').addEventListener('click', () => toggleSave(state.list[state.idx].id));
$('#d-flip').addEventListener('click', () => { state.flip = !state.flip; view.yaw = -view.yaw; dStage.setPose(currentPose()); drawDetail(); $('#d-flip').classList.toggle('on', state.flip); });
$('#d-tags').addEventListener('click', e => { const t = e.target.closest('[data-tag]'); if (!t) return; closeDetail(); state.cat = 'all'; state.q = t.dataset.tag; $('#q').value = state.q; renderGrid(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
$('#d-camera').addEventListener('click', openCamera);
addEventListener('resize', () => { if (dStage && !$('#detail').hidden) { sizeDetail(); drawDetail(); } if (!$('#cam').hidden) sizeCam(); });
addEventListener('keydown', e => {
  if (!$('#cam').hidden) { if (e.key === 'Escape') closeCamera(); return; }
  if ($('#detail').hidden) return;
  if (e.key === 'Escape') closeDetail(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
});
// swipe left/right on the info area to move between poses
(() => { let x0 = null, y0 = 0; const el = $('#detail .info');
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
})();

// ------------------------------------------------------------ camera: ghost the pose over the live viewfinder
let cStage = null, stream = null, facing = 'environment';
const ghost = { x: 0, y: 0, scale: 1, yaw: 0, opacity: 0.55 };
async function openCamera() {
  $('#cam').hidden = false;
  if (!cStage) { cStage = createStage($('#cam-canvas'), { shadows: false, ...STAGE() }); cStage.setPeople(fullPeople()); }
  const v = currentPose().view || {};
  Object.assign(ghost, { x: 0, y: 0.08, scale: 0.72, yaw: v.yaw ?? 15 });
  setCamPose(); sizeCam();
  $('#cam-help').style.opacity = 1; setTimeout(() => ($('#cam-help').style.opacity = 0), 4500);
  await startStream();
}
async function startStream() {
  stopStream();
  const msg = $('#cam-msg'); msg.hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) { msg.textContent = 'This browser can’t open the camera here. Open Duet from its https address (or the home-screen app) to use it.'; msg.hidden = false; return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 4032 }, height: { ideal: 3024 } }, audio: false });
    const vid = $('#cam-video'); vid.srcObject = stream; vid.classList.toggle('mirror', facing === 'user'); await vid.play().catch(() => {});
    setupZoom();
  } catch (e) { msg.textContent = 'Camera unavailable (' + (e.name || 'blocked') + '). Allow camera access for this site, then try again.'; msg.hidden = false; }
}
function stopStream() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
function closeCamera() { stopStream(); $('#cam').hidden = true; }
function setCamPose() { cStage.setPose(currentPose()); cStage.setGhost(true); $('#cam-canvas').style.opacity = ghost.opacity; $('#cam-name').textContent = state.list[state.idx].name; drawCam(); }
function sizeCam() { cStage.resize(innerWidth, innerHeight); drawCam(); }
let craf = 0;
function drawCam() {
  if (craf) return;
  craf = requestAnimationFrame(() => { craf = 0; drawCamNow(); });
}
function drawCamNow() {
    if ($('#cam').hidden) return;
    const asp = innerWidth / innerHeight;
    cStage.frame(ghost.yaw, 4, asp, 1.25, ghost.scale);
    // slide the view so the ghost sits where it was dragged
    const cam = cStage.camera; cam.setViewOffset(innerWidth, innerHeight, -ghost.x * innerWidth, -ghost.y * innerHeight, innerWidth, innerHeight);
    cStage.render(); cam.clearViewOffset();
}
(() => {
  const el = $('#cam'), pts = new Map(); let pinch = null;
  const two = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), ang: Math.atan2(b[1] - a[1], b[0] - a[0]), cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2 }; };
  el.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) pinch = two(); });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2 && pinch) { const t = two(); ghost.scale = Math.min(4, Math.max(0.3, ghost.scale * t.d / pinch.d)); ghost.yaw -= (t.ang - pinch.ang) * 180 / Math.PI; ghost.x += (t.cx - pinch.cx) / innerWidth; ghost.y += (t.cy - pinch.cy) / innerHeight; pinch = t; }
    else if (pts.size === 1) { ghost.x += (e.clientX - prev[0]) / innerWidth; ghost.y += (e.clientY - prev[1]) / innerHeight; }
    drawCam();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
})();
$('#cam-close').addEventListener('click', closeCamera);
$('#cam-switch').addEventListener('click', () => { facing = facing === 'environment' ? 'user' : 'environment'; startStream(); });
$('#cam-fade').addEventListener('click', () => { ghost.opacity = ghost.opacity > 0.4 ? 0.25 : ghost.opacity > 0.1 ? 0 : 0.55; $('#cam-canvas').style.opacity = ghost.opacity; $('#cam-fade').textContent = ghost.opacity ? 'Outline' : 'Hidden'; drawCam(); });
$('#cam-flip').addEventListener('click', () => { state.flip = !state.flip; ghost.yaw = -ghost.yaw; setCamPose(); });
$('#cam-prev').addEventListener('click', () => { step(-1); setCamPose(); });
$('#cam-next').addEventListener('click', () => { step(1); setCamPose(); });
// zoom, where the browser exposes it on the camera track
let zoomSteps = [], zoomAt = 0;
function setupZoom() {
  const t = stream?.getVideoTracks()[0], caps = t?.getCapabilities?.() || {};
  const btn = $('#cam-zoom');
  if (!caps.zoom) { btn.hidden = true; return; }
  zoomSteps = [caps.zoom.min, 1, 2, 3, 5].filter((z, i, a) => z >= caps.zoom.min && z <= caps.zoom.max && a.indexOf(z) === i).sort((a, b) => a - b);
  zoomAt = Math.max(0, zoomSteps.indexOf(1)); btn.hidden = zoomSteps.length < 2; btn.textContent = zoomSteps[zoomAt] + '×';
}
$('#cam-zoom').addEventListener('click', async () => {
  zoomAt = (zoomAt + 1) % zoomSteps.length; const z = zoomSteps[zoomAt];
  try { await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ zoom: z }] }); $('#cam-zoom').textContent = (+z.toFixed(1)) + '×'; } catch {}
});
const TIMERS = [0, 3, 10];
let timer = 0, shooting = false;
const shots = [];
$('#cam-timer').addEventListener('click', () => { timer = TIMERS[(TIMERS.indexOf(timer) + 1) % TIMERS.length]; $('#cam-timer').textContent = '⏱ ' + (timer ? timer + 's ×3' : 'Off'); $('#cam-timer').classList.toggle('on', !!timer); });
$('#cam-grid').addEventListener('click', () => { const g = $('#cam-gridlines'); g.hidden = !g.hidden; $('#cam-grid').classList.toggle('on', !g.hidden); });
async function grab() {
  const vid = $('#cam-video'); if (!stream || !vid.videoWidth) return;
  const c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight;
  const g = c.getContext('2d'); if (facing === 'user') { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(vid, 0, 0);
  const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 400);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
  const file = new File([blob], `duet-${state.list[state.idx].id}-${Date.now()}.jpg`, { type: 'image/jpeg' });
  shots.push(file);
  const a = $('#cam-last'); if (a.href) URL.revokeObjectURL(a.href);
  a.href = URL.createObjectURL(blob); a.download = file.name; a.querySelector('img').src = a.href; a.hidden = false;
  $('#cam-n').textContent = shots.length > 1 ? shots.length : '';
}
$('#cam-last').addEventListener('click', async ev => {
  // share every photo from this session (Save Image on iPhone puts them in Photos)
  if (navigator.canShare?.({ files: shots })) { ev.preventDefault(); try { await navigator.share({ files: shots }); } catch {} }
});
const wait = ms => new Promise(r => setTimeout(r, ms));
$('#cam-snap').addEventListener('click', async () => {
  if (shooting) return;
  if (!timer) { grab(); return; }
  shooting = true; const n = $('#cam-count');
  for (let t = timer; t > 0; t--) { n.textContent = t; n.hidden = false; await wait(1000); if ($('#cam').hidden) { n.hidden = true; shooting = false; return; } }
  n.hidden = true;
  for (let i = 0; i < 3; i++) { await grab(); await wait(700); }
  shooting = false;
});

// ------------------------------------------------------------ settings
function openSettings() {
  const P = fullPeople();
  for (const row of document.querySelectorAll('.person')) {
    const id = row.dataset.id, ft = row.querySelector('.ft'), inch = row.querySelector('.in');
    ft.innerHTML = [4, 5, 6, 7].map(f => `<option value="${f}">${f} ft</option>`).join('');
    inch.innerHTML = [...Array(12).keys()].map(i => `<option value="${i}">${i} in</option>`).join('');
    ft.value = Math.floor(P[id].heightIn / 12); inch.value = P[id].heightIn % 12;
    row.querySelector('.nm').value = P[id].name; row.querySelector('.dot').style.background = personColor(id);
  }
  renderLookEditor();
  $('#settings').hidden = false;
}
function applySettings() {
  for (const row of document.querySelectorAll('.person')) {
    const id = row.dataset.id;
    people[id] = { name: row.querySelector('.nm').value.trim() || PEOPLE[id].name, heightIn: +row.querySelector('.ft').value * 12 + +row.querySelector('.in').value };
  }
  save(LS.people, people); save(LS.looks, looks);
  for (const s of [thumbStage, dStage, cStage]) { s?.setLooks(fullLooks()); s?.setPeople(fullPeople()); }
  $('#settings').hidden = true; renderSub(); renderGrid();
}
const TOPS = ['#6f98a3', '#b4563f', '#2f5246', '#e9e2d6', '#2a2d36', '#c9a24a', '#7b5ea7', '#d98fa0', '#4f6e93'];
const HAIR_STYLES = { him: [['short', 'Short'], ['buzz', 'Buzz']], her: [['lob', 'Shoulder length'], ['bun', 'Bun']] };
function renderLookEditor() {
  const L = fullLooks();
  for (const box of document.querySelectorAll('.looks')) {
    const id = box.dataset.id;
    const sw = (k, list) => `<div class="sw-row" data-k="${k}"><span>${k === 'top' ? 'Top' : k === 'skin' ? 'Skin' : 'Hair'}</span>${list.map(c => `<button class="sw${L[id][k] === c ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="${k} ${c}"></button>`).join('')}</div>`;
    box.innerHTML = sw('skin', SKIN_TONES) + sw('hair', HAIR_COLORS) + sw('top', TOPS) +
      `<div class="sw-row"><span>Style</span><select class="hs">${HAIR_STYLES[id].map(([v, l]) => `<option value="${v}"${L[id].hairStyle === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>`;
  }
  for (const b of document.querySelectorAll('#s-style button')) b.classList.toggle('on', b.dataset.style === looks.style);
}
$('#settings').addEventListener('click', e => {
  const b = e.target.closest('.sw'); if (b) { const id = b.closest('.looks').dataset.id, k = b.closest('.sw-row').dataset.k; looks[id] = { ...looks[id], [k]: b.dataset.c }; renderLookEditor(); return; }
  const st = e.target.closest('#s-style button'); if (st) { looks.style = st.dataset.style; renderLookEditor(); }
});
$('#settings').addEventListener('change', e => { if (e.target.matches('.hs')) { const id = e.target.closest('.looks').dataset.id; looks[id] = { ...looks[id], hairStyle: e.target.value }; } });
$('#btn-settings').addEventListener('click', openSettings);
$('#s-close').addEventListener('click', () => ($('#settings').hidden = true));
$('#s-done').addEventListener('click', applySettings);
$('#s-reset').addEventListener('click', () => { localStorage.removeItem(LS.people); localStorage.removeItem(LS.looks); looks = { v: 2, style: 'mannequin', him: {}, her: {} }; people = { him: { name: PEOPLE.him.name, heightIn: PEOPLE.him.heightIn }, her: { name: PEOPLE.her.name, heightIn: PEOPLE.her.heightIn } }; openSettings(); });

// ------------------------------------------------------------ boot
await preloadAvatars();
renderSub(); renderGrid();
const hash = decodeURIComponent(location.hash.slice(1));
if (hash) { const hp = POSES.find(p => p.id === hash); if (hp) { state.who = whoOf(hp); renderSub(); renderGrid(); openDetail(state.list.findIndex(p => p.id === hash)); } }
if ('serviceWorker' in navigator && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
