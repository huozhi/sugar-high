'use client'

import { memo } from 'react'
import { parse, type ParsedLine } from 'sugar-high/core'
import { CodeFrame, languageConfig, type CodeFrameProps } from '@/components/code-frame'

export type StreamingCodeProps = Omit<CodeFrameProps, 'copy' | 'children'> & {
  /** The code received so far. */
  code: string
  /** A name, alias, or file extension, such as `tsx`. Defaults to the extension of `title`. */
  language?: string
  /** Fade new words in while the reply is still arriving. */
  streaming?: boolean
}

/** Finished lines do not render again. Offsets as keys keep shown words in place, so only new ones fade in. */
const Line = memo(
  function Line({ tokens }: Pick<ParsedLine, 'tokens'>) {
    let offset = 0
    return (
      <span className="block min-h-[1lh]">
        {tokens.flatMap(({ type, value }) =>
          (value.match(/\s*\S+|\s+$/g) ?? []).map((word) => {
            const key = offset
            offset += word.length
            return (
              <span
                key={key}
                style={{ color: `var(--sh-${type})` }}
                className="in-data-streaming:animate-in in-data-streaming:fade-in transition-colors duration-300 motion-reduce:animate-none"
              >
                {word}
              </span>
            )
          })
        )}
      </span>
    )
  },
  (prev, next) =>
    prev.tokens.length === next.tokens.length &&
    prev.tokens.every(({ type, value }, i) => type === next.tokens[i].type && value === next.tokens[i].value)
)

/** Highlight code while it arrives, such as a reply from a language model. */
export function StreamingCode({
  code,
  title,
  language = title?.split('.').pop(),
  streaming = false,
  ...props
}: StreamingCodeProps) {
  const { lines } = parse(code.replace(/\r?\n$/, ''), languageConfig(language))
  return (
    <CodeFrame {...props} title={title} copy={code} data-streaming={streaming || undefined} aria-busy={streaming}>
      <pre className="overflow-x-auto px-4 py-3 leading-[1.7]">
        <code>
          {lines.map(({ tokens }, index) => (
            <Line key={index} tokens={tokens} />
          ))}
        </code>
      </pre>
    </CodeFrame>
  )
}
