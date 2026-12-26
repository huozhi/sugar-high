import type { ParsedCode, TokenType } from './core.js'

export type AnsiOptions = {
  /**
   * Foreground color for each token type: a hex color such as `'#8fa8c9'` or a foreground SGR code.
   * Supports 30–37, 39, 90–97, indexed colors (`38;5;n`) and RGB (`38;2;r;g;b`).
   * Other values leave a token uncolored. Accepts a theme palette.
   */
  colors?: Partial<Record<TokenType, string | number>>
}

/** Color parsed code for a terminal. Control characters in the source are shown, not sent. */
export function ansi(parsed: ParsedCode, options?: AnsiOptions): string
