import { ReactThemeProvider, ReactThemePicker, ThemeUsage, ThemeNames } from '../components/react-themes'
import { ReactDemo } from './react-demo'
import { FileTreeDemo } from './file-tree-demo'
import { CodeDemo } from './code-demo'
import { DiffDemo } from './diff-demo'
import { ProductNav } from '../product-nav'
import { CommandBlock } from '../components/command-block'
import '../product-page.css'
import './page.css'

const styleVariables = [
  ['--sh-editor-text-color', 'Editor', 'transparent', 'Textarea text; transparent over highlighted code.'],
  ['--sh-editor-background-color', 'Editor', 'transparent', 'Textarea background.'],
  ['--sh-caret-color', 'Both', 'CanvasText', 'Editor and editable-title caret.'],
  ['--sh-font-family', 'Both', 'Editor monospace; Code inherited', 'Code, textarea, and title font.'],
  ['--sh-font-size', 'Both', 'inherit', 'Code and textarea font size.'],
  ['--sh-padding', 'Both', '1rem', 'Content and header spacing.'],
  ['--sh-line-number-width', 'Both', '2.5rem / auto', 'Line-number gutter width.'],
  ['--sh-control-color', 'Both', 'unset', 'Header control-dot color.'],
  ['--sh-title-color', 'Both', 'unset', 'Header filename color.'],
  ['--sh-line-number-color', 'Both', 'unset', 'Line-number color.'],
  ['--sh-line-highlight-color', 'Code', 'translucent text color', 'Highlighted-line background.'],
  ['--sh-line-dim-opacity', 'Code', '0.35', 'Opacity of lines outside focusLines.'],
  ['--sh-line-add-color', 'Diff, Code', 'translucent green', 'Added-line background.'],
  ['--sh-line-remove-color', 'Diff, Code', 'translucent red', 'Removed-line background.'],
] as const

function Window({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="product-card">
      <div className="product-card__bar">
        <span className="product-card__title">{title}</span>
      </div>
      {children}
    </div>
  )
}

export default function ReactPage() {
  return (
    <ReactThemeProvider>
      <div className="product-page react-product">
        <ProductNav active="react" />
        <div className="product-shell">
          <header className="product-hero">
            <h1>Editor &amp; Code</h1>
            <CommandBlock command="npm install @sugar-high/react react" />
          </header>

          <section className="product-section">
            <div className="product-section__head">
              <h2><code>{'<Code />'}</code></h2>
              <p>Present code with optional line numbers, and highlight or focus the lines that matter.</p>
            </div>
            <ReactThemePicker label="Code theme" />
            <CodeDemo />
          </section>

          <section className="product-section">
            <div className="product-section__head">
              <div className="react-section-title">
                <h2><code>{'<Diff />'}</code></h2>
                <ReactThemePicker compact label="Diff theme" />
              </div>
              <p>Compare two versions, or show a patch, without losing syntax highlighting.</p>
            </div>
            <DiffDemo />
          </section>

          <section className="product-section react-api">
            <div className="product-section__head">
              <div className="react-section-title">
                <h2>Themes</h2>
                <ReactThemePicker compact label="Theme example" />
              </div>
              <p>Import a JavaScript theme or pass your own token colors.</p>
            </div>
            <ThemeUsage />
            <ThemeNames />
          </section>

          <section className="product-section">
            <div className="product-section__head">
              <div className="react-section-title">
                <h2><code>{'<Editor />'}</code></h2>
                <ReactThemePicker compact label="Editor theme" />
              </div>
              <p>A controlled, highlighted editor with optional line numbers.</p>
            </div>
            <Window title="editor-example.tsx"><ReactDemo /></Window>
          </section>

          <section className="product-section">
            <div className="product-section__head">
              <div className="react-section-title">
                <h2><code>{'<FileTree />'}</code></h2>
                <ReactThemePicker compact label="FileTree theme" />
              </div>
              <p>Compose with Editor to edit files, or Code for read-only viewing.</p>
            </div>
            <FileTreeDemo />
          </section>

          <details className="product-section react-api docs-details">
            <summary>API details</summary>
            <div className="product-section__head">
              <p>Props at a glance. All components also accept standard div attributes.</p>
            </div>
            <div className="react-api__component">
              <h3>{'<Code />'}</h3>
              <div className="react-api__table-wrap">
                <table>
                  <thead><tr><th>Prop</th><th>Type / default</th><th>Purpose</th></tr></thead>
                  <tbody>
                    <tr><td><code>children</code></td><td><code>string · required</code></td><td>Source or generated markup to render.</td></tr>
                    <tr><td><code>lang</code></td><td><code>LanguageName</code></td><td>Canonical language; overrides the title.</td></tr>
                    <tr><td><code>theme</code></td><td><code>Theme</code></td><td>JavaScript token and component colors.</td></tr>
                    <tr><td><code>title</code></td><td><code>string</code></td><td>Filename shown in the header and used as a language hint.</td></tr>
                    <tr><td><code>extension</code></td><td><code>string</code></td><td>Legacy language hint when no lang is set.</td></tr>
                    <tr><td><code>controls</code></td><td><code>boolean · false</code></td><td>Shows header controls.</td></tr>
                    <tr><td><code>lineNumbers</code></td><td><code>boolean · false</code></td><td>Shows one-based line numbers.</td></tr>
                    <tr><td><code>highlightLines</code></td><td><code>(number | [number, number])[]</code></td><td>Highlights lines and inclusive ranges.</td></tr>
                    <tr><td><code>focusLines</code></td><td><code>(number | [number, number])[]</code></td><td>Dims every other line until the block is hovered.</td></tr>
                    <tr><td><code>cx</code></td><td><code>HighlightOptions['cx']</code></td><td>Maps token types to classes.</td></tr>
                    <tr><td><code>mark</code></td><td><code>HighlightOptions['mark']</code></td><td>Mutates generated token properties.</td></tr>
                    <tr><td><code>markLine</code></td><td><code>HighlightOptions['markLine']</code></td><td>Mutates generated line properties.</td></tr>
                    <tr><td><code>preformatted</code></td><td><code>boolean · true</code></td><td>Uses a pre and code wrapper.</td></tr>
                    <tr><td><code>asMarkup</code></td><td><code>boolean · false</code></td><td>Treats children as highlighted HTML.</td></tr>
                    <tr><td><code>lineNumbersWidth</code></td><td><code>string</code></td><td>Sets the line-number gutter width.</td></tr>
                    <tr><td><code>padding</code></td><td><code>string</code></td><td>Sets code content padding.</td></tr>
                    <tr><td><code>fontSize</code></td><td><code>string | number</code></td><td>Sets the code font size.</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="react-api__component">
              <h3>{'<Diff />'}</h3>
              <div className="react-api__table-wrap">
                <table>
                  <thead><tr><th>Prop</th><th>Type / default</th><th>Purpose</th></tr></thead>
                  <tbody>
                    <tr><td><code>before</code>, <code>after</code></td><td><code>string</code></td><td>The two versions to compare, line by line.</td></tr>
                    <tr><td><code>patch</code></td><td><code>string</code></td><td>A unified patch, such as the output of git diff. Use it instead of before and after.</td></tr>
                    <tr><td><code>lang</code></td><td><code>LanguageName</code></td><td>Language of the code, not diff; overrides the title.</td></tr>
                    <tr><td><code>title</code></td><td><code>string</code></td><td>Filename shown in the header and used as a language hint.</td></tr>
                    <tr><td><code>lineNumbers</code></td><td><code>boolean · true</code></td><td>Shows the old and new line numbers.</td></tr>
                    <tr><td><code>wrapLongLines</code></td><td><code>boolean · true</code></td><td>Wraps long lines; otherwise they scroll.</td></tr>
                  </tbody>
                </table>
              </div>
              <p>Diff also takes <code>theme</code>, <code>controls</code>, <code>padding</code>, <code>fontSize</code>, <code>cx</code>, and <code>mark</code>, as in Code. A patch shows <code>⋯</code> between separate changes.</p>
            </div>
            <div className="react-api__component">
              <h3>{'<Editor />'}</h3>
              <div className="react-api__table-wrap">
                <table>
                  <thead><tr><th>Prop</th><th>Type / default</th><th>Purpose</th></tr></thead>
                  <tbody>
                    <tr><td><code>value</code></td><td><code>string · ''</code></td><td>Controlled source text.</td></tr>
                    <tr><td><code>onChange</code></td><td><code>(code) =&gt; void</code></td><td>Runs when the source changes.</td></tr>
                    <tr><td><code>title</code></td><td><code>string | null</code></td><td>Editable filename and language hint.</td></tr>
                    <tr><td><code>onChangeTitle</code></td><td><code>(title) =&gt; void</code></td><td>Makes the title editable.</td></tr>
                    <tr><td><code>lang</code></td><td><code>LanguageName</code></td><td>Canonical language; overrides the title.</td></tr>
                    <tr><td><code>theme</code></td><td><code>Theme</code></td><td>JavaScript token and component colors.</td></tr>
                    <tr><td><code>extension</code></td><td><code>string</code></td><td>Legacy language hint when no lang is set.</td></tr>
                    <tr><td><code>controls</code></td><td><code>boolean · true</code></td><td>Shows the header controls.</td></tr>
                    <tr><td><code>lineNumbers</code></td><td><code>boolean · true</code></td><td>Shows one-based line numbers.</td></tr>
                    <tr><td><code>lineNumbersWidth</code></td><td><code>string</code></td><td>Sets the line-number gutter width.</td></tr>
                    <tr><td><code>cx</code></td><td><code>HighlightOptions['cx']</code></td><td>Maps token types to classes.</td></tr>
                    <tr><td><code>mark</code></td><td><code>HighlightOptions['mark']</code></td><td>Mutates generated token properties.</td></tr>
                    <tr><td><code>padding</code></td><td><code>string</code></td><td>Sets editor content padding.</td></tr>
                    <tr><td><code>fontSize</code></td><td><code>string | number</code></td><td>Sets the editor font size.</td></tr>
                    <tr><td><code>fontFamily</code></td><td><code>string</code></td><td>Sets the editor font family.</td></tr>
                    <tr><td><code>textareaRef</code></td><td><code>Ref&lt;HTMLTextAreaElement&gt;</code></td><td>Accesses the underlying textarea.</td></tr>
                    <tr><td><code>ref</code></td><td><code>Ref&lt;HTMLDivElement&gt;</code></td><td>Accesses the editor root.</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="react-api__component">
              <h3>{'<FileTree />'}</h3>
              <div className="react-api__table-wrap">
                <table>
                  <thead><tr><th>Prop</th><th>Type / default</th><th>Purpose</th></tr></thead>
                  <tbody>
                    <tr><td><code>paths</code></td><td><code>readonly string[] · required</code></td><td>Relative file paths. Folders are inferred and initially expanded.</td></tr>
                    <tr><td><code>activeFile</code></td><td><code>string | null · required</code></td><td>Selected file path, or null for no selection.</td></tr>
                    <tr><td><code>onActiveFileChange</code></td><td><code>(path: string) =&gt; void · required</code></td><td>Runs when a file is selected. Use the path to update Editor or Code.</td></tr>
                    <tr><td><code>theme</code></td><td><code>Theme · optional</code></td><td>Pass the same theme as the adjacent Editor or Code.</td></tr>
                    <tr><td><code>aria-label</code></td><td><code>string · 'Files'</code></td><td>Accessible name for the tree.</td></tr>
                  </tbody>
                </table>
              </div>
              <p>The tree manages folder expansion and keyboard focus. Your component owns the files and selected path.</p>
            </div>
            <div className="react-api__component">
              <h3>CSS variables</h3>
              <div className="react-api__table-wrap react-style-variables">
                <table>
                  <thead><tr><th>Variable</th><th>Scope / default</th><th>Purpose</th></tr></thead>
                  <tbody>
                    {styleVariables.map(([name, scope, defaultValue, purpose]) => (
                      <tr key={name}>
                        <td><code>{name}</code></td>
                        <td>{scope}<br /><code>{defaultValue}</code></td>
                        <td>{purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="react-style-note">
                A single palette stays consistent in every color scheme. Paired themes inherit the
                standard CSS <code>color-scheme</code>. Set it to <code>light dark</code> for the system
                preference, or <code>light</code> / <code>dark</code> on an ancestor to force a mode. The
                variables above remain available as low-level overrides.
              </p>
            </div>
            <a
              className="react-api__link"
              href="https://github.com/huozhi/sugar-high/blob/main/packages/react/README.md"
            >
              Read the full React API on GitHub ↗
            </a>
          </details>
        </div>
      </div>
    </ReactThemeProvider>
  )
}
