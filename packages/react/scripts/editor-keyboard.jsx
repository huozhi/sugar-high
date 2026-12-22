'use client'

import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Editor } from '../dist/index.js'

const root = createRoot(document.body)
let editorId = 0

window.mountEditor = ({ text, controlled, readOnly, prevent, composing, select }) => {
  const calls = { tabs: 0, changes: [], inputs: 0 }
  window.calls = calls
  flushSync(() => root.render(
    <>
      <button id="before">Before</button>
      <Editor
        key={++editorId}
        controls={false}
        {...(controlled ? { value: text } : { defaultValue: text })}
        onChange={value => calls.changes.push(value)}
        textareaProps={{
          readOnly,
          onChange: () => calls.inputs++,
          onKeyDown(event) {
            if (event.key !== 'Tab') return
            calls.tabs++
            if (prevent) event.preventDefault()
          },
        }}
      />
      <button id="after">After</button>
    </>
  ))
  const input = document.querySelector('textarea')
  input.focus()
  input.setSelectionRange(0, select ? text.length : 0)
  if (composing) input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
}
