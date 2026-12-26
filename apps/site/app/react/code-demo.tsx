'use client'

import { useState } from 'react'
import { ThemedCode } from '../components/react-themes'
import { DemoCard, Setting } from './demo-card'

const source = `function Greeting({ name }) {
  const hi = greet(new Date())

  return (
    <p className="greeting">
      {hi}, {name}!
    </p>
  )
}`

export function CodeDemo() {
  const [lineNumbers, setLineNumbers] = useState(true)
  const [highlight, setHighlight] = useState(true)
  const [focus, setFocus] = useState(false)
  const props = [
    lineNumbers && ' lineNumbers',
    highlight && ' highlightLines={[2]}',
    focus && ' focusLines={[[4, 8]]}',
  ].filter(Boolean).join('')

  return (
    <DemoCard
      title="greeting.jsx"
      className="react-code-demo"
      settings={
        <div className="react-demo__settings">
          <Setting label="line numbers" checked={lineNumbers} onChange={setLineNumbers} />
          <Setting label="highlight" checked={highlight} onChange={setHighlight} />
          <Setting label="focus" checked={focus} onChange={setFocus} />
        </div>
      }
    >
      <ThemedCode
        lang="javascript"
        padding="8px"
        lineNumbers={lineNumbers}
        highlightLines={highlight ? [2] : undefined}
        focusLines={focus ? [[4, 8]] : undefined}
      >
        {source}
      </ThemedCode>
      <ThemedCode className="react-usage" lang="javascript">
        {`<Code${props}>\n  {source}\n</Code>`}
      </ThemedCode>
    </DemoCard>
  )
}
