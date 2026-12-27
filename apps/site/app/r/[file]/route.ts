import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import registry from '../../../../../registry.json'

// The shadcn CLI installs the components in `registry/` from here.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return ['registry', ...registry.items.map(({ name }) => name)].map(name => ({ file: `${name}.json` }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  if (file === 'registry.json') return Response.json(registry)
  const item = registry.items.find(({ name }) => `${name}.json` === file)
  if (!item) return new Response(null, { status: 404 })
  const files = await Promise.all(item.files.map(async source => ({
    ...source,
    content: await readFile(join(process.cwd(), '../..', source.path), 'utf8'),
  })))
  return Response.json({ $schema: 'https://ui.shadcn.com/schema/registry-item.json', ...item, files })
}
