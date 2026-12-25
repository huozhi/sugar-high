'use client'

import { useEffect, useRef, useState } from 'react'
import { parse } from 'sugar-high/core'
import { languages } from 'sugar-high/lang'
import './streaming-demo.css'

const samples = [
  {
    lang: 'typescript',
    code: `// Highlight again whenever a chunk arrives
export function Reply({ stream }: { stream: AsyncIterable<string> }) {
  const [code, setCode] = useState('')
  useEffect(() => {
    readChunks(stream, chunk => setCode(current => current + chunk))
  }, [stream])
  return <Code lang="tsx" className="reply">{code}</Code>
}`,
  },
  {
    lang: 'python',
    code: `@app.post("/chat")
async def chat(request: ChatRequest) -> StreamingResponse:
    """Stream the model's reply as it's written."""
    async def chunks():
        async for event in client.stream(request.messages, limit=1024):
            if event.type == "text":
                yield f"data: {event.text}\\n\\n"
    return StreamingResponse(chunks(), media_type="text/event-stream")`,
  },
  {
    lang: 'html',
    code: `<p id="reply" class="message">Thinking…</p>
<script type="module">
  const reply = document.querySelector('#reply')
  const { body } = await fetch('/api/chat', { method: 'POST' })
  for await (const chunk of body.pipeThrough(new TextDecoderStream())) {
    reply.textContent += chunk // Show it right away
  }
</script>`,
  },
].map(sample => ({
  ...sample,
  config: languages.find(({ id }) => id === sample.lang)?.config,
  // One word at a time, with the whitespace before it.
  chunks: sample.code.match(/\s*\S+/g) ?? [],
}))

const WORD_MS = 70
const LINE_MS = 150
const HOLD_MS = 1800
// Every sample has eight lines. A blank line separates it from the next one.
const BLOCK_LINES = 9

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
    return <div key={index}>{words}{'\n'}</div>
  })
}

export default function StreamingDemo() {
  const sectionRef = useRef<HTMLElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  // Without JavaScript or motion, the complete first sample stays in place.
  const [{ block, count }, setPosition] = useState({ block: 0, count: samples[0].chunks.length })
  const { chunks } = samples[block % samples.length]

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setEnabled(true)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 })
    observer.observe(sectionRef.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || paused) return
    const done = count === chunks.length
    const delay = done ? HOLD_MS : chunks[count].includes('\n') ? LINE_MS : WORD_MS
    const timer = setTimeout(() => {
      setPosition(done ? { block: block + 1, count: 1 } : { block, count: count + 1 })
    }, delay)
    return () => clearTimeout(timer)
  }, [visible, paused, block, count, chunks])

  const current = chunks.slice(0, count).join('')
  const lines = block * BLOCK_LINES + current.split('\n').length
  const shown = block ? [block - 1, block] : [block]

  return (
    <section className="streaming" ref={sectionRef} aria-labelledby="streaming-title">
      <h2 id="streaming-title">Made for streaming</h2>
      <div className="streaming__window" role="img" aria-label="Code highlighted while it streams in">
        <div className="streaming__track" style={{ '--line': lines } as React.CSSProperties}>
          {shown.map(id => {
            const sample = samples[id % samples.length]
            return (
              <div key={id} className="streaming__block" style={{ '--line': id * BLOCK_LINES } as React.CSSProperties}>
                <StreamedCode code={id === block ? current : sample.code} config={sample.config} />
              </div>
            )
          })}
        </div>
      </div>
      {enabled && (
        <button type="button" className="streaming__toggle" onClick={() => setPaused(value => !value)}>
          {paused ? 'Play' : 'Pause'}
        </button>
      )}
    </section>
  )
}
