// Solo poses for him (6'1"), batch 3: everyday Instagram shots.  Format: see POSES.md.  Only `him`, only `self.` anchors.
// `local` turns a body-relative offset (x = his left, y = up, z = his front) into the world offset
// for a figure turned by `yaw`, so IK hands stay on the body when the yaw changes.
const local = (yaw, x, y, z) => {
  const r = yaw * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return [+(x * c + z * s).toFixed(3), y, +(-x * s + z * c).toFixed(3)];
};
// hands in the front pockets: palm just inside the front of the thigh, elbows relaxed back
const pocketL = yaw => ({ to: 'self.hipL', off: local(yaw, -0.05, -0.06, 0.07), pole: [0.5, -0.6, -0.8] });
const pocketR = yaw => ({ to: 'self.hipR', off: local(yaw, 0.05, -0.06, 0.07), pole: [0.5, -0.6, -0.8] });

export default [
  {
    id: 'him-mirror-selfie', name: 'Mirror Pic', cats: ['insta', 'standing'], tags: ['mirror', 'selfie', 'phone', 'outfit', 'gym', 'elevator'],
    view: { yaw: 0, pitch: 2 },
    tips: ['Turn a little away from the mirror with your weight on your back foot and the phone at chest height.', 'Hold the phone off to one side so it does not cover your face, other hand in your pocket.', 'Look at the screen, not the mirror - it reads more natural.', 'Phone: tap to focus on yourself, not the mirror frame.'],
    him: { yaw: 22, head: { turn: -14, nod: 14, tilt: 3 },
      armR: { to: 'self.chin', off: local(22, -0.24, -0.2, 0.28), pole: [0.6, -1, -0.2] }, armL: pocketL(22),
      legL: { side: 4 }, legR: { fwd: 10, knee: 12, foot: -2, side: 2, toeOut: 20 } },
  },
  {
    id: 'him-counter-sip', name: 'Counter Sip', cats: ['insta', 'leaning', 'candid'], tags: ['coffee', 'cafe', 'counter', 'morning', 'look away', 'ankles crossed'],
    view: { yaw: 10, pitch: 3 },
    props: [{ type: 'box', x: 0.5, z: -0.05, w: 0.5, d: 0.6, h: 1.05 }],
    tips: ['Lean one forearm on a cafe counter or bar and cross your outside ankle over.', 'Bring your coffee up just below your mouth, as if about to sip.', 'Look off to the side, away from the camera - you are waiting for your order, not posing.', 'Photographer: shoot from the open side so the counter leads into the frame.'],
    him: { yaw: -10, roll: 6, head: { turn: -30, nod: 2, tilt: -3 },
      armL: { to: [0.3, 1.06, 0.02], pole: [0.6, -1, -0.4] }, armR: { to: 'self.lips', off: local(-10, 0, -0.04, 0.1), pole: [0.3, -1, 0.1] },
      legR: { side: -12, fwd: 10, knee: 18, foot: 5, toeOut: -6 }, legL: { side: 4 } },
  },
  {
    id: 'him-ledge-legcross', name: 'Ledge Leg Cross', cats: ['insta', 'sitting'], tags: ['ledge', 'wall', 'city', 'legs crossed', 'relaxed', 'street'],
    view: { yaw: 20, pitch: 3 },
    props: [{ type: 'box', x: 0, z: -0.12, w: 1.2, d: 0.45, h: 0.75 }],
    tips: ['Sit on a high ledge or wall and cross one knee over the other, the top foot hanging loose.', 'Plant your hands on the ledge beside your hips and lean back on them a little.', 'Look out past the camera, then let your chin come back to it.', 'Photographer: shoot from a little below so the legs look long.'],
    him: { z: 0.02, seat: 0.75, pitch: -6, head: { turn: -12, nod: 4 },
      armL: { to: [0.26, 0.76, -0.12], pole: [0.6, -0.4, -1] }, armR: { to: [-0.26, 0.76, -0.12], pole: [0.6, -0.4, -1] },
      legR: { fwd: 82, knee: 82, foot: 4 }, legL: { fwd: 100, spread: -36, knee: 80, foot: 20 } },
  },
  {
    id: 'him-arm-selfie', name: 'Arm-Out Selfie', cats: ['insta', 'portrait'], tags: ['selfie', 'phone', 'travel', 'smile', 'high angle', 'easy'],
    view: { yaw: 70, pitch: 4 },
    tips: ['Hold the phone out at arm\'s length, a little above your eye line.', 'Turn your body slightly and bring your face back to the lens, chin forward and down.', 'Slide your free hand into your pocket so your shoulders relax.', 'Phone: use the back camera with the timer, or the 0.5x lens for more background.'],
    him: { yaw: -15, head: { look: 'self.handR' },
      armR: { el: 110, az: 80, bend: 22, wrist: 40 }, armL: pocketL(-15),
      legL: { fwd: 8, knee: 12, foot: -4, toeOut: 16 }, legR: { side: 4 } },
  },
  {
    id: 'him-shoe-check', name: 'Shoe Check', cats: ['insta', 'standing'], tags: ['outfit', 'sneakers', 'fit check', 'street', 'looking down', 'menswear'],
    view: { yaw: 15, pitch: 6 },
    tips: ['Step one foot forward and turn it out a little, as if checking your new shoes.', 'Drop your chin and look down at that foot; one hand in your pocket, the other tugging your jacket hem.', 'Let your shoulders round just a touch - it should look like a real glance, not a bow.', 'Photographer: shoot full length from hip height so the shoes stay in the frame.'],
    him: { yaw: 15, spine: { bend: 10 }, head: { nod: 38, turn: 10, tilt: 3 },
      armR: pocketR(15), armL: { to: 'self.waistFrontL', off: local(15, 0.01, -0.03, 0.04), pole: [0.6, -1, -0.2] },
      legL: { fwd: 16, knee: 14, foot: 2, toeOut: 26 }, legR: { side: 3 } },
  },
  {
    id: 'him-window-light', name: 'Window Light', cats: ['insta', 'candid'], tags: ['window', 'coffee', 'morning', 'indoor', 'profile', 'moody'],
    view: { yaw: 10, pitch: 2 },
    props: [{ type: 'wall', x: 0.5, z: -0.1, yaw: 90, w: 1.4, h: 2.2 }],
    tips: ['Stand side-on to the camera, facing a bright window, a mug held at your chest.', 'Rest your far hand on the window frame at shoulder height.', 'Look out of the window, not at the camera - the light on your profile is the shot.', 'Photographer: expose for his face and let the window glow.'],
    him: { yaw: 90, head: { nod: -2, turn: 6 },
      armL: { to: [0.43, 1.42, -0.2], pole: [0.6, -1, -0.3] }, armR: { to: 'self.chest', off: local(90, -0.06, -0.1, 0.16), pole: [0.6, -1, 0] },
      legL: { side: 3 }, legR: { fwd: 8, knee: 10, foot: -2, toeOut: 14 } },
  },
  {
    id: 'him-sleeve-roll', name: 'Sleeve Roll', cats: ['insta', 'candid'], tags: ['shirt', 'sleeves', 'look away', 'getting ready', 'menswear', 'in between'],
    view: { yaw: -5, pitch: 3 },
    tips: ['Lift one forearm across your waist and roll the sleeve up with your other hand.', 'Look off to the side, as if someone just called your name.', 'Keep your weight on your back foot and your shoulders loose.', 'Photographer: shoot a burst mid-roll and keep the one with the best glance.'],
    him: { yaw: -22, head: { turn: 38, nod: 2, tilt: -3 },
      armL: { el: 22, az: 50, bend: 105, twist: 12 }, armR: { to: 'self.forearmL', off: [0, 0.015, 0.01], pole: [0.4, -1, 0.3] },
      legL: { fwd: 8, knee: 12, foot: -4, toeOut: 16 }, legR: { side: 4 } },
  },
  {
    id: 'him-phone-call', name: 'Walking Call', cats: ['insta', 'walking', 'candid'], tags: ['phone', 'street', 'city', 'business', 'look away', 'in between'],
    view: { yaw: 15, pitch: 2 },
    tips: ['Walk across the frame with your phone to your far ear, as if mid-call.', 'Look down at the pavement, then let a small laugh happen - a real call helps.', 'Near hand in your pocket, easy strides.', 'Photographer: shoot from across the street with a longer lens so it feels unposed.'],
    him: { yaw: 60, spine: { side: -2, twist: 4 }, head: { turn: -24, nod: 14, tilt: -6 },
      armL: { to: 'self.earL', off: local(60, 0.035, -0.01, 0.01), pole: [0, -1, 0.6] }, armR: pocketR(60),
      legL: { fwd: 22, knee: 6, foot: 6 }, legR: { fwd: -14, knee: 38, foot: 12 } },
  },
  {
    id: 'him-view-hands-head', name: 'Hands-on-Head View', cats: ['insta', 'standing'], tags: ['from behind', 'view', 'travel', 'mountains', 'sunset', 'adventure'],
    view: { yaw: 20, pitch: 3 },
    tips: ['Stand with your back to the camera, facing the view, feet hip-width apart.', 'Lace your fingers behind your head with your elbows wide.', 'Turn your head a little to one side so your profile just shows.', 'Photographer: back up and shoot wide so the view fills most of the frame.'],
    him: { yaw: 175, head: { turn: -18, nod: -8 },
      armL: { to: 'self.backHead', off: local(175, 0.05, 0.02, -0.02), pole: [1, 0.3, -0.3] }, armR: { to: 'self.backHead', off: local(175, -0.05, 0.02, -0.02), pole: [1, 0.3, -0.3] },
      legL: { side: 6 }, legR: { side: 6 } },
  },
  {
    id: 'him-strap-walk', name: 'Backpack Walk', cats: ['insta', 'walking'], tags: ['backpack', 'travel', 'walking', 'city', 'adventure', 'candid'],
    view: { yaw: 12, pitch: 3 },
    tips: ['Walk toward the camera holding both backpack straps at chest height.', 'Look off to one side at the street, like you are taking in a new city.', 'Easy strides - not a march.', 'Photographer: walk backward ahead of him, or stay put and shoot a burst as he comes in.'],
    him: { yaw: -10, spine: { twist: 5 }, head: { turn: 32, nod: -2 },
      armL: { to: 'self.shoulderL', off: local(-10, -0.04, -0.09, 0.08), pole: [0.4, -1, -0.2] }, armR: { to: 'self.shoulderR', off: local(-10, 0.04, -0.09, 0.08), pole: [0.4, -1, -0.2] },
      legL: { fwd: 22, knee: 6, foot: 6 }, legR: { fwd: -14, knee: 38, foot: 12 } },
  },
  {
    id: 'him-hood-lean', name: 'Hood Lean', cats: ['insta', 'leaning'], tags: ['car', 'road trip', 'ankles crossed', 'cool', 'casual', 'outdoors'],
    view: { yaw: 20, pitch: 3 },
    props: [{ type: 'box', x: 0, z: -0.3, w: 1.4, d: 0.5, h: 0.75 }],
    tips: ['Half-sit on the front of a car hood or a low wall, feet planted out in front and ankles crossed.', 'Brace one hand on the hood beside you and hook the other in your pocket.', 'Lean back a little and give the camera a slow, easy look.', 'Photographer: shoot from a few steps away at chest height.'],
    him: { z: 0.06, seat: 0.75, pitch: -4, head: { turn: -10, nod: 6, tilt: 3 },
      armR: { to: [-0.27, 0.76, -0.12], pole: [0.6, -0.4, -1] }, armL: pocketL(0),
      legL: { fwd: 28, side: -9, knee: 4, foot: 14 }, legR: { fwd: 24, knee: 2, foot: 12 } },
  },
  {
    id: 'him-floor-mug', name: 'Floor Mug', cats: ['insta', 'sitting'], tags: ['cross-legged', 'coffee', 'home', 'cozy', 'sunday', 'indoor'],
    view: { yaw: 15, pitch: 10 },
    tips: ['Sit cross-legged on the floor or a rug, back tall but not stiff.', 'Hold a mug in both hands just above your lap.', 'Look down into the mug, then up to the lens with a half smile.', 'Photographer: crouch to his eye level, or shoot from above for a flat-lay feel.'],
    him: { seat: 0, spine: { bend: 12 }, head: { nod: 16, tilt: 4 },
      armL: { to: 'self.belly', off: [0.04, -0.02, 0.2], pole: [0.6, -1, -0.2] }, armR: { to: 'self.belly', off: [-0.04, -0.02, 0.2], pole: [0.6, -1, -0.2] },
      legL: { fwd: 96, spread: 50, twist: 90, knee: 140, foot: 0 }, legR: { fwd: 82, spread: 50, twist: 80, knee: 140, foot: 0 } },
  },
];
