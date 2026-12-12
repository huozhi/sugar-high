import {
  generate,
  type DisplayOptions,
  type GeneratedProperties,
  type ParsedCode,
  type TokenType,
} from 'sugar-high/core'

/** Build the consumer's output directly when no display customizations are needed. */
export function mapLines<Token, Line>(
  parsed: ParsedCode,
  options: DisplayOptions,
  token: (type: TokenType, value: string, props: GeneratedProperties, index: number) => Token,
  line: (props: GeneratedProperties, tokens: Token[], index: number) => Line
): Line[] {
  // Keep mutable hooks and custom class composition in core.
  if (options.cx || options.mark || options.markLine) {
    return generate(parsed, options).map(({ properties, children }, index) =>
      line(
        properties,
        children.map(({ tokenType, children, properties }, i) =>
          token(tokenType, children[0].value, properties, i)
        ),
        index
      )
    )
  }

  return parsed.lines.map(({ annotations, tokens }, index) => {
    let className = 'sh__line'
    for (const annotation of annotations) className += ' sh__line--' + annotation
    return line(
      { className, style: {} },
      tokens.map(({ type, value }, i) =>
        token(type, value, {
          className: 'sh__token--' + type,
          style: { color: `var(--sh-${type})` },
        }, i)
      ),
      index
    )
  })
}
