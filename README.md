# Duet

A phone web app of couple pose ideas, built for the two of us. The 3D mannequins are scaled to our real heights (6'1" and 5'8", changeable in Settings), so every pose shows where each of you actually reaches.

- **Browse:** search by mood, place or vibe, filter by category, and save favourites to make a shot list for the day.
- **Detail:** turn the pose in 3D (drag, pinch, or the Front / ¾ / Side / Above buttons), flip which side each person stands on, and read 2–4 directions for you both and the photographer.
- **Line it up:** opens the rear camera with the pose ghosted over the viewfinder. Drag it, pinch it and twist it onto the two of you, then take the shot.

## Layout
- `src/rig.js`: the skeleton, the pose solver (FK, two-bone IK for touch points, look-at, auto-grounding) and the mirror function
- `src/mannequin.js`: the meshes; `src/stage.js`: the scene, props and camera framing
- `src/poses/*.js`: pose data. The format is described in [POSES.md](POSES.md)
- `src/app.js`, `index.html`, `styles.css`: the app

## Dev
```
python3 tools/serve.py 8795        # no-cache dev server
jsc -m tests/rig_test.js           # engine checks: heights, contacts, grounding, mirroring, data
<venv>/bin/python tests/e2e.py [--webkit] [--shots DIR]
<venv>/bin/python tools/sheet.py FILE [--only ids] [--big]   # contact sheet for reviewing poses
python3 build.py                   # stamp sw.js before publishing
```
`jsc` lives at `/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc`. The camera needs https, which GitHub Pages provides.
