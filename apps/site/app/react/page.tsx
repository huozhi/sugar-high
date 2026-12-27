import { ReactThemeProvider, ReactThemePicker, ThemeUsage, ThemeNames } from '../components/react-themes'
import { FileTreeDemo } from './file-tree-demo'
import { Props, StyleVariables, codeProps, diffProps, editorProps, fileTreeProps } from './api'
import { CodeDemo } from './code-demo'
import { DiffDemo } from './diff-demo'
import { ShadcnInstall } from './shadcn-install'
import { ProductNav } from '../product-nav'
import { CommandBlock } from '../components/command-block'
import '../product-page.css'
import './page.css'

export const metadata = {
  title: 'React components — Sugar High',
  description: 'Highlighted code blocks, diffs, a code editor, and a file tree for React.',
}

export default function ReactPage() {
  return (
    <ReactThemeProvider>
      <div className="product-page react-product">
        <ProductNav active="react" />
        <div className="product-shell">
          <header className="product-hero">
            <h1>React Components</h1>
            <p>Highlighted code, diffs, and an editor. Small, themeable, and server-ready.</p>
            <CommandBlock command="npm install @sugar-high/react react" />
            <p className="shadcn-hint">Using shadcn/ui? <a href="#shadcn">Add a finished component</a>.</p>
          </header>

          <section className="product-section" id="code">
            <div className="product-section__head">
              <h2><code>{'<Code />'}</code></h2>
              <p>Present code, and highlight or focus the lines that matter.</p>
            </div>
            <ReactThemePicker label="Theme for all examples" />
            <CodeDemo />
            <Props name="Code" rows={codeProps}>
              All components also accept standard div attributes.
            </Props>
          </section>

          <section className="product-section" id="diff">
            <div className="product-section__head">
              <h2><code>{'<Diff />'}</code></h2>
              <p>Compare two versions, or show a patch, without losing syntax highlighting.</p>
            </div>
            <DiffDemo />
            <Props name="Diff" rows={diffProps}>
              Diff also takes <code>theme</code>, <code>controls</code>, <code>padding</code>, <code>fontSize</code>,{' '}
              <code>cx</code>, and <code>mark</code>, as in Code. A patch shows <code>⋯</code> between separate changes.
            </Props>
          </section>

          <section className="product-section react-wide" id="editor">
            <div className="product-section__head">
              <h2><code>{'<Editor />'}</code>{' & '}<code>{'<FileTree />'}</code></h2>
              <p>Edit highlighted code on its own, or add a file tree to switch between files.</p>
            </div>
            <FileTreeDemo />
            <Props name="Editor" rows={editorProps} />
            <Props name="FileTree" rows={fileTreeProps}>
              The tree manages folder expansion and keyboard focus. Your component owns the files and selected path.
            </Props>
          </section>

          <section className="product-section" id="shadcn">
            <div className="product-section__head">
              <h2>shadcn/ui</h2>
              <p>Add a finished component to your project and edit it as your own code.</p>
            </div>
            <div className="react-api"><ShadcnInstall /></div>
          </section>

          <section className="product-section" id="themes">
            <div className="product-section__head">
              <h2>Themes</h2>
              <p>Import a JavaScript theme or pass your own token colors.</p>
            </div>
            <div className="react-api">
              <ThemeUsage />
              <ThemeNames />
            </div>
            <StyleVariables />
            <div className="react-api">
              <a className="react-api__link" href="https://github.com/huozhi/sugar-high/blob/main/packages/react/README.md">
                Read the full React API on GitHub ↗
              </a>
            </div>
          </section>
        </div>
      </div>
    </ReactThemeProvider>
  )
}
