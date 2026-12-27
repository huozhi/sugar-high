'use client'

import { useState } from 'react'
import { CommandBlock } from '../components/command-block'

const components = [
  { name: 'code-block', summary: 'A code block with a filename, copy button, line numbers, and highlighted lines.' },
  { name: 'streaming-code', summary: 'Code in an AI chat. New words fade in as they arrive.' },
  { name: 'code-diff', summary: 'Two versions of a file, or a Git patch, with syntax colors.' },
  { name: 'terminal', summary: 'A command and its real output, in the colors of your page.' },
]

export function ShadcnInstall() {
  const [selected, setSelected] = useState(components[0])
  return (
    <div className="shadcn-install">
      <div className="shadcn-install__names" role="group" aria-label="Component">
        {components.map(component => (
          <button
            key={component.name}
            type="button"
            aria-pressed={component === selected}
            onClick={() => setSelected(component)}
          >
            {component.name}
          </button>
        ))}
      </div>
      <CommandBlock command={`npx shadcn@latest add huozhi/sugar-high/${selected.name}`} />
      <p aria-live="polite">
        {selected.summary}{' '}
        <a href={`https://github.com/huozhi/sugar-high/blob/main/registry/${selected.name}.tsx`}>View source ↗</a>
      </p>
    </div>
  )
}
