export const keywords: Set<string>;
export const typeKeywords: Set<string>;
import { onCommentEnd } from '../presets/hash-comment-base.js';
import { onCommentStart } from '../presets/hash-comment-base.js';
export { onCommentEnd, onCommentStart };
export function onLiteral(curr: string, index: number, code: string): number;
