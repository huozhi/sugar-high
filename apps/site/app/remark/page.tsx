import { Code } from '@sugar-high/react'
import { renderMarkdown } from './markdown'
import { ProductNav } from '../product-nav'
import { CommandBlock } from '../components/command-block'
import { code as jsCode } from './languages/javascript'
import { code as rustCode } from './languages/rust'
import './page.css'
import '../product-page.css'

export const metadata = {
  title: 'Remark plugin — Sugar High',
  description: 'Highlight fenced code blocks in Markdown with Sugar High and remark.',
}

const usageCode = `import { remark } from 'remark'
import { highlight } from '@sugar-high/remark'
import html from 'remark-html'

const result = await remark()
  .use(highlight)
  .use(html, { sanitize: false })
  .process(markdown)

return result.toString()`

const previewMarkdown = `# Built for Markdown

Sugar High turns fenced code into lightweight, highlighted HTML.

\`\`\`typescript
const message = 'Small API, bright code'
console.log(message)
\`\`\``

function Window({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="product-card">
      <div className="product-card__bar">{title}</div>
      {children}
    </div>
  )
}

async function MarkdownPreview() {
  const html = await renderMarkdown(previewMarkdown)
  return <div className="remark-preview" dangerouslySetInnerHTML={{ __html: html }} />
}

async function CodeExample({ code }: { code: string }) {
  const html = await renderMarkdown(code)
  return <div className="product-code remark-highlighted" dangerouslySetInnerHTML={{ __html: html }} />
}

export default function RemarkPage() {
  return (
    <div className="product-page remark-product">
      <ProductNav active="remark" />
      <div className="product-shell">
        <header className="product-hero">
          <h1>Remark plugin</h1>
          <CommandBlock command="npm install @sugar-high/remark" />
        </header>

        <section className="product-section">
          <div className="product-section__head">
            <h2>Markdown to HTML</h2>
            <p>Transform fenced code into highlighted HTML.</p>
          </div>
          <div className="remark-demo-grid">
            <Window title="readme.md">
              <div className="remark-source">
                <pre>{previewMarkdown}</pre>
              </div>
            </Window>
            <Window title="Rendered HTML">
              <MarkdownPreview />
            </Window>
          </div>
        </section>

        <section className="product-section">
          <div className="product-section__head">
            <h2>Usage</h2>
          </div>
          <Window title="remark-plugin.js">
            <Code className="product-code" wrapLongLines={false} lang="javascript">
              {usageCode}
            </Code>
          </Window>
        </section>

        <section className="product-section">
          <div className="product-section__head">
            <h2>Across languages</h2>
            <p>Use every language supported by Sugar High.</p>
          </div>
          <div className="remark-examples">
            <Window title="script.js">
              <CodeExample code={jsCode} />
            </Window>
            <Window title="mod.rs">
              <CodeExample code={rustCode} />
            </Window>
          </div>
        </section>
      </div>
    </div>
  )
}
