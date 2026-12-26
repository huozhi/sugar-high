import type { ParsedCode, TokenType } from './core.js'

export type AnsiOptions = {
  /**
   * SGR foreground color for each token type, such as `35` or `'38;2;143;168;201'`.
   * An empty string leaves a token uncolored.
   */
  colors?: Partial<Record<TokenType, string | number>>
}

/** Color parsed code for a terminal. Control characters in the source are shown, not sent. */
export function ansi(parsed: ParsedCode, options?: AnsiOptions): string
