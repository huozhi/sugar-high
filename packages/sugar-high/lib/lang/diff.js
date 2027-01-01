// @ts-check

export const keywords = new Set([])

// Each line stands alone, so a quote that does not close on its line, such as in `don't`, opens no string.
export const word = /\\[\\"']|(["'])(?!(?:\\.|(?!\1)[^\\\r\n])*\1)/y

export const annotateLine = (line) => {
  let annotation = ''
  if (line.value.startsWith('+') && !line.value.startsWith('+++')) annotation = 'diff-add'
  else if (line.value.startsWith('-') && !line.value.startsWith('---')) annotation = 'diff-remove'
  else if (line.value.startsWith('@@')) annotation = 'diff-hunk'
  else if (/^(diff --git|index |--- |\+\+\+ )/.test(line.value)) {
    annotation = 'diff-meta'
    for (const token of line.tokens) {
      if (token.type === 'property') token.type = 'identifier'
    }
  }
  if (annotation) line.annotations.push(annotation)
}
