export const keywords: Set<string>;
export const word: RegExp;
export function onCommentStart(currentChar: any, nextChar: any): 1 | 0;
export function onCommentEnd(prevChar: any, currChar: any, index?: number, code?: string, start?: number): 1 | 0;
export function onLiteral(curr: any, index: any, code: any): any;
export function tokenize(code: string, options: import("../core.js").ParseOptions): [number, string][];
