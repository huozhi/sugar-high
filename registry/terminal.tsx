import { AnsiText } from '@/components/ansi-text'
import { CodeFrame, type CodeFrameProps } from '@/components/code-frame'

export type TerminalProps = Omit<CodeFrameProps, 'copy' | 'children'> & {
  /** The command to show and copy. */
  command: string
  /** What the command prints, with its ANSI colors. */
  output?: string
}

/** Works in Server Components. */
export function Terminal({ command, output, ...props }: TerminalProps) {
  return (
    <CodeFrame {...props} copy={command}>
      <pre className="overflow-x-auto p-4 leading-[1.7] text-(--sh-identifier)">
        <span className="before:text-muted-foreground before:content-['$_']">{command}</span>
        {output && <>{'\n'}<AnsiText>{output.replace(/\n$/, '')}</AnsiText></>}
      </pre>
    </CodeFrame>
  )
}
