export const word: RegExp;
export const keywords: Set<string>;
import { onCommentEnd } from '../presets/clike-base.js';
import { onCommentStart } from '../presets/clike-base.js';
export { onCommentEnd, onCommentStart };
export function onLiteral(curr: string, index: number, code: string): number;
