export const keywords: Set<string>;
export const typeKeywords: Set<string>;
import { onCommentEnd } from '../presets/clike-base.js';
import { onCommentStart } from '../presets/clike-base.js';
export { onCommentEnd, onCommentStart };
export { tripleQuoted as onLiteral } from '../presets/strings.js';
export { quotedName as word } from '../presets/strings.js';
