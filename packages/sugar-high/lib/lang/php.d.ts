export const keywords: Set<string>;
export const typeKeywords: Set<string>;
export function onCommentStart(curr: any, next: any): 1 | 0 | 2;
export function onCommentEnd(prev: any, curr: any, index?: number, code?: string, start?: number): 1 | 0 | 2;
