// All poses, merged.  Each batch file exports an array (see POSES.md).
import seed from './seed.js';
import standing from './standing.js';
import seated from './seated.js';
import playful from './playful.js';

export const CATEGORIES = [
  ['close', 'Embrace'], ['kiss', 'Kiss'], ['standing', 'Standing'], ['walking', 'Walking'], ['sitting', 'Seated'],
  ['lying', 'Lying'], ['playful', 'Playful'], ['lifts', 'Lifts'], ['romantic', 'Romantic'], ['classic', 'Classic'], ['candid', 'Candid'],
  ['portrait', 'Portrait'], ['leaning', 'Leaning'],
];
export const POSES = [...seed, ...standing, ...seated, ...playful];
export default POSES;
