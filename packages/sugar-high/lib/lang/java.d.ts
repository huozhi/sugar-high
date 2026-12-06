export const typeKeywords: Set<string>;
export const keywords: Set<string>;
import { onCommentStart } from '../presets/clike-base.js';
import { onCommentEnd } from '../presets/clike-base.js';
export { onCommentStart, onCommentEnd };
export function onLiteral(curr: string, index: number, code: string): number;
