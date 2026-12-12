import { mapLines } from './lines'
import {
  parse,
  type DisplayOptions,
  type GeneratedLine,
  type GeneratedToken,
  type ParseOptions,
} from 'sugar-high/core'

type HighlightToken = Omit<GeneratedToken, 'children'> & {
  value: string
}

type HighlightLine = Omit<GeneratedLine, 'children'> & {
  tokens: HighlightToken[]
}

type HighlightResult = {
  lines: HighlightLine[]
}

export type HighlightProps = DisplayOptions & {
  code: string
  /** Language configuration imported from `sugar-high/lang/<language>`. */
  lang?: ParseOptions
  render: (result: HighlightResult) => React.ReactNode
}

/** Parse and generate highlighted tokens while leaving all React markup to the consumer. */
export function Highlight({ code, lang, cx, mark, markLine, render }: HighlightProps) {
  const lines = mapLines(
    parse(code, lang),
    { cx, mark, markLine },
    (tokenType, value, properties): HighlightToken => ({
      type: 'element', tokenType, tagName: 'span', properties, value,
    }),
    (properties, tokens): HighlightLine => ({
      type: 'element', tagName: 'span', properties, tokens,
    })
  )

  return render({ lines })
}
