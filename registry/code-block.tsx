import type { ComponentProps } from 'react'
import { Code } from '@sugar-high/react/core'
import { CodeFrame, languageConfig, type CodeFrameProps } from '@/components/code-frame'

export type CodeBlockProps = Omit<CodeFrameProps, 'copy' | 'children'> &
  Pick<ComponentProps<typeof Code>, 'lineNumbers' | 'startingLineNumber' | 'highlightLines' | 'focusLines'> & {
    code: string
    /** A name, alias, or file extension, such as `tsx`. Defaults to the extension of `title`. */
    language?: string
  }

/** Works in Server Components, so the highlighter never reaches the browser. */
export function CodeBlock({
  code,
  title,
  language = title?.split('.').pop(),
  lineNumbers,
  startingLineNumber,
  highlightLines,
  focusLines,
  ...props
}: CodeBlockProps) {
  return (
    <CodeFrame {...props} title={title} copy={code}>
      <Code
        lang={languageConfig(language)}
        lineNumbers={lineNumbers}
        startingLineNumber={startingLineNumber}
        highlightLines={highlightLines}
        focusLines={focusLines}
        wrapLongLines={false}
        style={{ lineHeight: 1.7 }}
      >
        {code}
      </Code>
    </CodeFrame>
  )
}
