export const keywords: Set<string>;
export function onCommentStart(currentChar: any, _nextChar: any): 1 | 0;
export function onCommentEnd(_prevChar: any, currChar: any): 1 | 0;
export function onLiteral(curr: string, index: number, code: string): number;
