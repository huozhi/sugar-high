import { useMemo } from 'react'
import { parse, type DisplayOptions } from 'sugar-high/core'
import { CodeHeader, renderToken, type CodeProps } from '../code/code'
import { css as codeCss } from '../code/css'
import { mapLines } from '../lines'
import { fontSizeCss, ScopedStyle } from '../style'
import { themeStyle } from '../theme'
import { css } from './css'
import { diffLines, parsePatch, splitLines, type Hunk } from './model'

type DiffSource =
  | { before: string; after: string; patch?: undefined }
  | {
      /** A unified patch, such as the output of `git diff`. */
      patch: string
      before?: undefined
      after?: undefined
    }

export type DiffProps = DiffSource &
  Pick<
    CodeProps,
    'lang' | 'title' | 'controls' | 'lineNumbers' | 'wrapLongLines' | 'fontSize' | 'padding' | 'cx' | 'mark' | 'theme'
  > &
  Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'lang'>

function readHunks(before: string, after: string, patch: string | undefined): Hunk[] {
  if (patch !== undefined) return parsePatch(patch)
  const a = splitLines(before)
  const b = splitLines(after)
  return [{
    before: a.join('\n'), after: b.join('\n'),
    changes: diffLines(a, b), beforeStart: 1, afterStart: 1,
  }]
}

function renderSide(code: ReturnType<typeof parse>, options: DisplayOptions) {
  return mapLines(code, options, renderToken, ({ className }, tokens) => ({ className, tokens }))
}

export function Diff({
  before = '',
  after = '',
  patch,
  lang,
  title,
  controls = false,
  lineNumbers = true,
  wrapLongLines = true,
  fontSize,
  padding,
  cx,
  mark,
  theme,
  style,
  ...props
}: DiffProps) {
  // Highlight each side as real code, so removed lines cannot change the colors of added ones.
  const hunks = useMemo(
    () => readHunks(before, after, patch).map(hunk => ({
      ...hunk, before: parse(hunk.before, lang), after: parse(hunk.after, lang),
    })),
    [before, after, patch, lang]
  )

  const digits = Math.max(2, ...hunks.map(({ before, after, beforeStart = 0, afterStart = 0 }) =>
    String(Math.max(beforeStart + before.lines.length, afterStart + after.lines.length) - 1).length
  ))
  const number = (start: number | undefined, index: number) =>
    String(start === undefined ? '' : start + index).padStart(digits) + ' '

  const rows = hunks.flatMap(({ path, changes, before, after, beforeStart, afterStart }, hunkIndex) => {
    // Context rows come from the new side. Only render deletions from the old side.
    const oldRows = changes.filter(change => change !== '+')
    const removed = renderSide({
      ...before, lines: before.lines.filter((_, i) => oldRows[i] === '-'),
    }, { cx, mark })
    let deletion = 0
    const added = renderSide(after, { cx, mark })
    let a = 0
    let b = 0
    const lines = changes.map((change, index) => {
      const line = change === '-' ? removed[deletion++] : added[b]
      const gutter =
        (lineNumbers
          ? (change === '+' ? number(undefined, 0) : number(beforeStart, a)) +
            (change === '-' ? number(undefined, 0) : number(afterStart, b))
          : '') + (change === '=' ? ' ' : change) + ' '
      if (change !== '+') a++
      if (change !== '-') b++
      const kind = change === '=' ? '' : ` sh__line--diff-${change === '+' ? 'add' : 'remove'}`
      return (
        <span key={`${hunkIndex}:${index}`} className={(line?.className ?? 'sh__line') + kind} data-sh-code-line>
          <span data-sh-diff-gutter>{gutter}</span>
          {line?.tokens}
        </span>
      )
    })
    // Name the file, or show that lines were skipped between two hunks of the same file.
    const separator = path ?? (hunkIndex && hunks[hunkIndex - 1].path === undefined ? '⋯' : '')
    return separator ? [
      <span key={hunkIndex} className="sh__line sh__line--diff-hunk" data-sh-code-line>{separator}</span>,
      ...lines,
    ] : lines
  })

  return (
    <div
      {...props}
      style={{
        '--sh-font-size': fontSizeCss(fontSize),
        '--sh-diff-gutter-width': `${(lineNumbers ? 2 * (digits + 1) : 0) + 2}ch`,
        // CSS cannot add a unitless 0 to the gutter width.
        '--sh-padding': padding === '0' ? '0px' : padding ?? '1rem',
        ...themeStyle(theme),
        ...style,
      } as React.CSSProperties}
      data-sh="diff"
      data-sh-code
      data-sh-diff
      data-sh-wrap-long-lines={wrapLongLines ? undefined : false}
    >
      <ScopedStyle css={codeCss} href="sugar-high-react-code" />
      <ScopedStyle css={css} href="sugar-high-react-diff" />
      <CodeHeader title={title} controls={controls} />
      <pre data-sh-code-content>
        <code>{rows}</code>
      </pre>
    </div>
  )
}
