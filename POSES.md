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

CATEGORIES: `standing`, `close` (embraces), `kiss`, `romantic`, `classic`, `walking`, `sitting`, `lying`, `playful`, `lifts`, `candid`, `portrait`, `leaning` (against a wall, rail or tree).

**Solo poses** have only `him` or only `her`, never both, and they can't refer to the other person's anchors. Write them for that specific person. His solo poses lean on masculine portrait posing (weight on the back foot, hands in pockets, lean on a wall, a strong stance). Hers can use feminine posing (weight on one hip, a soft bent knee, hands touching hair or collar, a look over the shoulder). Both should look natural, never like catalogue stiffness. In tips, call the person "you".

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
| `seat: 0.45` | sits the sit-bones on that height (use with a bench, box or step prop). `seat: 'him.lapL'` sits on an anchor of the other figure, such as his thigh |
| `y: 1.2` | fixes the hip height in m (lifts and piggybacks). This skips auto-grounding |
| `lift: 0.1` | after auto-grounding, raises the figure by this much (tiptoes, a jump) |

The foot turns with the shin. To keep a foot flat on the floor, set `foot` to about `fwd - knee`. For a seated leg with `fwd: 80, knee: 58`, that means `foot: 22`.

For knees-up sitting on the ground, use `seat: 0` with `fwd` around 145, `knee` around 120 and `foot` around 28. A low `fwd` with a big `knee` makes a squat.

When neither `seat` nor `y` is set, each figure is **auto-grounded**: its lowest point (heels, toes, knees, bottom, back, head, hands) is put on y = 0. That makes kneeling, lying and sitting on the ground work for free.

Solve order:
1. FK for both figures
2. Grounding
3. Look-at heads
4. IK arms, run twice so that a hand reaching for a hand works
5. Heads that look at an arm or hand anchor aim again

So an IK hand can target any anchor on either figure, including the other person's hand when that arm is FK. Don't make both hands of a hand-hold IK to each other: make one FK and point the other at it. A figure's own anchors work too: `self.lapR`, `self.hipL`.

## Lessons from the first 51 poses

- At kissing or nose-to-nose distance, `look` aims from eye level and over-nods. Use explicit `nod/turn/tilt` for kisses.
- For an arm around someone's back, a pole like `[0.3, 0.2, -1]` keeps the elbow back and level. Hands on a partner's waist work with the default pole.
- Lifts and carries: set her `y` (hip height). Her arms can IK to his `nape` or `shoulderL/R`, and his arms to her `upperBack`, `kneeL/R`, `seatL/R` or `thighL/R`.
- Check the straight-on front view as well as the pose's own `view`. Heads hiding behind heads read badly.
- `src/poses/standing.js`, `playful.js` and `seated.js` are good examples: read a few before you write.
- IK `off` is in world space, so it doesn't turn with the body. `side` on a raised thigh moves the knee inward: use `spread` to open knees.
- Grounding ignores IK arms, since they land after it, so hands reaching for a target never lift a seated body.

## Lessons from the third batch (poses 158–315)

- **Cross-legged sitting** needs thigh `twist` as well as `spread`, for example `legL { fwd: 96, spread: 50, twist: 90, knee: 140 }` with `seat: 0` and the other leg at `fwd: 86` so the shins don't collide.
- **Seated feet on a ~0.46 m seat** often only reach the floor with the shin tucked back (`knee` a little more than `fwd`, negative `foot`). A shin straight down pushes the foot through the floor. A figure on the ground floats if a leg points even slightly below flat: use `fwd` around 93–97 with `seat: 0`, or about 90 + the lean when reclined.
- **`pitch` tilts the legs too**: when leaning back, a thigh's real angle is `fwd` plus the lean. `seat: 0` with a backward `pitch` can push the hips under the floor; leave `seat` out and let auto-grounding place it.
- **Lying on her back:** `spread`, not `side`, drops bent knees to one side. FK forearms only bend "forward", so overhead arms on a figure lying on her back stay nearly straight.
- **The IK pole is in the chest's frame**, so for side-lying or reclined bodies, work out which way world-down is before choosing a pole.
- **Not checked by the test:** feet sunk into a prop, bodies passing through walls, seated figures floating, propped elbows or hands below the floor (IK arms don't hold a body up), and head direction. Check these by eye in all four views, or measure them with a small script.
- **Kisses:** at 13 cm height difference he can't kiss the crown of her head on flat ground. Use a temple kiss with explicit head angles, or put her on a step.
- **Stairs:** with 0.3 m treads, a foot one step down sits about 0.75 m in front of the pelvis. Seat people with their feet two steps down, or make the lower step deeper.
- **Hands on a back:** target `upperBack` with offsets instead of `shoulderBlade`, which renders as small spiky shapes.

## Collisions and arm settling

- **The rig settles every IK arm.** After the normal IK it swings the elbow around the shoulder-to-hand line to clear both bodies and the floor, then lifts the palm (up to 2.5 cm) out of the surface it rests on.
  - The authored `pole` is the starting point, and settling only moves it when the arm passes through something.
  - Set `settle: false` at the top level of a pose to turn settling off.
- **Check intersections** with `jsc -m tools/collide_report.js -- 3 file:<batch>` or `-- 3 id,id`.
  - It measures how deep each body part sinks into the other person or into its own limbs, in cm, against the real sculpted shapes.
  - The goal is no hits over 3 cm. A hand resting on whatever it's aimed at (`to`) may sink up to 4 cm.
  - Heads in a kiss and chests in a hug may touch, but must not merge more than 3 cm.
- **Common fixes:**
  - Move the people apart a few cm (`x`/`z`).
  - Turn a head (`turn`/`tilt`) so faces meet cheek-side instead of nose into nose.
  - Aim a hug hand at the side-back (`waistBackL`, `ribsL` + `off`) rather than the middle of the back.
  - Open `spread`/`side` so legs don't cross through each other.
  - Change FK arm angles that run through a chest.

### Lessons from the collision pass
- **Arm around a shoulder:** use pole `[0.5,-0.5,-1]` or `[0.6,-1,-0.6]`. The old `[0.1,0.4,-1]` puts the elbow up above her head once the arm settles.
- **Crossed arms:** write them as FK, not IK aimed at your own arm or ribs. A good pair is armL `{ el: 30, az: 108, bend: 87, twist: 98, wrist: 19 }` with armR `{ el: 32, az: 82, bend: 85, twist: 80, wrist: 52 }`.
- **Arm anchors sit inside the limb.** `armL/R`, `forearmL/R` and `elbowL/R` are on the bone's centre line, not the skin. A hand aimed at one needs an `off` of about 3–4 cm outward, or aim at `wristL/R` instead.
- **Seat anchors sit inside the glutes.** `seatL/R` are about 6 cm below the hip joint. To cup a hand under someone, use an `off` of about `[0, -0.1, 0]`.
- **Pocket hands:** the `pocketL/R` recipe sinks into a thigh that is raised forward. Move the hand off it, or lower the knee.
- **Hand-to-hand holds are touchy.** A 1 cm change in `off` can jump the depth from 2 cm to 4.5 cm. Aim for 2.7 cm or less so small rig changes don't tip a pose over.
- **Props aren't checked.** The collision report knows nothing about walls, boxes or benches, so check those by eye in the side view.
- **A pose can flip.** The app's flip button mirrors a pose, and the report checks both versions (marked `(m)`). They should always give the same numbers; if they don't, that's a rig bug.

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
