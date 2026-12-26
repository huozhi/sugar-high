type Row = readonly [name: string, type: string, purpose: string]

export const codeProps: readonly Row[] = [
  ['children', 'string · required', 'Source or generated markup to render.'],
  ['lang', 'LanguageName', 'Canonical language; overrides the title.'],
  ['theme', 'Theme', 'JavaScript token and component colors.'],
  ['title', 'string', 'Filename shown in the header and used as a language hint.'],
  ['extension', 'string', 'Legacy language hint when no lang is set.'],
  ['controls', 'boolean · false', 'Shows header controls.'],
  ['lineNumbers', 'boolean · false', 'Shows one-based line numbers.'],
  ['highlightLines', '(number | [number, number])[]', 'Highlights lines and inclusive ranges.'],
  ['focusLines', '(number | [number, number])[]', 'Dims every other line until the block is hovered.'],
  ['cx', "HighlightOptions['cx']", 'Maps token types to classes.'],
  ['mark', "HighlightOptions['mark']", 'Mutates generated token properties.'],
  ['markLine', "HighlightOptions['markLine']", 'Mutates generated line properties.'],
  ['preformatted', 'boolean · true', 'Uses a pre and code wrapper.'],
  ['asMarkup', 'boolean · false', 'Treats children as highlighted HTML.'],
  ['lineNumbersWidth', 'string', 'Sets the line-number gutter width.'],
  ['padding', 'string', 'Sets code content padding.'],
  ['fontSize', 'string | number', 'Sets the code font size.'],
]

export const diffProps: readonly Row[] = [
  ['before, after', 'string', 'The two versions to compare, line by line.'],
  ['patch', 'string', 'A unified patch, such as the output of git diff. Use it instead of before and after.'],
  ['lang', 'LanguageName', 'Language of the code, not diff; overrides the title.'],
  ['title', 'string', 'Filename shown in the header and used as a language hint.'],
  ['lineNumbers', 'boolean · true', 'Shows the old and new line numbers.'],
  ['wrapLongLines', 'boolean · true', 'Wraps long lines; otherwise they scroll.'],
]

export const editorProps: readonly Row[] = [
  ['value', "string · ''", 'Controlled source text.'],
  ['onChange', '(code) => void', 'Runs when the source changes.'],
  ['title', 'string | null', 'Editable filename and language hint.'],
  ['onChangeTitle', '(title) => void', 'Makes the title editable.'],
  ['lang', 'LanguageName', 'Canonical language; overrides the title.'],
  ['theme', 'Theme', 'JavaScript token and component colors.'],
  ['extension', 'string', 'Legacy language hint when no lang is set.'],
  ['controls', 'boolean · true', 'Shows the header controls.'],
  ['lineNumbers', 'boolean · true', 'Shows one-based line numbers.'],
  ['lineNumbersWidth', 'string', 'Sets the line-number gutter width.'],
  ['cx', "HighlightOptions['cx']", 'Maps token types to classes.'],
  ['mark', "HighlightOptions['mark']", 'Mutates generated token properties.'],
  ['padding', 'string', 'Sets editor content padding.'],
  ['fontSize', 'string | number', 'Sets the editor font size.'],
  ['fontFamily', 'string', 'Sets the editor font family.'],
  ['textareaRef', 'Ref<HTMLTextAreaElement>', 'Accesses the underlying textarea.'],
  ['ref', 'Ref<HTMLDivElement>', 'Accesses the editor root.'],
]

export const fileTreeProps: readonly Row[] = [
  ['paths', 'readonly string[] · required', 'Relative file paths. Folders are inferred and initially expanded.'],
  ['activeFile', 'string | null · required', 'Selected file path, or null for no selection.'],
  ['onActiveFileChange', '(path: string) => void · required', 'Runs when a file is selected. Use the path to update Editor or Code.'],
  ['theme', 'Theme · optional', 'Pass the same theme as the adjacent Editor or Code.'],
  ['aria-label', "string · 'Files'", 'Accessible name for the tree.'],
]

export const styleVariables = [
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

export function Props({ name, rows, children }: { name: string; rows: readonly Row[]; children?: React.ReactNode }) {
  return (
    <details className="react-api docs-details">
      <summary>{name} props</summary>
      <table>
        <thead><tr><th>Prop</th><th>Type / default</th><th>Purpose</th></tr></thead>
        <tbody>
          {rows.map(([prop, type, purpose]) => (
            <tr key={prop}><td><code>{prop}</code></td><td><code>{type}</code></td><td>{purpose}</td></tr>
          ))}
        </tbody>
      </table>
      {children && <p className="react-style-note">{children}</p>}
    </details>
  )
}

export function StyleVariables() {
  return (
    <details className="react-api react-style-variables docs-details">
      <summary>CSS variables</summary>
      <table>
        <thead><tr><th>Variable</th><th>Scope / default</th><th>Purpose</th></tr></thead>
        <tbody>
          {styleVariables.map(([name, scope, defaultValue, purpose]) => (
            <tr key={name}><td><code>{name}</code></td><td>{scope}<br /><code>{defaultValue}</code></td><td>{purpose}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="react-style-note">
        A single palette stays consistent in every color scheme. Paired themes inherit the
        standard CSS <code>color-scheme</code>. Set it to <code>light dark</code> for the system
        preference, or <code>light</code> / <code>dark</code> on an ancestor to force a mode. The
        variables above remain available as low-level overrides.
      </p>
    </details>
  )
}
