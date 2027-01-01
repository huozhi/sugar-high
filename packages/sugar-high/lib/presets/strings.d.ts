export function literal(
  starts: string,
  ...patterns: RegExp[]
): (curr: string, index: number, code: string) => number;
export function heredoc(opening: RegExp): (curr: string, index: number, code: string) => number;
export function tripleQuoted(curr: string, index: number, code: string): number;
