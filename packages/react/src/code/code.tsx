import { useMemo } from 'react'
import { mapLines } from '../lines'
import {
  parse,
  type DisplayOptions,
  type ParsedCode,
  type ParseOptions,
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

function generateHighlightedLines(
  parsed: ReturnType<typeof parse>,
  highlightLines: ([number, number] | number)[],
  lineNumbers: boolean,
  cx: DisplayOptions['cx'],
  mark: DisplayOptions['mark'],
  markLine: DisplayOptions['markLine'],
  startingLineNumber: number
) {
  // each line will contain class name 'sh__line',
  // if it's highlighted, it will contain [data-highlight]
  const highlightedLines = highlightLines?.length ? new Set<number>() : undefined
  if (highlightLines) {
    for (const line of highlightLines) {
      if (Array.isArray(line)) {
        // Add range of lines
        const start = Math.max(1, line[0])
        const end = Math.min(parsed.lines.length, line[1])
        for (let i = start; i <= end; i++) {
          highlightedLines?.add(i)
        }
      } else {
        // Add single line
        highlightedLines?.add(line)
      }
    }
  }

  return mapLines(
    parsed,
    { cx, mark, markLine },
    (type, value, properties, index) => (
      <span data-sh-token-type={type} key={index} {...properties}>
        {value}
      </span>
    ),
    (lineProperties, tokens, index) => {
      const isHighlighted = highlightedLines?.has(index + 1)
      return (
        <span
          {...lineProperties}
          // Add data-highlight attribute if line is highlighted
          {...(isHighlighted ? {'data-highlight': true} : {})}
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
  highlightLines?: ([number, number] | number)[]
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
