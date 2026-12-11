// The pose the avatar bodies are sculpted and skinned in (arms out a little, legs apart, so nothing merges).
// Changing it, or anything in sculpt.js's bodySpec, needs a re-bake: python3 tools/bake.py
export const BIND = { armL: { el: 40, az: 8, bend: 8 }, armR: { el: 40, az: 8, bend: 8 }, legL: { side: 7 }, legR: { side: 7 } };
