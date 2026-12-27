import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ansi } from 'sugar-high/ansi'
import { parse } from 'sugar-high/core'
import * as python from 'sugar-high/lang/python'

// Registry files are compiled in the user's project, so this one sits outside the site's type check.
vi.stubGlobal('React', React)
const file = fileURLToPath(new URL('../../../../registry/ansi-text.tsx', import.meta.url))
const { AnsiText } = await import(/* @vite-ignore */ file)

const render = (text: string) => renderToStaticMarkup(<AnsiText>{text}</AnsiText>)
const plain = (html: string) => html.replace(/<[^>]+>/g, '')

describe('AnsiText', () => {
  it('shows code from ansi() in the theme of the page', () => {
    const html = render(ansi(parse('def hi(): return "yo"', python)))
    expect(html).toContain('<span style="color:var(--sh-keyword)">def </span>')
    expect(html).toContain('<span style="color:var(--sh-string)">&quot;yo&quot;</span>')
    expect(plain(html)).toBe('def hi(): return &quot;yo&quot;')
  })

  it.each([
    ['\x1b[1;31mno\x1b[0m', 'color:var(--destructive)'],
    ['\x1b[38;5;196mred', 'color:rgb(255,0,0)'],
    ['\x1b[38;5;244mgray', 'color:rgb(128,128,128)'],
    ['\x1b[38;2;1;2;3mrgb', 'color:rgb(1,2,3)'],
    ['\x1b[38:2::1:2:3mrgb', 'color:rgb(1,2,3)'],
    ['\x1b[42mpass', 'background-color:color-mix(in oklab, var(--sh-string) 20%, transparent)'],
  ])('reads %j', (text, style) => expect(render(text)).toContain(style))

  it('returns to plain text after a reset', () => {
    expect(render('\x1b[1;32ma\x1b[mb')).toBe('<span style="font-weight:600;color:var(--sh-string)">a</span><span>b</span>')
  })

  it('removes links and cursor moves but keeps their text', () => {
    expect(plain(render('\x1b[2K\x1b[1G\x1b]8;;https://example.com\x07docs\x1b]8;;\x07\r\n\x1b[?25hdone'))).toBe('docs\ndone')
  })

  it('escapes HTML and survives incomplete colors', () => {
    expect(render('\x1b[38m<b>')).toContain('&lt;b&gt;')
    expect(plain(render('\x1b[38;5m\x1b[48;2;1mok'))).toBe('ok')
  })
})
