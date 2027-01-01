export const typeKeywords: Set<string>;
export const keywords: Set<string>;
import { onCommentStart } from '../presets/clike-base.js';
import { onCommentEnd } from '../presets/clike-base.js';
export { onCommentStart, onCommentEnd };
export { tripleQuoted as onLiteral } from '../presets/strings.js';
