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

export const CATEGORIES = [
  ['close', 'Embrace'], ['kiss', 'Kiss'], ['standing', 'Standing'], ['walking', 'Walking'], ['sitting', 'Seated'],
  ['lying', 'Lying'], ['playful', 'Playful'], ['lifts', 'Lifts'], ['romantic', 'Romantic'], ['classic', 'Classic'], ['candid', 'Candid'],
  ['portrait', 'Portrait'], ['leaning', 'Leaning'],
];
export const POSES = [...seed, ...standing, ...seated, ...playful, ...embrace2, ...motion2, ...ground2, ...classic2, ...soloHim, ...soloHer];
export default POSES;
