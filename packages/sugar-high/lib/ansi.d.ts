import type { ParsedCode, TokenType } from './core.js'

export type AnsiOptions = {
  /**
   * Foreground color for each token type: a hex color such as `'#8fa8c9'` or an SGR value such as `35`.
   * An empty string or any other CSS color leaves a token uncolored. Accepts a theme palette.
   */
  colors?: Partial<Record<TokenType, string | number>>
}

/** Color parsed code for a terminal. Control characters in the source are shown, not sent. */
export function ansi(parsed: ParsedCode, options?: AnsiOptions): string
