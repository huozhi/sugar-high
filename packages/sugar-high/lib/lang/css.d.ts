export const keywords: Set<string>;
export const word: RegExp;
export function onCommentStart(currentChar: any, nextChar: any): 2 | 0;
export { onCommentEnd } from '../presets/clike-base.js';
export function onLiteral(curr: any, index: any, code: any): any;
export function tokenize(code: string, options: import("../core.js").ParseOptions): [number, string][];
