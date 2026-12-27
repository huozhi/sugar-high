import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { GET, generateStaticParams } from './[file]/route'

const get = async (file: string) => (await GET(new Request('http://localhost'), { params: Promise.resolve({ file }) })).json()

describe('shadcn registry', () => {
  it('lists every component without its source', async () => {
    const { items } = await get('registry.json')
    expect(generateStaticParams().map(({ file }) => file)).toEqual([
      'registry.json', ...items.map(({ name }: { name: string }) => `${name}.json`),
    ])
    expect(JSON.stringify(items)).not.toContain('"content"')
  })

  it('has every component on the React page', async () => {
    const { items } = await get('registry.json')
    const page = await readFile(new URL('../react/shadcn-install.tsx', import.meta.url), 'utf8')
    expect([...page.matchAll(/name: '([^']+)'/g)].map(match => match[1])).toEqual(items.map(({ name }: { name: string }) => name))
  })

  it.each(generateStaticParams().slice(1))('includes every file and dependency that $file imports', async ({ file }) => {
    const { files, dependencies } = await get(file)
    const names = files.map(({ path }: { path: string }) => path.replace(/^registry\/|\.tsx$/g, ''))
    const imports: string[] = files.flatMap(({ content }: { content: string }) =>
      [...content.matchAll(/from '([^']+)'/g)].map(match => match[1]))
    for (const source of new Set(imports)) {
      if (source === 'react' || source === '@/lib/utils') continue
      if (source.startsWith('@/components/')) expect(names).toContain(source.slice('@/components/'.length))
      else expect(dependencies).toContain(source.match(/^(?:@[^/]+\/)?[^/]+/)![0])
    }
  })
})
