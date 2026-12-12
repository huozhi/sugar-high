import { CopyButton } from './copy-button'
import './command-block.css'

export function CommandBlock({ command }: { command: string }) {
  return (
    <div className="command-block">
      <code>{command}</code>
      <CopyButton codeSnippet={command} aria-label="Copy command" />
    </div>
  )
}
