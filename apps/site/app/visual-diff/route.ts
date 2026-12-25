import { decodeDiff, renderDiff } from '../lib/visual-diff'

/** Draw the highlighting comparison encoded by `pnpm visual-diff`. Nothing is stored. */
export function GET(request: Request) {
  const diff = decodeDiff(new URL(request.url).searchParams.get('d') ?? '')
  if (!diff) return new Response('Invalid visual diff', { status: 400 })
  return new Response(renderDiff(diff), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
