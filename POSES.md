# Writing Duet poses

A pose is a plain object in one of the files in `src/poses/`. Each file does `export default [ ...poses ]`, and `src/poses/index.js` merges the files. The figures are **him** (6'1", 1.854 m) and **her** (5'8", 1.727 m). Their real heights matter: he is 13 cm taller, so her forehead is at about his mouth and her eyes at his chin.

```js
{
  id: 'back-hug',                 // unique, kebab-case
  name: 'Back Hug',               // 1-3 words, Title Case
  cats: ['close', 'standing'],    // 1-3 from CATEGORIES below
  tags: ['cozy', 'smile'],        // search words: moods, places, outfits, vibe
  view: { yaw: 15, pitch: 4 },    // best camera angle around the scene (deg). yaw 0 = straight-on front (+Z), 90 = from the figures' left (+X)
  props: [{ type: 'bench', x: 0, z: -0.12, w: 1.4, d: 0.44, h: 0.45, back: true }],   // optional
  tips: ['...', '...', '...'],    // 2-4 short, practical directions for the two of you + the photographer
  him: { ...figure },
  her: { ...figure },
}
```

CATEGORIES: `standing`, `close` (embraces), `kiss`, `romantic`, `classic`, `walking`, `sitting`, `lying`, `playful`, `lifts`, `candid`.

## Figure spec

All angles are in degrees, and every field is optional. A figure faces +Z, its **left is +X**, and Y is up. Positions are in meters.

| field | meaning |
|---|---|
| `x, z` | where the pelvis stands on the floor |
| `yaw` | turn the whole body: 0 faces the camera (+Z), 90 faces +X, -90 faces -X, 180 faces away |
| `pitch, roll` | tilt the whole body about the hips. `pitch` + falls forward (90 = lying face down), `pitch: -90` = lying on the back. `roll` + leans to own left |
| `spine: {bend, side, twist}` | `bend` + bends forward, `side` + leans to own left, `twist` + turns the chest to own left |
| `head: {nod, turn, tilt}` | `nod` + looks down, `turn` + turns to own left, `tilt` + puts the ear toward the left shoulder |
| `head: {look: 'her.face', tilt}` | aims the head at an anchor (or `[x,y,z]`) instead |
| `armL / armR: {el, az, bend, twist, wrist}` | FK arm. `el` is the elevation of the upper arm from hanging (0 = hanging, 90 = horizontal, 180 = straight up). `az` is its direction: 0 out to the side, 90 forward, -90 back, 180 across the body. `bend` is the elbow (0 straight, ~140 fully bent; the forearm bends forward/up). `twist` rolls the arm (+ turns the elbow so the forearm swings inward or up; try ±40) |
| `armL / armR: {to: 'her.waistR', off: [x,y,z], pole: [x,y,z]}` | IK arm: the palm lands on the anchor, plus an optional **world** offset in m. `pole` is where the elbow points, in the figure's own frame with **x = outward** for either arm. The default is `[0.35,-1,-0.45]` (down, back, a bit out). Use `[0.3,0.2,-1]` for an elbow back and level (an arm around a back), and `[1,0,0]` for an elbow out to the side |
| `legL / legR: {fwd, side, knee, foot, twist, toeOut}` | `fwd` + swings the thigh forward (90 = horizontal, sitting), and - swings it back. `side` + moves it outward. `knee` + bends the shin backward (0 to 150). `foot` + points the toes. `toeOut` + turns the toes outward |
| `legL / legR: {spread}` | `spread` + turns a **raised** thigh outward about the vertical, after `fwd`. Use it for straddles, cross-legged sitting and legs wrapped around a waist, for example `fwd: 80, spread: 40, knee: 120`. On a hanging thigh it only rolls the leg |
| `seat: 0.45` | sits the sit-bones on that height (use with a bench, box or step prop) |
| `y: 1.2` | fixes the hip height in m (lifts and piggybacks). This skips auto-grounding |
| `lift: 0.1` | after auto-grounding, raises the figure by this much (tiptoes, a jump) |

The foot turns with the shin. To keep a foot flat on the floor, set `foot` to about `fwd - knee`. For a seated leg with `fwd: 80, knee: 58`, that means `foot: 22`.

When neither `seat` nor `y` is set, each figure is **auto-grounded**: its lowest point (heels, toes, knees, bottom, back, head, hands) is put on y = 0. That makes kneeling, lying and sitting on the ground work for free.

Solve order:
1. FK for both figures
2. Grounding
3. Look-at heads
4. IK arms, run twice so that a hand reaching for a hand works
5. Heads that look at an arm or hand anchor aim again

So an IK hand can target any anchor on either figure, including the other person's hand when that arm is FK. Don't make both hands of a hand-hold IK to each other: make one FK and point the other at it. A figure's own anchors work too: `self.lapR`, `self.hipL`.

## Anchors

L/R names follow the figure's own left and right.

```
headTop head forehead face nose lips chin backHead cheekL/R earL/R
neck nape shoulderL/R chest upperBack midBack shoulderBladeL/R ribsL/R
waistL/R waistBackL/R waistFrontL/R lowBack belly hipL/R seatL/R
lapL/R thighL/R kneeL/R shinL/R armL/R elbowL/R forearmL/R handL/R wristL/R
```

Anchors sit on the body surface: `chest` is the front of the chest, `upperBack` is between the shoulder blades, and `waistBackL` is the left side of the small of the back.

## Props

`{type, x, z, yaw, w, d, h}`: `bench` (`back: true` adds a backrest), `box`/`step` (a block), `wall` (an upright slab: put it behind them, e.g. `z: -0.45`), `rail`, `blanket` (a flat picnic blanket).

## Checking your work

```
<venv>/bin/python tools/sheet.py FILE [out.png] [--only id,id] [--big]
```

This renders four views of each pose (its view, front, side and back) with the contact error of every IK hand. Red means the hand is more than 3 cm from its target, usually because it is out of reach: move the people closer or change the arm. Look at every image: hands must touch, there must be no body passing through the other body, feet must be on the floor and joints must bend the way joints bend. Run `jsc -m tests/rig_test.js` for the numeric checks.
