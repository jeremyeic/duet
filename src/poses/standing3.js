// Standing portraits, classic and editorial couple shots, and leans on walls, rails, doorways and steps.  Format: see POSES.md.
// `local` turns a body-relative offset (x = the figure's left, y = up, z = its front) into the world offset for a figure
// turned by `yaw`, so a hand stays put on the body when the yaw changes.  Mirroring stays exact.
const local = (yaw, x, y, z) => {
  const r = yaw * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return [+(x * c + z * s).toFixed(3), y, +(-x * s + z * c).toFixed(3)];
};
// his hands in his own front pockets
const pocketL = yaw => ({ to: 'self.hipL', off: local(yaw, -0.05, -0.06, 0.07), pole: [0.5, -0.6, -0.8] });
const pocketR = yaw => ({ to: 'self.hipR', off: local(yaw, 0.05, -0.06, 0.07), pole: [0.5, -0.6, -0.8] });

export default [
  {
    id: 'editorial-stagger', name: 'Editorial Stagger', cats: ['standing', 'portrait', 'classic'], tags: ['editorial', 'fashion', 'serious', 'city', 'outfit', 'cool'],
    view: { yaw: 8, pitch: 3 },
    tips: ['Stagger yourselves: she stands a big step in front and to one side, he stands behind her shoulder.', 'He settles his weight back with one hand in his pocket; she pops a hip and holds her coat collar.', 'No touching and no big smiles - chins forward, eyes calm and straight into the lens.', 'Photographer: shoot from waist height with a longer lens so you both stay sharp.'],
    him: { x: -0.2, z: -0.3, yaw: 22, head: { turn: -18, nod: 3, tilt: 2 }, armL: pocketL(22), armR: { el: 6, az: 10, bend: 14 }, legL: { side: 5 }, legR: { fwd: 10, knee: 10, foot: -2, side: 2, toeOut: 20 } },
    her: { x: 0.14, z: 0.18, yaw: -24, roll: 3, spine: { side: -6 }, head: { turn: 18, tilt: 4 }, armL: { el: 8, az: 10, bend: 16 }, armR: { to: 'self.chest', off: local(-24, -0.06, 0.04, 0.03), pole: [0.6, -1, -0.2] }, legR: { side: -5 }, legL: { fwd: 18, knee: 36, side: -2, foot: -6, toeOut: 12 } },
  },
  {
    id: 'coat-pockets', name: 'Coat Pockets', cats: ['standing', 'close', 'portrait'], tags: ['coat', 'winter', 'autumn', 'cozy', 'from behind', 'smile'],
    view: { yaw: 6, pitch: 4 },
    tips: ['She stands in front facing the camera; he steps in close behind her, just off her right shoulder.', 'He slides his hands into the front pockets of her coat, so his arms wrap her waist.', 'She holds his forearms and leans back into him; he tips his cheek toward her temple. Both smile at the lens.', 'Photographer: chest height, straight on - a cold day and a big coat make it.'],
    him: { x: -0.21, z: -0.14, yaw: 12, spine: { bend: 8, side: 5 }, head: { turn: 14, tilt: 9, nod: 6 }, armL: { to: 'her.hipL', off: [-0.03, 0.04, 0.06], pole: [0.6, -0.4, -0.6] }, armR: { to: 'her.hipR', off: [0.03, 0.04, 0.06], pole: [0.6, -0.4, -0.6] }, legL: { side: 5 }, legR: { side: 5, fwd: -3 } },
    her: { x: 0.07, z: 0.06, yaw: -8, pitch: -3, spine: { side: -5 }, head: { tilt: -10, turn: 4 }, armL: { to: 'him.forearmL', off: [0, 0.02, 0.03], pole: [1, -0.4, -0.2] }, armR: { to: 'him.wristR', off: [0, 0.02, 0.02], pole: [1, -0.8, 0] }, legL: { fwd: 8, knee: 14 }, legR: { side: 3 } },
  },
  {
    id: 'wall-backrest', name: 'Wall Backrest', cats: ['leaning', 'close', 'standing'], tags: ['wall', 'city', 'mural', 'cozy', 'relaxed', 'street'],
    view: { yaw: 18, pitch: 4 },
    props: [{ type: 'wall', x: 0, z: -0.54, w: 1.6, h: 2.1 }],
    tips: ['He leans his back on the wall with one foot flat against it behind him.', 'She leans back into his chest, a little off to his left, and he wraps his arms around her waist.', 'She rests her hands on top of his; he tips his head down toward hers.', 'Photographer: step a little to one side so the wall runs off into the frame.'],
    him: { x: -0.12, z: -0.3, yaw: 8, pitch: -7, head: { nod: 12, tilt: 12, turn: 14 }, armL: { to: 'her.waistFrontL', off: [0, -0.02, 0.02], pole: [0.6, -0.5, -0.4] }, armR: { to: 'her.waistFrontR', off: [0, 0.02, 0.02], pole: [0.6, -0.5, -0.4] }, legL: { side: 5 }, legR: { fwd: 40, knee: 110, foot: 30, side: 4 } },
    her: { x: 0.08, z: -0.08, yaw: -8, pitch: -8, head: { tilt: -10, turn: 6 }, armL: { to: 'him.handL', off: [0, 0.01, 0.03], pole: [0.6, -1, 0] }, armR: { to: 'him.handR', off: [0, 0.01, 0.03], pole: [0.6, -1, 0] }, legL: { fwd: 14, side: -6, knee: 4, foot: 10 }, legR: { fwd: 8, knee: 4, foot: 8 } },
  },
  {
    id: 'rail-side-by-side', name: 'Rail Watch', cats: ['leaning', 'standing', 'candid'], tags: ['rail', 'pier', 'bridge', 'balcony', 'view', 'travel'],
    view: { yaw: 60, pitch: 4 },
    props: [{ type: 'rail', x: 0, z: -0.36, w: 2, h: 1.05 }],
    tips: ['Lean side by side on the rail with your forearms resting on it and your shoulders touching.', 'She looks out at the view; he turns his head and watches her instead.', 'Pop the knee nearest the camera so it does not look stiff.', 'Photographer: shoot from her side so the rail leads out toward the view.'],
    him: { x: -0.25, z: 0, yaw: 180, spine: { bend: 30 }, head: { nod: -20, turn: -42, tilt: 4 }, armR: { to: [-0.06, 1.1, -0.36], pole: [1, -0.4, 0.8] }, armL: { to: [-0.46, 1.1, -0.36], pole: [1, -0.4, 0.8] }, legL: { side: 3 }, legR: { fwd: -8, knee: 20, foot: -6 } },
    her: { x: 0.22, z: 0, yaw: 180, spine: { bend: 30 }, head: { nod: -24, turn: 8, tilt: 4 }, armL: { to: [0.03, 1.1, -0.36], pole: [1, -0.4, 0.8] }, armR: { to: [0.41, 1.1, -0.36], pole: [1, -0.4, 0.8] }, legR: { fwd: -8, knee: 24, foot: -6 }, legL: { side: 3 } },
  },
  {
    id: 'rail-perch', name: 'Rail Perch', cats: ['leaning', 'portrait', 'romantic'], tags: ['fence', 'rail', 'park', 'farm', 'sweet', 'eye level'],
    view: { yaw: 10, pitch: 4 },
    props: [{ type: 'rail', x: 0.1, z: -0.12, w: 1.6, h: 0.9 }],
    tips: ['She perches on a fence or rail about hip height, facing the camera, knees together and feet hanging loose.', 'He stands close beside her; his arm goes around her back and she rests a hand on his shoulder.', 'Up there her eyes come level with his - tip your heads together and smile.', 'Photographer: shoot straight on from chest height.'],
    him: { x: -0.26, z: 0.06, yaw: 14, head: { turn: 8, tilt: 10 }, armL: { to: 'her.waistBackL', pole: [0.3, 0.2, -1] }, armR: pocketR(14), legL: { side: 4 }, legR: { side: 5, fwd: 4, knee: 6 } },
    her: { x: 0.1, z: -0.07, yaw: -10, seat: 0.93, spine: { side: -8 }, head: { tilt: -12, turn: 4 }, armR: { to: 'him.shoulderL', pole: [0.4, -1, -0.2] }, armL: { to: 'self.lapL', pole: [0.4, -1, 0.2] }, legL: { fwd: 62, knee: 70, side: -4, foot: 20 }, legR: { fwd: 66, knee: 78, side: -6, foot: 16 } },
  },
  {
    id: 'step-behind', name: 'Step Behind', cats: ['standing', 'close', 'portrait'], tags: ['stairs', 'steps', 'cheek to cheek', 'eye level', 'smile', 'porch'],
    view: { yaw: 10, pitch: 3 },
    props: [{ type: 'step', x: 0, z: -0.29, w: 1.4, d: 0.5, h: 0.15 }],
    tips: ['She stands one step up, behind him and off his left shoulder - a single 15 cm step makes your heads level.', 'She wraps one arm over his far shoulder and the other round his waist from behind.', 'Cheek to cheek, both smiling at the camera; he holds the forearm at his waist.', 'Photographer: shoot straight on at your eye level.'],
    him: { x: -0.11, z: 0.05, yaw: 4, head: { tilt: 10, turn: 8 }, armL: { to: 'her.wristL', off: [0, 0, 0.035], pole: [0.4, -1, 0] }, armR: pocketR(4), legL: { side: 5 }, legR: { side: 5, fwd: 4, knee: 6 } },
    her: { x: 0.15, z: -0.26, yaw: -6, lift: 0.15, spine: { bend: 14 }, head: { tilt: -12, turn: -6, nod: -4 }, armL: { to: 'him.belly', off: [0.04, 0.03, 0.0], pole: [0.5, -1, -0.8] }, armR: { to: 'him.chest', off: [-0.05, -0.03, 0.03], pole: [0.8, 0.3, -0.2] }, legL: { side: 3 }, legR: { side: 3, fwd: 4, knee: 8 } },
  },
  {
    id: 'power-couple', name: 'Power Couple', cats: ['standing', 'portrait', 'classic'], tags: ['confident', 'business', 'editorial', 'serious', 'city', 'dressed up'],
    view: { yaw: 4, pitch: 2 },
    tips: ['Stand side by side, feet planted hip-width apart, bodies angled a little out from each other.', 'He slides his hands into his pockets; she hooks her hand through the crook of his arm and puts the other on her hip.', 'Chins forward and slightly down, a small confident smile - not a grin. You are the boss of this sidewalk.', 'Photographer: shoot from a little below chest height to make you both look strong.'],
    him: { x: -0.2, z: -0.08, yaw: -16, spine: { bend: -3 }, head: { turn: 14, tilt: 2, nod: 4 }, armL: pocketL(-16), armR: pocketR(-16), legL: { side: 8 }, legR: { side: 7 } },
    her: { x: 0.2, z: -0.02, yaw: 8, head: { turn: -8, tilt: -3, nod: 3 }, armR: { to: 'him.forearmL', off: [0.02, 0.04, 0.04], pole: [0.4, -1, -0.3] }, armL: { to: 'self.hipL', off: local(8, 0, 0.06, 0), pole: [1, -0.2, -0.5] }, legL: { side: 6 }, legR: { side: 2, fwd: 6, knee: 10 } },
  },
  {
    id: 'ring-reveal', name: 'Ring Reveal', cats: ['classic', 'romantic', 'portrait'], tags: ['engagement', 'ring', 'proposal', 'announcement', 'hands', 'smile'],
    view: { yaw: 22, pitch: 3 },
    tips: ['Face each other, close, and she lifts her left hand between you at chest height.', 'He cradles it from underneath in his right hand, so the ring faces the camera; his other arm holds her waist.', 'Both look down at the ring and smile - then both look up at the lens for a second frame.', 'Photographer: shoot from her left side and focus on the hand, then step back for the wide.'],
    him: { x: -0.19, z: 0, yaw: 70, spine: { bend: 6 }, head: { look: 'her.handL' }, armL: { to: 'her.waistBackR', pole: [0.3, 0.2, -1] }, armR: { to: 'her.handL', off: [0, -0.035, 0], pole: [0.4, -1, 0] }, legL: { side: 4 }, legR: { side: 5, fwd: -3 } },
    her: { x: 0.17, z: 0.03, yaw: -72, spine: { bend: 4 }, head: { look: 'self.handL', tilt: 6 }, armL: { el: 38, az: 88, bend: 78 }, armR: { to: 'him.chest', off: [0, -0.02, -0.04], pole: [0.4, -1, -0.3] }, legL: { fwd: 8, knee: 14 }, legR: { side: 3 } },
  },
  {
    id: 'same-horizon', name: 'Same Horizon', cats: ['standing', 'portrait', 'candid'], tags: ['look away', 'editorial', 'wind', 'beach', 'field', 'moody'],
    view: { yaw: 0, pitch: 3 },
    tips: ['She stands a half step in front of him; you hold hands low between you.', 'Both turn your faces the same way and look past the camera at the same far-off point.', 'Lift your chins a little and keep your mouths soft - it reads like a film still.', 'Photographer: leave empty space on the side you are looking toward.'],
    him: { x: -0.28, z: -0.16, yaw: 12, head: { turn: 46, nod: -4, tilt: 2 }, armL: { el: 10, az: 0, bend: 18 }, armR: pocketR(12), legL: { side: 4 }, legR: { side: 5, fwd: 4, knee: 6 } },
    her: { x: 0.06, z: 0.06, yaw: -6, head: { turn: 52, nod: -6, tilt: 3 }, armR: { to: 'him.handL', pole: [0.3, -1, 0] }, armL: { el: 8, az: 20, bend: 16 }, legL: { fwd: 8, knee: 14 }, legR: { side: 3 } },
  },
  {
    id: 'turned-in', name: 'Turned In', cats: ['classic', 'standing', 'portrait'], tags: ['engagement', 'wedding', 'elegant', 'formal', 'smile', 'easy'],
    view: { yaw: 4, pitch: 3 },
    tips: ['Stand hip to hip and each turn your body about 45 degrees in toward the other.', 'His hand goes to her lower back; hers rests flat on his chest.', 'Tip your heads toward each other, then both look into the lens.', 'Photographer: straight on at chest height, framed from the knees up.'],
    him: { x: -0.15, z: 0, yaw: 45, head: { turn: -36, tilt: 8, nod: 3 }, armL: { to: 'her.waistBackR', pole: [0.3, 0.2, -1] }, armR: { el: 6, az: 10, bend: 16 }, legL: { side: 4 }, legR: { side: 5, fwd: -4 } },
    her: { x: 0.15, z: 0.02, yaw: -45, head: { turn: 36, tilt: -8 }, armR: { to: 'him.chest', off: local(45, 0.02, -0.02, 0.03), pole: [0.4, -1, -0.3] }, armL: { el: 8, az: 10, bend: 22 }, legR: { fwd: 8, knee: 14 }, legL: { side: 3, toeOut: 8 } },
  },
  {
    id: 'wall-laugh-duo', name: 'Head-Back Laugh', cats: ['leaning', 'candid', 'close'], tags: ['wall', 'laugh', 'genuine smile', 'fun', 'city', 'natural'],
    view: { yaw: 14, pitch: 4 },
    props: [{ type: 'wall', x: 0, z: -0.575, w: 1.6, h: 2.1 }],
    tips: ['He leans his back against the wall; she stands at his side, turned in, with her hands on his chest.', 'His arm goes around her back. Say something silly - he tips his head back against the wall and laughs.', 'She drops her forehead toward his chest, laughing too.', 'Photographer: straight on, burst mode; the real laugh comes on the second or third take.'],
    him: { x: -0.1, z: -0.3, yaw: 10, pitch: -8, head: { nod: -12, turn: 4, tilt: -4 }, armL: { to: 'her.waistBackL', pole: [0.3, 0.2, -1] }, armR: { el: 6, az: 10, bend: 16 }, legL: { side: 5 }, legR: { side: 5, fwd: 8, knee: 8 } },
    her: { x: 0.2, z: -0.2, yaw: -72, spine: { bend: 18 }, head: { nod: 38, tilt: -4 }, armL: { to: 'him.chest', off: [0.03, -0.05, 0.04], pole: [0.4, -1, -0.3] }, armR: { to: 'him.chest', off: [0.06, 0.05, 0.02], pole: [-0.5, -1, 0.5] }, legL: { fwd: 8, knee: 14 }, legR: { side: 3 } },
  },
  {
    id: 'framed-pair', name: 'Framed Pair', cats: ['leaning', 'portrait', 'classic'], tags: ['doorway', 'door frame', 'symmetry', 'editorial', 'home', 'architecture'],
    view: { yaw: 0, pitch: 3 },
    props: [{ type: 'box', x: -0.68, z: -0.04, w: 0.14, d: 0.3, h: 2.2 }, { type: 'box', x: 0.68, z: -0.04, w: 0.14, d: 0.3, h: 2.2 }],
    tips: ['Stand in a doorway facing the camera, one of you leaning a shoulder on each side of the frame.', 'Cross the foot nearest your partner over the other and let your bodies slant out toward the frame.', 'He hooks his thumbs in his pockets; she folds her arms loosely. Turn your heads to smile at each other.', 'Photographer: stand dead center and square on so the frame boxes you in symmetrically.'],
    him: { x: -0.255, z: -0.02, roll: -12, head: { turn: 40, tilt: 8 }, armL: { to: 'self.hipL', off: [-0.05, -0.08, 0.08], pole: [0.6, -0.6, -0.7] }, armR: { to: 'self.hipR', off: [0.05, -0.08, 0.08], pole: [0.6, -0.6, -0.7] }, legL: { side: -21, fwd: 14, knee: 24, foot: 5, toeOut: -6 }, legR: { side: 2 } },
    her: { x: 0.28, z: -0.02, roll: 12, head: { turn: -42, tilt: -8 }, armL: { el: 31, az: 93, bend: 90, twist: 101, wrist: 25 }, armR: { el: 29, az: 86, bend: 88, twist: 79, wrist: 46 }, legR: { side: -21, fwd: 14, knee: 26, foot: 5, toeOut: -6 }, legL: { side: 2 } },
  },
  {
    id: 'wall-lean-in', name: 'Wall Lean-In', cats: ['leaning', 'romantic', 'standing'], tags: ['wall', 'flirty', 'date night', 'city', 'almost kiss', 'brick'],
    view: { yaw: 14, pitch: 4 },
    props: [{ type: 'wall', x: 0.44, z: -0.05, yaw: 90, w: 1.4, h: 2.2 }],
    tips: ['She leans her back on the wall; he faces her and plants one hand on the wall beside her head.', 'She hooks her fingers into his belt loops and looks up at him.', 'He leans in until your faces are a hand apart - stop there.', 'Photographer: shoot along the wall for two clean profiles.'],
    him: { x: -0.2, z: 0, yaw: 90, pitch: 6, spine: { bend: 6 }, head: { nod: 24 }, armL: { to: [0.375, 1.72, -0.24], pole: [1, -0.3, 0.2] }, armR: { el: 8, az: 10, bend: 16 }, legL: { side: 7, fwd: 8, knee: 6 }, legR: { side: 4, fwd: -10, knee: 4 } },
    her: { x: 0.18, z: 0, yaw: -90, pitch: -7, head: { nod: -12, tilt: 4 }, armL: { to: 'him.waistR', off: [0, -0.04, 0], pole: [0.4, -1, 0] }, armR: { to: 'him.waistL', off: [0, -0.04, 0], pole: [0.4, -1, 0] }, legL: { fwd: 14, side: -4, knee: 22, foot: 2 }, legR: { side: 3, foot: 6 } },
  },
  {
    id: 'heritage-portrait', name: 'Heritage Portrait', cats: ['classic', 'portrait', 'sitting'], tags: ['old fashioned', 'formal', 'studio', 'chair', 'timeless', 'vintage'],
    view: { yaw: 0, pitch: 4 },
    props: [{ type: 'box', x: -0.1, z: -0.04, w: 0.46, d: 0.42, h: 0.46 }],
    tips: ['He sits on a chair or crate, knees apart, hands resting on his thighs.', 'She stands at his side, a little behind, with her hand resting on his shoulder.', 'Both look straight into the lens with a calm, closed-mouth smile - a nod to old family portraits.', 'Photographer: square on, at his eye level.'],
    him: { x: -0.1, z: 0.0, yaw: 8, seat: 0.46, head: { turn: -6, nod: 2 }, legL: { fwd: 81, knee: 71, side: 8, foot: 10 }, legR: { fwd: 81, knee: 69, side: 10, foot: 12 }, armR: { to: 'self.lapR', off: local(8, 0, 0.01, 0.1), pole: [0.8, -1, 0] }, armL: { to: 'self.lapL', off: local(8, 0, 0.01, 0.06), pole: [0.8, -1, 0] } },
    her: { x: 0.26, z: -0.22, yaw: -14, head: { turn: 12, tilt: -4 }, armR: { to: 'him.shoulderL', off: [0, 0.01, 0], pole: [0.4, -1, -0.2] }, armL: { el: 6, az: 30, bend: 30 }, legL: { fwd: 8, knee: 14 }, legR: { side: 3 } },
  },
  {
    id: 'foot-up', name: 'Foot Up', cats: ['standing', 'portrait', 'leaning'], tags: ['steps', 'crate', 'rugged', 'outdoors', 'casual', 'boots'],
    view: { yaw: -25, pitch: 3 },
    props: [{ type: 'box', x: -0.23, z: 0.52, w: 0.34, d: 0.36, h: 0.45 }],
    tips: ['He puts his outside foot up on a step, rock or crate and rests his forearm across that knee.', 'She stands at his other side and leans into him, one arm around his waist and her head near his shoulder.', 'His free arm wraps her waist. Both look at the camera, or at each other and laugh.', 'Photographer: shoot from the side of his raised knee, at waist height.'],
    him: { x: -0.24, z: 0, yaw: 20, spine: { bend: 28 }, head: { turn: -4, nod: -10, tilt: 4 }, legR: { fwd: 92, knee: 90, side: 8, foot: 2 }, legL: { side: 4 }, armR: { to: 'self.kneeR', off: local(20, 0.08, -0.04, 0.06), pole: [1, -0.6, 0.2] }, armL: { to: 'her.waistL', pole: [0.3, 0.2, -1] } },
    her: { x: 0.12, z: 0.06, yaw: -40, spine: { side: -6, bend: 6 }, head: { tilt: -12, turn: 30 }, armR: { to: 'him.lowBack', off: local(20, -0.05, 0.02, 0), pole: [0.3, -1, -0.4] }, armL: { to: 'him.armL', off: [0.04, 0, 0], pole: [0.4, -1, 0.3] }, legL: { fwd: 8, knee: 14 }, legR: { side: 3, fwd: -6, knee: 6, foot: -10 } },
  },
  {
    id: 'ledge-lean', name: 'Ledge Lean', cats: ['leaning', 'candid', 'standing'], tags: ['ledge', 'wall', 'car', 'city', 'relaxed', 'head on shoulder'],
    view: { yaw: 12, pitch: 4 },
    props: [{ type: 'box', x: 0, z: -0.34, w: 1.6, d: 0.4, h: 0.88 }],
    tips: ['Lean your hips back against a waist-high ledge or a car, feet a step out in front.', 'His arm goes around her; her hand rests on the ledge beside her.', 'She drops her head onto his shoulder and he tips his head toward hers, relaxed.', 'Photographer: low, at hip height, straight on.'],
    him: { x: -0.2, z: -0.02, yaw: 8, pitch: -9, spine: { bend: 6 }, head: { tilt: 8, turn: 10, nod: 6 }, armL: { to: 'her.shoulderL', pole: [0.1, 0.4, -1] }, armR: { to: [-0.46, 0.88, -0.2], pole: [1, -0.6, -0.4] }, legL: { fwd: 8, side: -6, knee: 2, foot: 6 }, legR: { fwd: 10, side: 2, knee: 2, foot: 8 } },
    her: { x: 0.19, z: 0.0, yaw: -8, pitch: -9, spine: { side: -10, bend: 6 }, head: { tilt: -16, turn: 6, nod: 6 }, armL: { to: [0.42, 0.88, -0.2], pole: [1, -0.6, -0.4] }, armR: { el: 10, az: 60, bend: 40 }, legR: { fwd: 8, side: -6, knee: 2, foot: 6 }, legL: { fwd: 10, side: 2, knee: 2, foot: 8 } },
  },
  {
    id: 'wall-talk', name: 'Wall Talk', cats: ['leaning', 'candid', 'romantic'], tags: ['wall', 'street', 'chatting', 'flirty', 'profile', 'city'],
    view: { yaw: 6, pitch: 4 },
    props: [{ type: 'wall', x: 0, z: -0.36, w: 1.8, h: 2.1 }],
    tips: ['Each lean one shoulder on the same wall, facing each other a small step apart.', 'She rests a hand on his chest; his hands slip into his pockets.', 'Talk to each other properly - the camera catches the in-between smiles.', 'Photographer: shoot straight at the wall so you get two profiles.'],
    him: { x: -0.25, z: 0.02, yaw: 90, roll: 9, head: { look: 'her.face' }, armR: pocketR(90), armL: pocketL(90), legL: { side: 2 }, legR: { side: -21, fwd: 14, knee: 24, foot: 5 } },
    her: { x: 0.22, z: 0.0, yaw: -90, roll: -8, head: { look: 'him.face', tilt: 4 }, armL: { to: 'him.chest', off: [0, -0.02, 0.03], pole: [0.4, -1, 0] }, armR: { el: 24, az: 90, bend: 70 }, legR: { side: 2 }, legL: { side: -21, fwd: 14, knee: 26, foot: 5 } },
  },
  {
    id: 'elbows-back', name: 'Elbows Back', cats: ['leaning', 'candid', 'standing'], tags: ['rail', 'balcony', 'rooftop', 'laugh', 'relaxed', 'summer'],
    view: { yaw: 10, pitch: 4 },
    props: [{ type: 'rail', x: 0, z: -0.3, w: 2, h: 1.06 }],
    tips: ['Lean back against a rail with your elbows hooked over it behind you.', 'Let your hips drift forward, feet a step out from the rail.', 'Turn your heads toward each other and laugh, or both tip your faces up to the sun.', 'Photographer: straight on from chest height, rail and sky behind.'],
    him: { x: -0.27, z: -0.1, yaw: 6, pitch: -12, head: { turn: 30, tilt: 4 }, armL: { el: 34, az: -70, bend: 20 }, armR: { el: 34, az: -70, bend: 20 }, legL: { fwd: 14, side: -8, knee: 2, foot: 12 }, legR: { fwd: 12, knee: 2, foot: 10 } },
    her: { x: 0.28, z: -0.12, yaw: -6, pitch: -8, head: { turn: -34, tilt: -6 }, armL: { el: 34, az: -70, bend: 20 }, armR: { el: 34, az: -70, bend: 20 }, legR: { fwd: 14, side: -8, knee: 2, foot: 12 }, legL: { fwd: 12, knee: 2, foot: 10 } },
  },
  {
    id: 'around-the-corner', name: 'Around the Corner', cats: ['leaning', 'playful', 'portrait'], tags: ['building', 'corner', 'street', 'city', 'editorial', 'peek'],
    view: { yaw: 0, pitch: 3 },
    props: [{ type: 'box', x: 0, z: -0.95, yaw: 45, w: 1.2, d: 1.2, h: 2.4 }],
    tips: ['Find the outside corner of a building: each of you leans your back on one face of it.', 'Lean your heads in toward the edge, chins turned toward the corner.', 'Both look into the lens with a small smile; the corner splits the frame in two, one of you on each side.', 'Photographer: stand facing the corner head on, so it runs straight up the middle.'],
    him: { x: -0.38, z: -0.24, yaw: -45, pitch: -6, spine: { side: 8 }, head: { turn: 60, tilt: 6 }, armL: { el: 8, az: 10, bend: 16 }, armR: pocketR(-45), legL: { side: 4, fwd: 8, knee: 6, foot: 6 }, legR: { side: 4, fwd: 4 } },
    her: { x: 0.38, z: -0.24, yaw: 45, pitch: -6, spine: { side: -8 }, head: { turn: -60, tilt: -6 }, armR: { el: 8, az: 10, bend: 18 }, armL: { el: 8, az: 10, bend: 18 }, legR: { side: 4, fwd: 8, knee: 6, foot: 6 }, legL: { side: 3, fwd: 14, knee: 24, foot: -6 } },
  },
  {
    id: 'final-touch', name: 'Final Touch', cats: ['classic', 'standing', 'portrait'], tags: ['tie', 'suit', 'wedding', 'getting ready', 'dressed up', 'elegant'],
    view: { yaw: 25, pitch: 3 },
    tips: ['She faces him and straightens his tie with both hands at his collar.', 'He stands tall with his hands loose at his sides and looks down at her with a small smile.', 'She looks at the knot, not at the camera - it is a quiet, caught-in-the-moment frame.', 'Photographer: shoot from beside her shoulder so her hands and his face are both in view.'],
    him: { x: -0.17, z: 0, yaw: 80, spine: { bend: -2 }, head: { nod: 22, turn: 6 }, armL: { el: 8, az: -10, bend: 16 }, armR: { el: 8, az: -10, bend: 16 }, legL: { side: 4 }, legR: { side: 5, fwd: -4 } },
    her: { x: 0.2, z: 0.02, yaw: -100, head: { nod: -10, tilt: 4 }, armL: { to: 'him.neck', off: [0.02, -0.05, 0.03], pole: [0.4, -1, -0.2] }, armR: { to: 'him.neck', off: [0.02, -0.06, -0.03], pole: [0.4, -1, -0.2] }, legL: { fwd: 8, knee: 14 }, legR: { side: 3 } },
  },
];
