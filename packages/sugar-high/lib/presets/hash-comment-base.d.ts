export function onCommentStart(currentChar: string): 1 | 0;
export function onCommentEnd(_prevChar: string, currChar: string): 1 | 0;
export function onCommentAfter(before: RegExp): (curr: string, _next: string, index: number, code: string) => 1 | 0;
