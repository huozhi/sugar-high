export const keywords: Set<string>;
export const typeKeywords: Set<string>;
import { onCommentEnd } from '../presets/hash-comment-base.js';
import { onCommentStart } from '../presets/hash-comment-base.js';
export { onCommentEnd, onCommentStart };
export { tripleQuoted as onLiteral } from '../presets/strings.js';
