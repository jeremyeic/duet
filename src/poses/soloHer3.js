// Solo poses for her (5'8"), batch 3: everyday Instagram shots.  Only a `her` figure; anchors are `self.` only.  Format: see POSES.md.
// `local` turns a body-relative offset (x = her left, y = up, z = her front) into the world offset
// for a figure turned by `yaw`, so IK hands stay on the body when the yaw changes.
const local = (yaw, x, y, z) => {
  const r = yaw * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return [+(x * c + z * s).toFixed(3), y, +(-x * s + z * c).toFixed(3)];
};

export default [
  {
    id: 'her-mirror-snap', name: 'Mirror Snap', cats: ['insta', 'standing'], tags: ['mirror', 'selfie', 'phone', 'outfit', 'fit check', 'hand on hip'],
    view: { yaw: 0, pitch: 2 },
    tips: ['Stand a little side-on to the mirror, weight in your back hip so the front knee softens.', 'Hold the phone at chin height, off to one side so your face still shows.', 'Rest your free hand on your hip, elbow pointing back.', 'Phone: tap the screen on yourself to focus, then shoot a few.'],
    her: { yaw: -25, roll: 3, spine: { side: -6 }, head: { turn: 10, nod: 10, tilt: 5 },
      armR: { to: 'self.chin', off: local(-25, -0.08, -0.05, 0.26), pole: [0.6, -1, -0.2] }, armL: { to: 'self.hipL', off: [0, 0.06, 0], pole: [1, -0.2, -0.5] },
      legR: { side: -6 }, legL: { fwd: 20, knee: 42, side: -2, foot: -8, toeOut: 12 } },
  },
  {
    id: 'her-latte-gaze', name: 'Latte Gaze', cats: ['insta', 'candid'], tags: ['coffee', 'cafe', 'cozy', 'sweater', 'morning', 'look away'],
    view: { yaw: 15, pitch: 3 },
    tips: ['Hold your cup in both hands at your chest, like you are warming your fingers.', 'Turn your body away and look out past the camera, as if watching the street.', 'Tilt your head a little and keep your shoulders soft.', 'Photographer: shoot from across the table or a few steps away, chest up.'],
    her: { yaw: 45, spine: { side: 3 }, head: { turn: -18, tilt: -6, nod: 2 },
      armL: { to: 'self.chest', off: local(45, 0.03, -0.02, 0.15), pole: [0.2, -1, 0.3] }, armR: { to: 'self.chest', off: local(45, -0.03, -0.02, 0.15), pole: [0.2, -1, 0.3] },
      legL: { side: -4 }, legR: { fwd: 12, knee: 26, foot: -7, toeOut: 8 } },
  },
  {
    id: 'her-outfit-glance', name: 'Outfit Glance', cats: ['insta', 'standing'], tags: ['outfit', 'shoes', 'fit check', 'dress', 'looking down', 'street'],
    view: { yaw: 12, pitch: 5 },
    tips: ['Point one foot forward and turn it out, as if showing off your shoes.', 'Look down at it with a little smile, chin dropped and neck long.', 'Hold the hem of your skirt or jacket lightly with your fingertips.', 'Photographer: full length from hip height so the shoes are in the frame.'],
    her: { yaw: -15, spine: { bend: 8, side: -3 }, head: { nod: 36, turn: -6, tilt: -5 },
      armL: { to: 'self.hipL', off: local(-15, 0.02, -0.12, 0.02), pole: [1, -0.4, -0.3] }, armR: { to: 'self.hipR', off: local(-15, -0.02, -0.12, 0.02), pole: [1, -0.4, -0.3] },
      legR: { side: -3 }, legL: { fwd: 20, side: 6, knee: 6, foot: 30, toeOut: 30 } },
  },
  {
    id: 'her-selfie-reach', name: 'Selfie Reach', cats: ['insta', 'portrait'], tags: ['selfie', 'phone', 'high angle', 'peace sign', 'travel', 'cute'],
    view: { yaw: 15, pitch: 4 },
    tips: ['Hold the phone up and a little in front, above your eye line - high angles are kinder.', 'Drop your chin slightly and look up into the lens.', 'Bring your free hand up by your cheek for a peace sign or a little wave.', 'Phone: use the timer or a volume-button shutter so the reach stays relaxed.'],
    her: { yaw: -10, head: { look: 'self.handR', tilt: 6 },
      armR: { el: 115, az: 78, bend: 22, wrist: 40 }, armL: { to: 'self.shoulderL', off: local(-10, 0.03, 0.14, 0.07), pole: [0.6, -1, 0] },
      legL: { side: -4 }, legR: { fwd: 12, knee: 26, foot: -7, toeOut: 8 } },
  },
  {
    id: 'her-ledge-laugh', name: 'Ledge Laugh', cats: ['insta', 'sitting'], tags: ['ledge', 'wall', 'laugh', 'ankles crossed', 'street', 'summer'],
    view: { yaw: 18, pitch: 3 },
    props: [{ type: 'box', x: 0, z: -0.1, w: 1.0, d: 0.4, h: 0.72 }],
    tips: ['Sit on a high ledge with your ankles crossed and your feet dangling.', 'Rest your hands on your knees and lean forward a little.', 'Look down and laugh, then bring your eyes up to the lens.', 'Photographer: stand close and shoot from slightly below.'],
    her: { z: 0.02, seat: 0.72, spine: { bend: 14 }, head: { nod: 18, tilt: 8, turn: 8 },
      armL: { to: 'self.kneeL', off: [0, 0.03, 0], pole: [0.6, -1, -0.2] }, armR: { to: 'self.kneeR', off: [0, 0.03, 0], pole: [0.6, -1, -0.2] },
      legL: { fwd: 84, knee: 70, spread: -6, twist: 25, foot: 20 }, legR: { fwd: 80, knee: 78, spread: 4, foot: 20 } },
  },
  {
    id: 'her-window-seat', name: 'Window Seat', cats: ['insta', 'sitting'], tags: ['window', 'cozy', 'home', 'knees up', 'rainy day', 'indoor'],
    view: { yaw: 10, pitch: 5 },
    props: [{ type: 'box', x: 0.12, z: -0.05, w: 1.5, d: 0.5, h: 0.45 }, { type: 'wall', x: -0.42, z: -0.05, yaw: 90, w: 0.9, h: 2.0 }],
    tips: ['Sit sideways in a window seat with your back against the frame, one knee pulled up and the other leg stretched along the seat.', 'Wrap your arms loosely around the raised knee.', 'Turn your face toward the window and let the light fall on it.', 'Photographer: shoot from the window side, a little above her eye line.'],
    her: { x: -0.18, yaw: 90, seat: 0.45, spine: { bend: 10 }, head: { turn: -45, tilt: 6, nod: 2 },
      armL: { to: 'self.kneeL', off: local(90, -0.04, -0.06, 0.06), pole: [0.6, -0.2, 1] }, armR: { to: 'self.wristL', off: [0, 0, 0.02], pole: [0.6, -0.2, 1] },
      legL: { fwd: 140, knee: 106, foot: 34 }, legR: { fwd: 93, knee: 4, foot: 12 } },
  },
  {
    id: 'her-coffee-walk', name: 'Coffee Walk', cats: ['insta', 'walking'], tags: ['coffee', 'walking', 'city', 'morning', 'laugh', 'street style'],
    view: { yaw: 12, pitch: 3 },
    tips: ['Walk toward the camera with your coffee held at chest height, elbow at your side.', 'Let your other arm swing and keep your stride easy.', 'Look off to the side and laugh, as if a friend just said something.', 'Photographer: walk backward ahead of her, or stay still and shoot a burst as she passes.'],
    her: { yaw: -10, spine: { twist: -6 }, head: { turn: 30, nod: 4, tilt: 4 },
      armR: { to: 'self.chest', off: local(-10, -0.12, -0.03, 0.2), pole: [0.4, -1, -0.3] }, armL: { el: 14, az: -60, bend: 12 },
      legL: { fwd: 20, knee: 6, side: -6, foot: -6 }, legR: { fwd: -14, knee: 30, side: -3, foot: -2 } },
  },
  {
    id: 'her-street-crouch', name: 'Street Crouch', cats: ['insta', 'candid'], tags: ['crouch', 'street', 'urban', 'sneakers', 'cool', 'low angle'],
    view: { yaw: 18, pitch: 2 },
    tips: ['Crouch down on the balls of your feet, knees a little apart.', 'Rest one forearm across your knees and bring the other hand up under your chin.', 'Look up into the lens from under your brows.', 'Photographer: get low too - shoot from her eye level or just below.'],
    her: { pitch: 18, spine: { bend: 18 }, head: { nod: -30, tilt: 6 },
      armR: { to: 'self.chin', off: [0, -0.03, 0.04], pole: [0.3, -1, 0.4] }, armL: { to: 'self.kneeR', off: [0.04, 0.04, 0.03], pole: [0.6, -1, -0.2] },
      legL: { fwd: 120, knee: 136, spread: 4, foot: -20, toeOut: 8 }, legR: { fwd: 116, knee: 136, spread: 8, foot: -26, toeOut: 10 } },
  },
  {
    id: 'her-sun-shade', name: 'Shading the View', cats: ['insta', 'standing'], tags: ['from behind', 'view', 'travel', 'beach', 'sunny', 'adventure'],
    view: { yaw: 20, pitch: 3 },
    tips: ['Stand with your back to the camera, facing the view.', 'Raise one hand to shade your eyes and put the other on your hip.', 'Shift your weight onto one leg so your hips tilt - it reads relaxed from behind.', 'Photographer: shoot wide and let the landscape fill the frame.'],
    her: { yaw: 170, roll: 2, spine: { side: -4 }, head: { turn: 10, nod: -4 },
      armR: { to: 'self.forehead', off: local(170, 0, 0.02, 0.07), pole: [1, -0.4, 0.2] }, armL: { to: 'self.hipL', off: [0, 0.06, 0], pole: [1, -0.2, -0.5] },
      legL: { side: -5 }, legR: { fwd: 12, knee: 26, foot: -7, toeOut: 8 } },
  },
  {
    id: 'her-stoop-sit', name: 'Stoop Sit', cats: ['insta', 'sitting'], tags: ['stairs', 'steps', 'city', 'elbows on knees', 'casual', 'brownstone'],
    view: { yaw: 18, pitch: 5 },
    props: [{ type: 'step', x: 0, z: 0.06, w: 1.6, d: 1.12, h: 0.18 }, { type: 'step', x: 0, z: -0.14, w: 1.6, d: 0.72, h: 0.36 }, { type: 'step', x: 0, z: -0.31, w: 1.6, d: 0.38, h: 0.54 }],
    tips: ['Sit on a step with your feet two steps down, knees hip-width apart.', 'Lean forward and rest your forearms on your knees, hands loosely linked.', 'Tilt your head and give the lens a soft, steady look.', 'Photographer: crouch at the bottom of the steps, at her eye level.'],
    her: { z: -0.22, seat: 0.54, pitch: 12, spine: { bend: 26 }, head: { nod: -26, tilt: 8 },
      armL: { to: [0.03, 0.62, 0.2], pole: [0.6, -1, -0.2] }, armR: { to: [-0.03, 0.62, 0.2], pole: [0.6, -1, -0.2] },
      legL: { fwd: 105, knee: 75, foot: 20, spread: 8 }, legR: { fwd: 105, knee: 75, foot: 20, spread: 8 } },
  },
  {
    id: 'her-wall-scroll', name: 'Wall Scroll', cats: ['insta', 'leaning', 'candid'], tags: ['wall', 'phone', 'city', 'ankles crossed', 'looking down', 'street style'],
    view: { yaw: 15, pitch: 3 },
    props: [{ type: 'wall', x: 0, z: -0.235, w: 1.3, h: 2.0 }],
    tips: ['Lean your shoulders back on a wall and cross one ankle over the other.', 'Hold your phone in both hands at your waist and look down at it, as if reading a message.', 'Let a small smile happen - the shot is the reaction, not the scroll.', 'Photographer: shoot from a few steps off to the side, full length.'],
    her: { pitch: -6, head: { nod: 34, turn: 8, tilt: 6 },
      armL: { to: 'self.belly', off: [0.03, -0.04, 0.2], pole: [0.6, -1, -0.3] }, armR: { to: 'self.belly', off: [-0.03, -0.04, 0.2], pole: [0.6, -1, -0.3] },
      legR: { side: 2 }, legL: { side: -17, fwd: 12, knee: 12, foot: 18, toeOut: -6 } },
  },
  {
    id: 'her-hat-hold', name: 'Sun Hat Hold', cats: ['insta', 'portrait'], tags: ['sun hat', 'beach', 'summer', 'windy', 'dress', 'smile'],
    view: { yaw: 12, pitch: 3 },
    tips: ['Hold your hat on with one hand on the crown, as if the wind just picked up.', 'Let your other hand catch your skirt at your thigh.', 'Drop your chin and smile under the brim, then peek up at the lens.', 'Photographer: shoot from just below eye level so the brim frames her face.'],
    her: { yaw: -20, roll: 2, spine: { side: -4 }, head: { nod: 14, turn: 14, tilt: 6 },
      armR: { to: 'self.headTop', off: local(-20, -0.04, 0.02, 0.03), pole: [1, 0.3, 0.3] }, armL: { to: 'self.hipL', off: local(-20, 0.02, -0.12, 0.02), pole: [1, -0.4, -0.3] },
      legR: { side: -5 }, legL: { fwd: 14, knee: 30, side: -2, foot: -8, toeOut: 10 } },
  },
];
