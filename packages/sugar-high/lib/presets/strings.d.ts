export const tripleQuoted: RegExp;
export function literal(
  starts: string,
  ...patterns: RegExp[]
): (curr: string, index: number, code: string) => number;
