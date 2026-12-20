import React from 'react'
import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { FileTree } from '.'
import * as model from './model'

it('keeps row IDs stable when a preceding folder collapses', () => {
  const tree = <FileTree paths={['src/a.ts', 'b.ts']} activeFile={null} onActiveFileChange={() => {}} />
  const ids = () => Array.from(renderToString(tree).matchAll(/ id="([^"]+)"/g), match => match[1])
  const [folder, , file] = ids()

  const { visibleItems } = model
  using rows = vi.spyOn(model, 'visibleItems')
  rows.mockImplementationOnce(items => visibleItems(items, new Set(['src/'])))
  expect(ids()).toEqual([folder, file])
})
