// Seed poses that also serve as worked examples of the pose format (see POSES.md).
export default [
  {
    id: 'side-by-side', name: 'Side by Side', cats: ['standing', 'classic'], tags: ['easy', 'casual', 'smile', 'first pose'],
    view: { yaw: 0, pitch: 4 },
    tips: ['Stand hip to hip, not shoulder to shoulder - she tucks slightly in front of him.', 'Her far knee softly bent toward him keeps it relaxed.', 'Shoot at chest height.'],
    him: { x: -0.2, z: -0.03, yaw: 10, armL: { to: 'her.shoulderL', pole: [0.1, 0.4, -1] }, armR: { el: 6, bend: 18 }, head: { turn: 8, tilt: 5 }, legL: { side: 4 }, legR: { side: 3 } },
    her: { x: 0.18, z: 0.04, yaw: -12, spine: { side: -3 }, armR: { to: 'him.waistBackL', pole: [0.3, -1, -0.6] }, armL: { el: 10, az: 40, bend: 70 }, head: { tilt: -9, turn: -4 }, legL: { fwd: 8, knee: 14, side: 2 }, legR: { side: 3 } },
  },
  {
    id: 'forehead-touch', name: 'Forehead Touch', cats: ['close', 'romantic'], tags: ['intimate', 'quiet', 'eyes closed', 'soft'],
    view: { yaw: 25, pitch: 2 },
    tips: ['He leans in from the hips, she lifts her chin a little.', 'Eyes closed reads softer than eyes open.', 'Shoot from the side so you see both profiles.'],
    him: { x: -0.21, yaw: 90, spine: { bend: 10 }, head: { look: 'her.forehead' }, armL: { to: 'her.waistR' }, armR: { to: 'her.waistL' }, legL: { side: 3 }, legR: { side: 3, fwd: -6 } },
    her: { x: 0.19, yaw: -90, head: { look: 'him.lips' }, armL: { to: 'him.chest', off: [0, 0, 0.07], pole: [0.2, -1, -0.2] }, armR: { to: 'him.chest', off: [0, 0, -0.07], pole: [0.2, -1, -0.2] }, legL: { fwd: 6, knee: 10 } },
  },
  {
    id: 'back-hug', name: 'Back Hug', cats: ['close', 'standing'], tags: ['cozy', 'smile', 'easy', 'warm'],
    view: { yaw: 15, pitch: 4 },
    tips: ['He stands right behind her and wraps both arms around her waist.', 'She rests her hands on his forearms.', 'His cheek near her temple - both look at the camera, or both close their eyes.'],
    him: { x: 0.04, z: -0.2, yaw: 0, spine: { bend: 8 }, head: { turn: 15, tilt: -8, nod: 10 }, armL: { to: 'her.belly', off: [0.02, 0, 0.01], pole: [0.5, -0.4, -0.4] }, armR: { to: 'her.belly', off: [-0.04, 0.03, 0.01], pole: [0.5, -0.4, -0.4] }, legL: { side: 5 }, legR: { side: 5 } },
    her: { x: 0, z: 0, yaw: 0, head: { tilt: 8, turn: 6 }, armL: { to: 'him.forearmL', pole: [0.6, -1, -0.2] }, armR: { to: 'him.forearmR', pole: [0.6, -1, -0.2] }, legL: { fwd: 8, knee: 12 }, legR: { side: 3 } },
  },
  {
    id: 'hand-in-hand-walk', name: 'Hand in Hand', cats: ['walking', 'candid'], tags: ['movement', 'casual', 'street', 'laugh'],
    view: { yaw: 20, pitch: 3 },
    tips: ['Actually walk - slowly - and take a burst of shots.', 'Step with the same foot at the same time.', 'Look at each other, not the camera.'],
    him: { x: -0.3, yaw: 0, head: { look: 'her.face' }, legL: { fwd: 20, knee: 6 }, legR: { fwd: -14, knee: 22, foot: 20 }, armL: { to: 'her.handR', pole: [0.2, -1, 0.2] }, armR: { el: 16, az: 90, bend: 25 } },
    her: { x: 0.28, yaw: 0, head: { look: 'him.face' }, legL: { fwd: 20, knee: 6 }, legR: { fwd: -14, knee: 22, foot: 25 }, armR: { el: 24, az: 5, bend: 10 }, armL: { el: 14, az: 90, bend: 25 } },
  },
  {
    id: 'bench-lean', name: 'Bench Lean', cats: ['sitting', 'romantic'], tags: ['park', 'cozy', 'calm', 'head on shoulder'],
    view: { yaw: 10, pitch: 6 },
    props: [{ type: 'bench', x: 0, z: -0.12, w: 1.4, d: 0.44, h: 0.45, back: true }],
    tips: ['Sit close enough that your hips touch.', 'She rests her head on his shoulder; he leans his head on hers.', 'Get low - shoot from seat height.'],
    him: { x: -0.2, z: 0, seat: 0.45, legL: { fwd: 80, knee: 46, side: 4, foot: 34 }, legR: { fwd: 76, knee: 40, side: 6, foot: 36 }, armL: { to: 'her.shoulderL', pole: [0.1, 0.4, -1] }, armR: { to: 'self.lapR', pole: [0.4, -1, 0] }, head: { tilt: 12, turn: 8 } },
    her: { x: 0.17, z: 0.02, seat: 0.45, spine: { side: -12 }, head: { tilt: -18, turn: -6, nod: 6 }, legL: { fwd: 84, knee: 78, side: -4, foot: 6 }, legR: { fwd: 82, knee: 74, foot: 8 }, armL: { to: 'self.lapR', pole: [0.4, -1, 0.2] }, armR: { to: 'self.lapR', off: [0.05, 0, 0.02], pole: [0.4, -1, 0.2] } },
  },
];
