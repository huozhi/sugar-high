export type TokenType =
  | 'identifier'
  | 'keyword'
  | 'string'
  | 'class'
  | 'property'
  | 'entity'
  | 'jsxliterals'
  | 'sign'
  | 'comment'
  | 'break'
  | 'space'

export type ParsedToken = {
  type: TokenType
  value: string
}

export type MarkToken = {
  type: TokenType
  value: string
  className: string
  style: Record<string, string | number>
  properties: Record<string, string | number | boolean>
}

export type ParsedLine = {
  readonly index: number
  readonly value: string
  readonly tokens: readonly ParsedToken[]
  readonly annotations: readonly string[]
}

export type AnnotateLine = {
  readonly index: number
  readonly value: string
  readonly tokens: readonly ParsedToken[]
  annotations: string[]
}

export type MarkLine = {
  readonly index: number
  readonly value: string
  readonly tokens: readonly ParsedToken[]
  readonly annotations: readonly string[]
  className: string
  style: Record<string, string | number>
  properties: Record<string, string | number | boolean>
}

export type ParsedCode = {
  readonly value: string
  readonly lines: readonly ParsedLine[]
}

export type GeneratedProperties = {
  className: string
  style: Record<string, string | number>
  [name: string]: unknown
}

export type GeneratedText = {
  type: 'text'
  value: string
}

export type GeneratedToken = {
  type: 'element'
  tokenType: TokenType
  tagName: 'span'
  children: GeneratedText[]
  properties: GeneratedProperties
}

export type GeneratedLine = {
  type: 'element'
  tagName: 'span'
  children: GeneratedToken[]
  properties: GeneratedProperties
}

export type DisplayOptions = {
  cx?: Partial<Record<TokenType, string>>
  mark?: (token: MarkToken) => void
  markLine?: (line: MarkLine) => void
}

export type ParseOptions = {
  keywords?: Set<string>
  typeKeywords?: Set<string>
  /** Whether a comment starts at `curr`: `0` no, `1` a line comment, `2` a block comment. */
  onCommentStart?: (curr: string, next: string, index: number, code: string) => number | boolean
  /**
   * Whether a comment ends at `curr`: `0` no, `1` a line comment, `2` a block comment. The comment
   * ends when this is the number that `onCommentStart` returned, so a newline (`1`) does not end a
   * block comment (`2`).
   */
  onCommentEnd?: (
    prev: string,
    curr: string,
    index: number,
    code: string,
    start: number,
  ) => number | boolean
  onLiteral?: (curr: string, index: number, code: string) => number | null | undefined
  /** Separator after a key; the word or quoted string before it is a property. */
  keys?: ':' | '='
  jsx?: boolean
  regex?: boolean
  caseInsensitive?: boolean
  /** Sticky (`y`) pattern for words the default lexer would split, such as CSS `font-size` or Rust `'a`. */
  word?: RegExp
  typescript?: boolean
  tokenize?: (code: string, options: ParseOptions) => Array<[number, string]>
  /** Apply syntax-specific semantic annotations while parsing. */
  annotateLine?: (line: AnnotateLine) => void
}

export function parse(code: string, options?: ParseOptions): ParsedCode
export function render(parsed: ParsedCode, options?: DisplayOptions): string

/** Low-level token API used by language presets and integrations. */
export function tokenize(code: string, options?: ParseOptions): Array<[number, string]>
/** Build renderable line nodes for HTML, React, and syntax-tree integrations. */
export function generate(parsed: ParsedCode, options?: DisplayOptions): GeneratedLine[]

export const SugarHigh: {
  TokenTypes: { [key: number]: string }
  TokenMap: Map<string, number>
}
