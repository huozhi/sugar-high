// Measure the core and full entry points shown on the website.
// The root `version` script runs this so the sizes update once per release.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const bunVersion = '1.3.13'
if (process.versions.bun !== bunVersion) {
  throw new Error(`Use Bun ${bunVersion} to measure website sizes.`)
}

const lib = fileURLToPath(new URL('../lib/', import.meta.url))
const output = new URL('../../../docs/package-sizes.json', import.meta.url)
const entries = { 'sugar-high/core': 'core.js', 'sugar-high': 'index.js' }
const directory = mkdtempSync(join(tmpdir(), 'sugar-high-sizes-'))
const kib = (bytes) => (bytes / 1024).toFixed(1)

const sizes = {}
try {
  for (const [entry, file] of Object.entries(entries)) {
    const outfile = join(directory, file)
    execFileSync(process.execPath, [
      'build', join(lib, file), '--bundle', '--minify', '--target=browser', `--outfile=${outfile}`,
    ], { stdio: 'pipe' })
    const bundled = readFileSync(outfile)
    sizes[entry] = { minified: bundled.byteLength, gzip: gzipSync(bundled, { level: 9 }).byteLength }
  }
} finally {
  rmSync(directory, { recursive: true, force: true })
}

writeFileSync(output, JSON.stringify(sizes, null, 2) + '\n')
console.log(Object.entries(sizes).map(([entry, size]) => `${entry}: ${kib(size.gzip)} KiB gzip`).join('\n'))
