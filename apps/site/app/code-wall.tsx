'use client'

import { useContext, type CSSProperties, type ReactNode, type TouchEvent } from 'react'
import { Code } from '@sugar-high/react'
import {
  LIVE_EDITOR_THEME_PRESETS,
  plateToShVarMap,
} from './live-editor-presets'
import { ProductNav } from './product-nav'
import { SyntaxThemeContext } from './syntax-theme-context'

const EXAMPLES = [
  [
    'lib.rs',
    `\
use std::fmt::Display;
pub fn label<T: Display>(x: T, y: T) -> String {
    format!("({}, {})", x, y)
}
fn main() {
    let point = label(3, 4);
    println!("point: {point}");
}`,
    3,
  ],
  [
    'palette.ts',
    `\
import { highlight } from 'sugar-high'
import { languages } from 'sugar-high/lang'
export function render(source: string, id: string) {
  const language = languages.find(item => item.id === id)
  const html = highlight(source, { lang: language?.config })
  return '<pre><code>' + html + '</code></pre>'
}
export const supported = languages.map(({ id }) => id)`,
    3,
  ],
  [
    'theme.css',
    `\
:root {
  --surface: #f6f8fa;
  --text: #24292f;
}
.card { color: var(--text); background: var(--surface); }
@media (prefers-color-scheme: dark) {
  :root { --surface: #202124; --text: #f5f5f5; }
}`,
    7,
  ],
  [
    'geometry.ts',
    `\
type Point = { readonly x: number; y: number }
const origin: Point = { x: 0, y: 0 }
const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y)
const target = { x: 3, y: 4 }
console.log(distance(origin, target))`,
    3,
  ],
  [
    'preview.jsx',
    `\
import { Code } from '@sugar-high/react'
export function Preview({ title, source, lines }) {
  const options = { title, lineNumbers: true }
  return (
    <section className="preview" aria-label={title}>
      <Code {...options} highlightLines={lines}>{source}</Code>
    </section>
  )
}`,
    3,
  ],
  [
    'literals.js',
    `\
const path = /^[/][\\w-]+[/]$/u
// Slashes in comments are not regex delimiters
const afterBlock = /foo/g.exec('foo')?.[0]
// Regex vs division (tokenizer stress test)
const mixed = 12 / /\\d+/.test('3') ? 1 : 0
console.log(path.test('/docs/'), afterBlock, mixed)`,
    5,
  ],
  [
    'query.py',
    `\
from dataclasses import dataclass
@dataclass(frozen=True)
class Filter:
    field: str
    value: str
active = Filter("status", "open")
query = f"{active.field} = :{active.field}"
print(query)`,
    7,
  ],
  [
    'posts.sql',
    `\
SELECT posts.title, authors.name, posts.created_at
FROM posts INNER JOIN authors ON authors.id = posts.author_id
WHERE posts.published = true AND posts.lang = 'en'
ORDER BY posts.created_at DESC, posts.title ASC
LIMIT 20;
SELECT tags.name, COUNT(*) AS frequency
FROM tags JOIN post_tags ON tags.id = post_tags.tag_id
GROUP BY tags.name ORDER BY frequency DESC;`,
    4,
  ],
  [
    'release.diff',
    `\
diff --git a/config/release.json b/config/release.json
@@ -1,5 +1,5 @@
 {
-  "channel": "beta",
+  "channel": "stable",
   "region": "eu-central"
 }`,
  ],
] as const

// Keep the full text in the flow while the typing mask moves over it.
function Example({ index }: { index: number }) {
  const [name, code, highlight] = EXAMPLES[index]
  return (
    <Code
      extension={name.split('.').pop()}
      highlightLines={highlight ? [highlight] : undefined}
      padding="0"
      preformatted={false}
    >
      {code}
    </Code>
  )
}

function reveal(banner: HTMLElement, point: { clientX: number; clientY: number }) {
  const rect = banner.getBoundingClientRect()
  banner.style.setProperty('--reveal-x', `${point.clientX - rect.left}px`)
  banner.style.setProperty('--reveal-y', `${point.clientY - rect.top}px`)
}

function clearReveal(banner: HTMLElement) {
  banner.style.removeProperty('--reveal-x')
  banner.style.removeProperty('--reveal-y')
  delete banner.dataset.touching
}

// Touch events keep tracking the finger after native scrolling cancels the pointer.
function trackTouch(event: TouchEvent<HTMLDivElement>) {
  const banner = event.currentTarget
  if (event.touches.length !== 1) return clearReveal(banner)
  banner.dataset.touching = ''
  reveal(banner, event.touches[0])
}

export default function CodeWall({ children }: { children: ReactNode }) {
  const theme = useContext(SyntaxThemeContext)
  const preset = LIVE_EDITOR_THEME_PRESETS[theme?.themeIndex ?? 0]
  const dark = theme?.previewMode === 'dark' && !!preset.colorsDark
  const colors = dark ? preset.colorsDark ?? preset.colors : preset.colors

  return (
    <header
      className="home-intro"
      data-dark={dark}
      style={{
        ...plateToShVarMap(colors),
        '--intro-surface': dark ? colors.background : 'white',
      } as CSSProperties}
    >
      <ProductNav dark={dark} />
      <div
        className="home-banner"
        onPointerMove={event => {
          if (event.pointerType !== 'touch') reveal(event.currentTarget, event)
        }}
        onPointerLeave={event => {
          if (event.pointerType !== 'touch') clearReveal(event.currentTarget)
        }}
        onTouchStart={trackTouch}
        onTouchMove={trackTouch}
        onTouchEnd={event => clearReveal(event.currentTarget)}
        onTouchCancel={event => clearReveal(event.currentTarget)}
      >
        <div className="code-wall">
          <div className="code-wall__examples" aria-hidden="true">
            {[0, 4, 7, 2].map(start => (
              <div key={start}>
                {EXAMPLES.map((_, i) => (
                  <Example key={i} index={(start + i) % EXAMPLES.length} />
                ))}
              </div>
            ))}
          </div>
          <div className="code-wall__veil" aria-hidden="true" />
          <button
            type="button"
            aria-label="Switch syntax theme"
            onClick={() => theme?.setThemeIndex(i => (i + 1) % LIVE_EDITOR_THEME_PRESETS.length)}
          />
        </div>
        {children}
      </div>
    </header>
  )
}
