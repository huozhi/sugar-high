export function onCommentStart(currentChar: any, nextChar: any): 1 | 0;
export function onCommentStartWithHash(curr: string, next: string | undefined): 1 | 0 | 2;
export function onCommentEnd(prev: string, curr: string, index?: number, code?: string, start?: number): 1 | 0 | 2;
export function onNestedCommentEnd(prev: string, curr: string, index: number, code: string, start: number): 1 | 0 | 2;
