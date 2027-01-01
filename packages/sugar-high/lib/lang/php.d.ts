export const keywords: Set<string>;
export const typeKeywords: Set<string>;
export { heredoc as onLiteral } from '../presets/strings.js';
export function onCommentStart(curr: any, next: any): 1 | 0 | 2;
export function onCommentEnd(prev: any, curr: any): 1 | 0 | 2;
