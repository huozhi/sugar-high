export const keywords: Set<string>;
export const typeKeywords: Set<string>;
import { onNestedCommentEnd as onCommentEnd } from '../presets/clike-base.js';
import { onCommentStart } from '../presets/clike-base.js';
export { onCommentEnd, onCommentStart };
export function onLiteral(curr: string, index: number, code: string): number;
