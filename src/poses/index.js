// All poses, merged.  Each batch file exports an array (see POSES.md).
import seed from './seed.js';
import standing from './standing.js';
import seated from './seated.js';
import playful from './playful.js';
import embrace2 from './embrace2.js';
import motion2 from './motion2.js';
import ground2 from './ground2.js';
import classic2 from './classic2.js';
import soloHim from './soloHim.js';
import soloHer from './soloHer.js';
import embrace3 from './embrace3.js';
import standing3 from './standing3.js';
import seated3 from './seated3.js';
import ground3 from './ground3.js';
import motion3 from './motion3.js';
import playful3 from './playful3.js';
import soloHim2 from './soloHim2.js';
import soloHer2 from './soloHer2.js';
import insta from './insta.js';
import candid from './candid.js';
import soloHim3 from './soloHim3.js';
import soloHer3 from './soloHer3.js';

export const CATEGORIES = [
  ['close', 'Embrace'], ['kiss', 'Kiss'], ['standing', 'Standing'], ['walking', 'Walking'], ['sitting', 'Seated'],
  ['lying', 'Lying'], ['playful', 'Playful'], ['lifts', 'Lifts'], ['romantic', 'Romantic'], ['classic', 'Classic'], ['candid', 'Candid'],
  ['portrait', 'Portrait'], ['leaning', 'Leaning'], ['insta', 'Insta'],
];
export const POSES = [...seed, ...standing, ...seated, ...playful, ...embrace2, ...motion2, ...ground2, ...classic2, ...soloHim, ...soloHer,
  ...embrace3, ...standing3, ...seated3, ...ground3, ...motion3, ...playful3, ...soloHim2, ...soloHer2,
  ...insta, ...candid, ...soloHim3, ...soloHer3];
export default POSES;
