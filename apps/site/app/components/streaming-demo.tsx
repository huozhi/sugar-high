'use client'

import { useEffect, useRef, useState } from 'react'
import { Diff } from '@sugar-high/react'
import type { LanguageName } from 'sugar-high'
import { parse } from 'sugar-high/core'
import { languages } from 'sugar-high/lang'
import './streaming-demo.css'

// Every sample has seven lines, and its edit adds one row to the diff.
const samples = ([
  {
    lang: 'typescript',
    prompt: 'Show line numbers',
    edit: ['className="reply"', 'lineNumbers'],
    code: `export function Reply({ stream }: { stream: AsyncIterable<string> }) {
  const [code, setCode] = useState('')
  useEffect(() => {
    readChunks(stream, chunk => setCode(current => current + chunk))
  }, [stream])
  return <Code lang="tsx" className="reply">{code}</Code>
}`,
  },
  {
    lang: 'python',
    prompt: 'Allow longer replies',
    edit: ['1024', '4096'],
    code: `@app.post("/chat")
async def chat(request: ChatRequest) -> StreamingResponse:
    async def chunks():
        async for event in client.stream(request.messages, limit=1024):
            if event.type == "text":
                yield f"data: {event.text}\\n\\n"
    return StreamingResponse(chunks(), media_type="text/event-stream")`,
  },
  {
    lang: 'html',
    prompt: 'Keep the newest text in view',
    edit: ['right away\n', 'right away\n    reply.scrollTop = reply.scrollHeight\n'],
    code: `<script type="module">
  const reply = document.querySelector('#reply')
  const { body } = await fetch('/api/chat', { method: 'POST' })
  for await (const chunk of body.pipeThrough(new TextDecoderStream())) {
    reply.textContent += chunk // Show it right away
  }
</script>`,
  },
] satisfies { lang: LanguageName, prompt: string, edit: [string, string], code: string }[]).map(sample => ({
  ...sample,
  edited: sample.code.replace(sample.edit[0], sample.edit[1]),
  config: languages.find(({ id }) => id === sample.lang)?.config,
  // One word at a time, with the whitespace before it.
  chunks: sample.code.match(/\s*\S+/g) ?? [],
}))

const WORD_MS = 70
const LINE_MS = 150
// After the last word: pause, show the request, then show the edit.
const HOLD_MS = [500, 1100, 3200]
// Eight diff rows, half a row of space, and the request. A blank line separates it from the next sample.
const BLOCK_ROWS = 10.5

/** Highlight the code received so far. Offsets as keys keep shown words mounted, so only new ones fade in. */
function StreamedCode({ code, config }: { code: string, config: (typeof samples)[number]['config'] }) {
  let offset = 0
  return parse(code, config).lines.map((line, index) => {
    const words = line.tokens.flatMap(({ type, value }) =>
      (value.match(/\s*\S+|\s+$/g) ?? []).map(word => {
        const key = offset
        offset += word.length
        return <span key={key} style={{ color: `var(--sh-${type})` }}>{word}</span>
      }))
    offset++
    return <div key={index} className="streaming__line">{words}{'\n'}</div>
  })
}

function Sample({ sample, count }: { sample: (typeof samples)[number], count: number }) {
  const { chunks, config, code, edited, lang, prompt } = sample
  const step = count - chunks.length
  return (
    <>
      {step < 2
        ? <StreamedCode code={chunks.slice(0, count).join('')} config={config} />
        : <Diff before={code} after={edited} lang={lang} lineNumbers={false} wrapLongLines={false} padding="0px" />}
      {step > 0 && <div className="streaming__prompt">› {prompt}</div>}
    </>
  )
}

export default function StreamingDemo() {
  const sectionRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  // Without JavaScript or motion, the finished edit of the first sample stays in place.
  const [{ block, count }, setPosition] = useState({ block: 0, count: samples[0].chunks.length + 2 })
  const { chunks } = samples[block % samples.length]

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 })
    observer.observe(sectionRef.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const step = count - chunks.length
    const delay = step >= 0 ? HOLD_MS[step] : chunks[count].includes('\n') ? LINE_MS : WORD_MS
    const timer = setTimeout(() => {
      setPosition(step === 2 ? { block: block + 1, count: 1 } : { block, count: count + 1 })
    }, delay)
    return () => clearTimeout(timer)
  }, [visible, block, count, chunks])

  const rows = count > chunks.length ? BLOCK_ROWS - 1 : chunks.slice(0, count).join('').split('\n').length
  const lines = block * BLOCK_ROWS + rows
  const shown = block ? [block - 1, block] : [block]

  return (
    <section className="streaming" ref={sectionRef} aria-labelledby="streaming-title">
      <h2 id="streaming-title">Made for streaming</h2>
      <div className="streaming__window" role="img" aria-label="Code highlighted while it streams in, then a diff of a requested edit">
        <div className="streaming__track" style={{ '--line': lines } as React.CSSProperties}>
          {shown.map(id => {
            const sample = samples[id % samples.length]
            return (
              <div key={id} className="streaming__block" style={{ '--line': id * BLOCK_ROWS } as React.CSSProperties}>
                <Sample sample={sample} count={id === block ? count : sample.chunks.length + 2} />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
