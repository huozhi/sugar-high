import { useMemo } from 'react'
import { mapLines } from '../lines'
import {
  parse,
  type DisplayOptions,
  type GeneratedProperties,
  type ParsedCode,
  type ParseOptions,
  type TokenType,
} from 'sugar-high/core'
import { css, HEADER_CSS } from './css'
import { fontSizeCss, ScopedStyle } from '../style'
import { themeStyle, type Theme } from '../theme'

/** utils */
export function getExtension(title: string | undefined) {
  return (title || '').split('.').pop() || ''
}

export function getLineNumbersWidth(code: string, width?: string, startingLineNumber = 1) {
  if (width) return width
  let lines = 1
  for (let i = 0; i < code.length; i++) {
    if (code.charCodeAt(i) === 10) lines++
  }
  const digits = String(startingLineNumber + lines - 1).length
  return digits > 3 ? `calc(${digits}ch + 14px)` : undefined
}

type LineRange = [number, number] | number

/** Expand one-based lines and inclusive ranges, clamped to the lines that exist. */
function lineSet(ranges: LineRange[] | undefined, lineCount: number) {
  const lines = new Set<number>()
  for (const range of ranges ?? []) {
    const [start, end] = Array.isArray(range) ? range : [range, range]
    for (let i = Math.max(1, start); i <= Math.min(lineCount, end); i++) lines.add(i)
  }
  return lines
}

export function renderToken(type: TokenType, value: string, properties: GeneratedProperties, index: number) {
  return (
    <span data-sh-token-type={type} key={index} {...properties}>
      {value}
    </span>
  )
}

function generateHighlightedLines(
  parsed: ReturnType<typeof parse>,
  highlightLines: LineRange[] | undefined,
  focusLines: LineRange[] | undefined,
  lineNumbers: boolean,
  cx: DisplayOptions['cx'],
  mark: DisplayOptions['mark'],
  markLine: DisplayOptions['markLine'],
  startingLineNumber: number
) {
  // each line will contain class name 'sh__line',
  // if it's highlighted or focused, it will contain [data-highlight] or [data-focus]
  const highlighted = lineSet(highlightLines, parsed.lines.length)
  const focused = lineSet(focusLines, parsed.lines.length)

  return mapLines(
    parsed,
    { cx, mark, markLine },
    renderToken,
    (lineProperties, tokens, index) => {
      return (
        <span
          {...lineProperties}
          {...(highlighted.has(index + 1) ? { 'data-highlight': true } : {})}
          {...(focused.has(index + 1) ? { 'data-focus': true } : {})}
          data-codice-code-line
          data-sh-code-line
          key={index}
        >
          {lineNumbers ? (
            <span key="ln" data-codice-code-line-number data-sh-code-line-number>
              {startingLineNumber + index}
            </span>
          ) : null}
          {tokens}
        </span>
      )
    }
  )
}

function TitleInput({
  title,
  onChange,
}: {
  title?: string | null
  onChange?: (title: string) => void
}) {
  return (
    <input
      data-codice-title
      data-sh-title
      value={title}
      readOnly={!onChange}
      {...(onChange && {
        onChange: (e) => {
          onChange(e.target.value)
        }
      })}
    />
  )
}

export function CodeHeader({
  title,
  controls = false,
  onChangeTitle,
}: {
  title?: string | null
  controls: boolean
  onChangeTitle?: (title: string) => void
}) {
  if (!title && !controls) return null
  return (
    <div
      data-codice-header
      data-sh-header
      data-codice-header-controls={controls}
      data-sh-header-controls={controls}
    >
      <ScopedStyle css={HEADER_CSS} href="sugar-high-react-header" />
      {controls ? (
        <div data-codice-controls data-sh-controls>
          <span data-codice-control data-sh-control />
          <span data-codice-control data-sh-control />
          <span data-codice-control data-sh-control />
        </div>
      ) : null}
      {title ? <TitleInput title={title} onChange={onChangeTitle} /> : null}
    </div>
  )
}

function CodeFrame({
  children,
  preformatted,
  asMarkup,
}: {
  children: React.ReactNode
  preformatted: boolean
  asMarkup: boolean
}) {
  const props = asMarkup ? { dangerouslySetInnerHTML: { __html: children } } : { children }
  return preformatted ? (
    <pre data-codice-code-content data-sh-code-content>
      <code {...props} />
    </pre>
  ) : (
    <div {...props} data-codice-code-content data-sh-code-content />
  )
}

export type CodeProps = {
  children: string
  /** Language configuration imported from `sugar-high/lang/<language>`. */
  lang?: ParseOptions
  /** Whether to use a preformatted block <pre><code> */
  preformatted?: boolean
  fontSize?: string | number
  highlightLines?: LineRange[]
  /** Dim every other line until the block is hovered. Uses the same lines and ranges as `highlightLines`. */
  focusLines?: LineRange[]
  title?: string
  controls?: boolean
  lineNumbers?: boolean
  lineNumbersWidth?: string
  startingLineNumber?: number
  wrapLongLines?: boolean
  padding?: string
  asMarkup?: boolean
  cx?: DisplayOptions['cx']
  mark?: DisplayOptions['mark']
  markLine?: DisplayOptions['markLine']
  theme?: Theme
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'lang'>

export type CodeViewProps = Omit<CodeProps, 'lang'> & {
  parsed: ParsedCode | null
}

export function CodeView({
  children: code,
  parsed,
  title,
  controls,
  fontSize,
  highlightLines,
  focusLines,
  preformatted = true,
  lineNumbers = false,
  lineNumbersWidth,
  startingLineNumber = 1,
  wrapLongLines = true,
  padding,
  asMarkup = false,
  cx,
  mark,
  markLine,
  theme,
  style,
  ...props
}: CodeViewProps) {
  const resolvedLineNumbersWidth = getLineNumbersWidth(
    code,
    lineNumbersWidth,
    startingLineNumber
  )
  const lineElements = asMarkup
    ? code
    : generateHighlightedLines(
        parsed!,
        highlightLines,
        focusLines,
        lineNumbers,
        cx,
        mark,
        markLine,
        startingLineNumber
      )

  return (
    // Add both attribute because it's both root component and child component (of editor)
    <div
      {...props}
      style={{
        '--sh-font-size': fontSizeCss(fontSize),
        '--sh-line-number-width': resolvedLineNumbersWidth || '2.5rem',
        '--sh-padding': padding ?? '1rem',
        ...themeStyle(theme),
        ...style,
      } as React.CSSProperties}
      data-codice="code"
      data-codice-code
      data-sh="code"
      data-sh-code
      data-codice-line-numbers={lineNumbers}
      data-sh-line-numbers={lineNumbers}
      data-sh-wrap-long-lines={wrapLongLines ? undefined : false}
      data-sh-focus-lines={focusLines?.length ? true : undefined}
    >
      <ScopedStyle css={css} href="sugar-high-react-code" />
      <CodeHeader title={title} controls={controls} />
      <CodeFrame preformatted={preformatted} asMarkup={asMarkup}>
        {lineElements}
      </CodeFrame>
    </div>
  )
}

/** Shows every line of the source, including an empty one after a final newline. */
export function ExactCode({ children, lang, asMarkup = false, ...props }: CodeProps) {
  const parsed = useMemo(
    () => (asMarkup ? null : parse(children, lang)),
    [asMarkup, children, lang]
  )

  return (
    <CodeView {...props} asMarkup={asMarkup} parsed={parsed}>
      {children}
    </CodeView>
  )
}

export function Code({ children, ...props }: CodeProps) {
  // A final newline ends the last line; it does not start another one.
  return (
    <ExactCode {...props}>
      {props.asMarkup ? children : children.replace(/\r?\n$/, '')}
    </ExactCode>
  )
}
