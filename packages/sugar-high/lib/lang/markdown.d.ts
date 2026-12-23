export const keywords: Set<never>;
export function tokenize(code: string): Array<[number, string]>;
export function annotateLine(line: import('../core.js').AnnotateLine, state?: Record<string, unknown>): void;
import { onCommentEnd } from '../presets/plain-base.js';
import { onCommentStart } from '../presets/plain-base.js';
export { onCommentEnd, onCommentStart };
