export const keywords: Set<string>;
export const typeKeywords: Set<string>;
export function onLiteral(curr: string, index: number, code: string): number;
export function onCommentStart(curr: any, next: any): 1 | 0 | 2;
export function onCommentEnd(prev: any, curr: any): 1 | 0 | 2;
