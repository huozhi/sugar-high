import { Diff } from '@sugar-high/react/core'
import { CodeFrame, languageConfig, type CodeFrameProps } from '@/components/code-frame'

export type CodeDiffProps = Omit<CodeFrameProps, 'copy' | 'children'> & {
  /** A name, alias, or file extension, such as `tsx`. Defaults to the extension of `title`. */
  language?: string
  lineNumbers?: boolean
} & (
    | { before: string; after: string; patch?: undefined }
    /** A unified patch, such as the output of `git diff`. */
    | { patch: string; before?: undefined; after?: undefined }
  )

/** Works in Server Components. Every line keeps its syntax colors. */
export function CodeDiff({
  before,
  after,
  patch,
  title,
  language = title?.split('.').pop(),
  lineNumbers = false,
  ...props
}: CodeDiffProps) {
  const source = patch === undefined ? { before, after } : { patch }
  return (
    <CodeFrame {...props} title={title} copy={patch ?? after}>
      <Diff
        {...source}
        lang={languageConfig(language)}
        lineNumbers={lineNumbers}
        wrapLongLines={false}
        style={{ lineHeight: 1.7 }}
      />
    </CodeFrame>
  )
}
