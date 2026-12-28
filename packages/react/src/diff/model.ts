/** `=` is an unchanged line, `-` exists only before, and `+` exists only after. */
export type Change = '=' | '-' | '+'

export type Hunk = {
  /** The file path, on an entry without changes, when a patch covers several files. */
  path?: string
  before: string
  after: string
  changes: Change[]
  /** One-based number of the first line on each side; undefined when a patch omits it. */
  beforeStart?: number
  afterStart?: number
}

// Beyond this many edits, a line-by-line match is slow and no longer useful to read.
const MAX_EDITS = 2000

export const splitLines = (code: string) => {
  return code ? code.replace(/\r?\n$/, '').split(/\r?\n/) : []
}

/** Shortest line edit (Myers), listing removed lines before added lines in each change. */
export function diffLines(before: string[], after: string[]): Change[] {
  let start = 0
  let endA = before.length
  let endB = after.length
  while (start < endA && start < endB && before[start] === after[start]) start++
  while (endA > start && endB > start && before[endA - 1] === after[endB - 1]) {
    endA--
    endB--
  }

  const changes: Change[] = Array(start).fill('=')
  let a = start
  let b = start
  const changeUntil = (nextA: number, nextB: number) => {
    for (; a < nextA; a++) changes.push('-')
    for (; b < nextB; b++) changes.push('+')
  }
  for (const [matchA, matchB] of matchLines(before.slice(start, endA), after.slice(start, endB))) {
    changeUntil(start + matchA, start + matchB)
    changes.push('=')
    a++
    b++
  }
  changeUntil(endA, endB)
  return changes.concat(Array(before.length - endA).fill('='))
}

function matchLines(a: string[], b: string[]) {
  const matches: [number, number][] = []
  if (!a.length || !b.length) return matches

  // `furthest[k]` is the furthest index in `a` reached on diagonal k = indexA - indexB.
  const max = Math.min(a.length + b.length, MAX_EDITS)
  const furthest = new Int32Array(2 * max + 3)
  const at = max + 1
  const trace: Int32Array[] = []
  const cameDown = (row: Int32Array, center: number, k: number, edits: number) =>
    k === -edits || (k !== edits && row[center + k - 1] < row[center + k + 1])

  for (let edits = 0; edits <= max; edits++) {
    // Only the diagonals this step can read are needed to walk back.
    trace.push(furthest.slice(at - edits - 1, at + edits + 2))
    for (let k = -edits; k <= edits; k += 2) {
      let x = cameDown(furthest, at, k, edits) ? furthest[at + k + 1] : furthest[at + k - 1] + 1
      while (x < a.length && x - k < b.length && a[x] === b[x - k]) x++
      furthest[at + k] = x
      if (x < a.length || x - k < b.length) continue

      let endX = a.length
      for (let diagonal = k, step = edits; step >= 0; step--) {
        const row = trace[step]
        const center = step + 1
        const down = cameDown(row, center, diagonal, step)
        const previous = diagonal + (down ? 1 : -1)
        const fromX = step ? row[center + previous] + (down ? 0 : 1) : 0
        while (endX > fromX) {
          endX--
          matches.push([endX, endX - diagonal])
        }
        endX = step ? row[center + previous] : 0
        diagonal = previous
      }
      return matches.reverse()
    }
  }
  return matches
}

/** Read the hunks of a unified patch. Metadata and `@@` lines are dropped; line numbers keep the position. */
export function parsePatch(patch: string): Hunk[] {
  const lines = splitLines(patch)
  const hunks: Hunk[] = []
  let files = 0
  let before: string[] = []
  let after: string[] = []
  let hunk: Hunk | undefined
  let leftBefore = 0
  let leftAfter = 0

  const finish = () => {
    if (hunk) hunks.push({ ...hunk, before: before.join('\n'), after: after.join('\n') })
    hunk = undefined
  }
  const begin = (beforeStart?: number, afterStart?: number) => {
    finish()
    before = []
    after = []
    hunk = { before: '', after: '', changes: [], beforeStart, afterStart }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const inside = leftBefore > 0 || leftAfter > 0
    if (line.startsWith('@@')) {
      const range = /^@@+ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line)
      begin(range ? +range[1] : undefined, range ? +range[3] : undefined)
      leftBefore = range ? +(range[2] ?? 1) : 0
      leftAfter = range ? +(range[4] ?? 1) : 0
    } else if (!inside && line.startsWith('--- ') && lines[i + 1]?.startsWith('+++ ')) {
      // Inside a hunk, the same text is a removed line that starts with `--`.
      finish()
      files++
      const [from, to] = [line, lines[++i]].map(name => name.slice(4).split('\t')[0])
      hunks.push({
        path: (to === '/dev/null' ? from : to).replace(/^[ab]\//, ''),
        before: '', after: '', changes: [],
      })
    } else if (hunk) {
      // Some editors strip the space from an empty unchanged line.
      const sign = line[0] ?? ' '
      if (sign === '\\') continue
      // The git format-patch signature separator looks like a deletion of "- ".
      const signature = !inside && hunk.beforeStart !== undefined && line === '-- '
      if (signature || !/[ +-]/.test(sign)) {
        finish()
        leftBefore = leftAfter = 0
        continue
      }
      hunk.changes.push(sign === ' ' ? '=' : (sign as Change))
      if (sign !== '+') leftBefore--
      if (sign !== '-') leftAfter--
      if (sign !== '+') before.push(line.slice(1))
      if (sign !== '-') after.push(line.slice(1))
    }
  }
  finish()
  // A single file is already named by the title.
  return files > 1 ? hunks : hunks.filter(({ changes }) => changes.length)
}
