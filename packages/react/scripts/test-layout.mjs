import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'

const detected = spawnSync('agent-browser', ['--version'], { encoding: 'utf8', timeout: 10000 })
const missingBrowser = detected.error?.code === 'ENOENT'
if (missingBrowser && process.env.CI) throw new Error('agent-browser must be installed in CI')
if (!missingBrowser && (detected.error || detected.status !== 0)) {
  throw detected.error ?? new Error(detected.stderr || 'agent-browser failed to start')
}

// Use the built package, so verification also exercises its emitted styles.
const { createElement: h } = await import('react')
const { renderToString } = await import('react-dom/server')
let Code, Editor, FileTree
let session = `sugar-layout-${process.pid}`
const source = "import { Button } from './components/button'\n\nexport default Button\n"

function browser(args, input) {
  const output = execFileSync('agent-browser', ['--session', session, '--json', ...args], {
    input, encoding: 'utf8', timeout: 30000,
  })
  const response = JSON.parse(output)
  if (!response.success) throw new Error(response.error)
  return response.data
}

function render(style, codeProps, editorProps, css) {
  const html = renderToString(h('div', { style },
    h(Code, codeProps, source),
    h(Editor, { fontFamily: 'monospace', value: source, ...editorProps }),
  ))
  browser(['eval', '--stdin'], `(() => {
    document.open(); document.write(${JSON.stringify('<!doctype html>' + html)}); document.close();
    const style = document.createElement('style'); style.textContent = ${JSON.stringify(css)}; document.head.append(style);
  })()`)
}

function read(fn) {
  return browser(['eval', '--stdin'], `(${fn.toString()})()`).result
}

function renderTree(props = {}, style = { width: 180 }, css = '') {
  const html = renderToString(h('div', { style }, h(FileTree, {
    paths: ['src/components/deeply/nested/a-very-long-component-filename.tsx', 'readme.md'],
    activeFile: 'src/components/deeply/nested/a-very-long-component-filename.tsx',
    onActiveFileChange() {},
    ...props,
  })))
  browser(['eval', '--stdin'], `document.open(); document.write(${JSON.stringify('<!doctype html>' + html + `<style>${css}</style>`)}); document.close();`)
}

test('built React components preserve layout', { skip: missingBrowser && 'agent-browser is not installed' }, async t => {
  const components = await import('../dist/index.js')
  Code = components.Code
  Editor = components.Editor
  FileTree = components.FileTree
  try {
    browser(['open', 'about:blank'], undefined)
    await t.test('editor handles Tab navigation and preserves line endings', t => {
      const dir = mkdtempSync(join(tmpdir(), 'sugar-editor-'))
      t.after(() => rmSync(dir, { recursive: true }))
      const file = join(dir, 'editor.js')
      execFileSync('bunchee', [
        'editor-keyboard.jsx', '--tsconfig', '../tsconfig.json', '--no-external',
        '--no-dts', '--minify', '--env', 'NODE_ENV', '--output', file,
      ], { cwd: 'scripts', env: { ...process.env, NODE_ENV: 'production' } })
      browser(['eval', '--stdin'], readFileSync(file, 'utf8'))

      function press(key, options) {
        const props = { ...options, select: key === 'Shift+Tab' }
        browser(['eval', '--stdin'], `mountEditor(${JSON.stringify(props)})`)
        browser(['press', key])
        return read(() => ({
          ...window.calls,
          focus: document.activeElement.id || document.activeElement.tagName,
          text: document.querySelector('textarea').value,
        }))
      }

      function state() {
        return read(() => {
          const input = document.querySelector('textarea')
          return [window.calls.changes.at(-1), input.value, input.selectionStart, input.selectionEnd]
        })
      }
      for (const controlled of [false, true]) {
        const props = { text: 'abc\r\ndef', controlled }
        browser(['eval', '--stdin'], `mountEditor(${JSON.stringify(props)})`)
        read(() => document.querySelector('textarea').setSelectionRange(4, 4))
        browser(['press', 'Tab'])
        assert.deepEqual(state(), ['abc\r\n  def', 'abc\n  def', 6, 6])
        browser(['press', 'x'])
        assert.deepEqual(state(), ['abc\r\n  xdef', 'abc\n  xdef', 7, 7])
        browser(['press', 'Enter'])
        assert.deepEqual(state(), ['abc\r\n  x\r\ndef', 'abc\n  x\ndef', 8, 8])
      }

      const loneCR = { text: 'a\rX\r\nb', controlled: true }
      browser(['eval', '--stdin'], `mountEditor(${JSON.stringify(loneCR)})`)
      read(() => document.querySelector('textarea').setSelectionRange(2, 2))
      browser(['press', 'Enter'])
      assert.deepEqual(state(), ['a\r\r\nX\r\nb', 'a\n\nX\nb', 3, 3])

      const lfFirst = { text: 'a\nb\r\nc', controlled: true }
      browser(['eval', '--stdin'], `mountEditor(${JSON.stringify(lfFirst)})`)
      read(() => document.querySelector('textarea').setSelectionRange(3, 3))
      browser(['press', 'Enter'])
      assert.deepEqual(state(), ['a\nb\n\r\nc', 'a\nb\n\nc', 4, 4])

      const mixed = { text: 'a\r\nb\nc\r\nd', controlled: true }
      browser(['eval', '--stdin'], `mountEditor(${JSON.stringify(mixed)})`)
      read(() => document.querySelector('textarea').setSelectionRange(2, 6))
      browser(['press', 'Tab'])
      assert.deepEqual(state(), ['a\r\n  b\n  c\r\nd', 'a\n  b\n  c\nd', 4, 10])
      browser(['press', 'Shift+Tab'])
      assert.deepEqual(state(), [mixed.text, 'a\nb\nc\nd', 2, 6])
      browser(['press', 'x'])
      assert.deepEqual(state(), ['a\r\nxd', 'a\nxd', 3, 3])

      const unchanged = { tabs: 1, changes: [], inputs: 0 }
      for (const [key, text, focus, controlled] of [
        ['Tab', 'alpha', 'after', false],
        ['Shift+Tab', '  alpha\n  beta', 'before', true],
      ]) {
        const actual = press(key, { text, controlled, readOnly: true })
        assert.deepEqual(actual, { ...unchanged, focus, text })
      }
      for (const [key, text, result] of [
        ['Tab', 'alpha', '  alpha'],
        ['Shift+Tab', '  alpha\n  beta', 'alpha\nbeta'],
      ]) {
        assert.deepEqual(press(key, { text }), {
          tabs: 1, changes: [result], inputs: 0, focus: 'TEXTAREA', text: result,
        })
      }
      for (const readOnly of [true, false]) {
        assert.deepEqual(press('Tab', { text: 'alpha', readOnly, prevent: true }),
          { ...unchanged, focus: 'TEXTAREA', text: 'alpha' })
      }
      assert.deepEqual(press('Tab', { text: 'alpha', composing: true }),
        { ...unchanged, focus: 'after', text: 'alpha' })
    })

    await t.test('file tree IDs and sibling positions follow the sorted tree', () => {
      const rows = () => [...document.querySelectorAll('[role=treeitem]')].map(row => [
        row.ariaLabel, row.id.split('-').at(-1), row.ariaSetSize, row.ariaPosInSet, row.ariaLevel,
      ])
      renderTree({ paths: ['a.ts', 'src/z.ts', 'src/ui/icons/add.ts', 'src/z.ts'] })
      assert.deepEqual(read(rows), [
        ['src', '0', '2', '1', '1'],
        ['ui', '1', '2', '1', '2'],
        ['icons', '2', '1', '1', '3'],
        ['add.ts', '3', '1', '1', '4'],
        ['z.ts', '4', '2', '2', '2'],
        ['a.ts', '5', '2', '2', '1'],
      ])
      renderTree({ paths: [] })
      assert.deepEqual(read(rows), [])
    })
    await t.test('file tree rows cover overflowing names and share a full-width hit area', () => {
      renderTree()
      const layout = read(() => {
        const tree = document.querySelector('[data-sh-file-tree]')
        const rows = [...tree.querySelectorAll('[role=treeitem]')]
        tree.scrollLeft = tree.scrollWidth
        return {
          scrolled: tree.scrollLeft > 0,
          rows: rows.map(row => {
            const rect = row.getBoundingClientRect()
            const label = row.querySelector('span').getBoundingClientRect()
            return {
              width: rect.width,
              containsLabel: rect.right >= label.right,
              hit: document.elementFromPoint(rect.right - 4, rect.y + rect.height / 2)?.closest('[role=treeitem]') === row,
            }
          }),
        }
      })
      assert(layout.scrolled)
      assert(layout.rows.every(row => row.containsLabel && row.hit), JSON.stringify(layout))
      assert(layout.rows.every(row => row.width === layout.rows[0].width))
    })
    await t.test('hover preserves file tree selection', () => {
      renderTree({ paths: ['a.ts', 'b.ts'], activeFile: 'a.ts' })
      browser(['hover', 'body'])
      const selected = () => getComputedStyle(document.querySelector('[aria-selected=true]')).backgroundColor
      const background = read(selected)
      browser(['hover', '[aria-selected=true]'])
      assert.equal(read(selected), background)
      browser(['hover', '[aria-label="b.ts"]'])
      assert.notEqual(read(() => getComputedStyle(document.querySelector('[aria-label="b.ts"]')).backgroundColor), background)
    })

    await t.test('file trees fit constrained panels with enlarged text', () => {
      for (const display of ['flex', 'grid']) {
        for (const zoom of [1, 2]) {
          renderTree({ style: { width: '100%', height: '100%', fontSize: 26, fontFamily: 'serif' } },
            { display, width: 120, height: 100, zoom })
          const layout = read(() => {
            const tree = document.querySelector('[data-sh-file-tree]')
            const bounds = tree.getBoundingClientRect()
            const panel = tree.parentElement.getBoundingClientRect()
            return {
              contained: bounds.right <= panel.right && bounds.bottom <= panel.bottom,
              scrolls: tree.scrollWidth > tree.clientWidth && tree.scrollHeight > tree.clientHeight,
              rows: [...tree.querySelectorAll('[role=treeitem]')].map(row => {
                const bounds = row.getBoundingClientRect()
                const label = row.querySelector('span').getBoundingClientRect()
                const icons = [...row.querySelectorAll('svg')].map(icon => icon.getBoundingClientRect())
                return label.top >= bounds.top && label.bottom <= bounds.bottom && icons.every(icon =>
                  Math.abs((icon.top + icon.bottom) / 2 - (bounds.top + bounds.bottom) / 2) < 0.5)
              }),
            }
          })
          assert(layout.contained && layout.scrolls && layout.rows.every(Boolean), JSON.stringify({ display, zoom, layout }))
        }
      }
    })

    await t.test('file tree labels preserve Unicode names and follow tree indentation in either direction', () => {
      const names = ['.env', 'two words.ts', '🧪.tsx', '组件.tsx', 'مرحبا.ts', 'שלום-test.ts']
      for (const dir of ['ltr', 'rtl']) {
        renderTree({ paths: names.map(name => `src/${name}`), dir }, { width: 600 })
        const labels = read(() => [...document.querySelectorAll('[role=treeitem]')].map(row => {
          const label = row.querySelector('span')
          const icon = row.querySelector('svg').getBoundingClientRect()
          return {
            name: label.textContent,
            direction: getComputedStyle(label).direction,
            indent: getComputedStyle(row).paddingInlineStart,
            x: icon.x,
          }
        }))
        assert.deepEqual(labels.slice(1).map(label => label.name).sort(), [...names].sort())
        for (const label of labels.slice(1)) {
          assert.equal(label.indent, '22px')
          assert.equal(label.x - labels[0].x, dir === 'rtl' ? -16 : 16)
          assert.equal(label.direction, /^[\u0590-\u06ff]/u.test(label.name) ? 'rtl' : 'ltr')
        }
      }
    })

    await t.test('file tree selection and focus remain visible on light and dark themes', () => {
      for (const theme of [
        { background: '#ffffff', foreground: '#222222' },
        { background: '#111111', foreground: '#eeeeee' },
      ]) {
        renderTree({ paths: ['a.ts', 'b.ts'], activeFile: 'a.ts', theme })
        browser(['press', 'Tab'])
        const colors = read(() => {
          const tree = document.querySelector('[data-sh-file-tree]')
          const selected = tree.querySelector('[aria-selected=true]')
          const style = getComputedStyle(selected)
          return {
            focused: selected.matches(':focus-visible'),
            foreground: style.color,
            outline: style.outlineColor,
            outlineStyle: style.outlineStyle,
            background: style.backgroundColor,
            plain: getComputedStyle(tree.querySelector('[aria-selected=false]')).backgroundColor,
          }
        })
        assert(colors.focused)
        assert.equal(colors.outlineStyle, 'solid')
        assert.equal(colors.outline, colors.foreground)
        assert.notEqual(colors.background, colors.plain)
      }
    })

    await t.test('React page editor stays aligned regardless of stylesheet order', () => {
      const siteCss = ['global.css', 'styles.css', 'react/page.css']
        .map(file => readFileSync(new URL(`../../../apps/site/app/${file}`, import.meta.url), 'utf8'))
        .join('\n')
      for (const lineNumbers of [true, false]) {
        for (const siteFirst of [true, false]) {
          const html = renderToString(h('div', { className: 'react-product' },
            h(Editor, { className: 'react-demo__editor', value: source, lineNumbers })))
          const style = `<style>${siteCss}</style>`
          const documentHtml = '<!doctype html>' + (siteFirst ? style + html : html + style)
          browser(['eval', '--stdin'], `document.open(); document.write(${JSON.stringify(documentHtml)}); document.close();`)
          const rows = read(() => [...document.querySelectorAll('[data-sh-editor] .sh__line')]
            .map(element => ({ top: element.getBoundingClientRect().top, height: element.getBoundingClientRect().height })))
          assert(rows.length >= 3)
          for (let index = 1; index < rows.length; index++) {
            assert.equal(rows[index].top, rows[index - 1].top + rows[index - 1].height,
              `Page editor has a baseline gap (lineNumbers=${lineNumbers}, siteFirst=${siteFirst})`)
          }
        }
      }
    })

    await t.test('fontSize applies to source and headers', () => {
      render({ fontFamily: 'monospace', fontSize: 18 },
        { title: 'index.tsx', fontSize: 13 }, { title: 'index.tsx', fontSize: 13 }, '')
      const sizes = read(() => [...document.querySelectorAll('code, textarea, [data-sh-title]')]
        .map(element => getComputedStyle(element).fontSize))
      assert(sizes.length > 0 && sizes.every(size => size === '13px'), 'Source and filenames must respect fontSize')
    })

    await t.test('editor layers inherit root typography', () => {
      for (const editorProps of [
        { style: { fontSize: 17, lineHeight: '31px', letterSpacing: '0.5px' } },
        { fontSize: '1.25em', style: { lineHeight: 1.8 } },
      ]) {
        render({ fontSize: 16 }, {}, editorProps,
          'code { font-size: .95em; letter-spacing: 0 } textarea { font: inherit }')
        const typography = read(() => {
          const editor = document.querySelector('[data-sh-editor]')
          return [editor, ...editor.querySelectorAll('[data-sh-code], pre, code, textarea, .sh__line')]
            .map(element => {
              const style = getComputedStyle(element)
              return [style.fontSize, style.lineHeight, style.letterSpacing]
            })
        })
        for (const layer of typography.slice(1)) {
          assert.deepEqual(layer, typography[0], 'Editor layers must inherit root typography without scaling it again')
        }
      }
    })

    await t.test('empty lines and wrapped text retain matching geometry', () => {
      for (const lineNumbers of [true, false]) {
        render({ fontFamily: 'monospace', fontSize: 15, lineHeight: '22.5px' },
          { lineNumbers }, { lineNumbers },
          '* { box-sizing: border-box } .sh__line { min-height: 1em } [data-sh-code-line-number] { position: absolute }')
        const rows = read(() => [...document.querySelectorAll('code')].map(block =>
          [...block.querySelectorAll('.sh__line')].map(element => ({
            top: element.getBoundingClientRect().top,
            height: element.getBoundingClientRect().height,
            lineHeight: parseFloat(getComputedStyle(element).lineHeight),
          }))))
        for (const block of rows) {
          assert(block.length >= 3)
          assert(block.every(row => row.height >= row.lineHeight), `Empty rows must retain line height (lineNumbers=${lineNumbers})`)
          for (let index = 1; index < block.length; index++) {
            assert.equal(block[index].top, block[index - 1].top + block[index - 1].height,
              `Blank lines must not add baseline gaps (lineNumbers=${lineNumbers}, line=${index + 1})`)
          }
        }

        for (const width of [240, 390, 600]) {
          render({ width, fontFamily: 'monospace', fontSize: 13, lineHeight: 1.5 },
            { lineNumbers }, { lineNumbers }, '* { box-sizing: border-box }')
          const positions = read(() => [...document.querySelectorAll('code > .sh__line:first-child')].map(line => {
            const origin = line.getBoundingClientRect()
            const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
            const positions = []
            while (walker.nextNode()) {
              const node = walker.currentNode
              if (node.parentElement?.closest('[data-sh-code-line-number]')) continue
              for (let index = 0; index < (node.textContent?.length ?? 0); index++) {
                const range = document.createRange()
                range.setStart(node, index)
                range.setEnd(node, index + 1)
                const rect = range.getBoundingClientRect()
                positions.push([rect.x - origin.x, rect.y - origin.y])
              }
            }
            return positions
          }))
          assert.equal(positions.length, 2)
          assert.deepEqual(positions[0], positions[1], `Wrapping must match at width=${width}, lineNumbers=${lineNumbers}`)

          const overlayPositions = read(() => {
            // Site styles can load after component styles in a deployed page.
            const siteStyle = document.createElement('style')
            siteStyle.textContent = '[data-codice-code] code { font-family: serif; font-size: 12px; line-height: 2; letter-spacing: 1px } [data-sh-code-line-number] { position: absolute }'
            document.head.append(siteStyle)
            const editor = document.querySelector('[data-sh-editor]')
            const textarea = editor.querySelector('textarea')
            // Textarea text has no DOM ranges. Mirror its computed styles in a plain
            // text box so ranges expose wrapping and glyph positions for comparison.
            const mirror = document.createElement('div')
            const style = getComputedStyle(textarea)
            for (const property of style) mirror.style.setProperty(property, style.getPropertyValue(property))
            const rect = textarea.getBoundingClientRect()
            Object.assign(mirror.style, {
              position: 'absolute', left: `${rect.x + scrollX}px`, top: `${rect.y + scrollY}px`,
              right: 'auto', bottom: 'auto', visibility: 'hidden',
            })
            mirror.textContent = textarea.value
            document.body.append(mirror)
            const positions = [editor.querySelector('code'), mirror].map(element => {
              const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
              const result = []
              while (walker.nextNode()) {
                const node = walker.currentNode
                if (node.parentElement.closest('[data-sh-code-line-number]')) continue
                for (let index = 0; index < node.length; index++) {
                  if (node.textContent[index] === '\n') continue
                  const range = document.createRange()
                  range.setStart(node, index)
                  range.setEnd(node, index + 1)
                  const rect = range.getBoundingClientRect()
                  result.push([rect.x, rect.y])
                }
              }
              return result
            })
            mirror.remove()
            return positions
          })
          assert.equal(overlayPositions[0].length, overlayPositions[1].length)
          for (let index = 0; index < overlayPositions[0].length; index++) {
            for (const axis of [0, 1]) {
              assert(Math.abs(overlayPositions[0][index][axis] - overlayPositions[1][index][axis]) < 0.5,
                `Textarea and highlight differ at character ${index}, axis=${axis}, width=${width}, lineNumbers=${lineNumbers}`)
            }
          }
        }
      }
    })

    await t.test('non-wrapping code scrolls horizontally', () => {
      render({ width: 180, fontFamily: 'monospace', fontSize: 13 },
        { wrapLongLines: false }, { wrapLongLines: false }, '')
      const frames = read(() => [...document.querySelectorAll('pre')].map(element => ({
        whiteSpace: getComputedStyle(element).whiteSpace,
        overflow: element.scrollWidth > element.clientWidth,
      })))
      assert.deepEqual(frames, [{ whiteSpace: 'pre', overflow: true }, { whiteSpace: 'pre', overflow: true }])
    })
    await t.test('forced colors retain file tree selection and keyboard focus', () => {
      browser(['close'])
      session += '-forced'
      browser(['--args', '--force-high-contrast', 'open', 'about:blank'])
      renderTree({ paths: ['a.ts', 'b.ts'], activeFile: 'a.ts' })
      browser(['press', 'Tab'])
      const colors = read(() => {
        const selected = document.querySelector('[aria-selected=true]')
        const style = getComputedStyle(selected)
        const probe = document.createElement('div')
        probe.style.cssText = 'forced-color-adjust:none;background:Highlight;color:HighlightText'
        document.body.append(probe)
        const system = getComputedStyle(probe)
        return {
          forced: matchMedia('(forced-colors: active)').matches,
          focused: selected.matches(':focus-visible'),
          background: style.backgroundColor,
          foreground: style.color,
          outline: style.outlineColor,
          outlineStyle: style.outlineStyle,
          systemBackground: system.backgroundColor,
          systemForeground: system.color,
        }
      })
      assert(colors.forced && colors.focused)
      assert.equal(colors.background, colors.systemBackground)
      assert.equal(colors.foreground, colors.systemForeground)
      assert.notEqual(colors.background, colors.foreground)
      assert.equal(colors.outline, colors.foreground)
      assert.equal(colors.outlineStyle, 'solid')
    })
  } finally {
    browser(['close'], undefined)
  }

})
