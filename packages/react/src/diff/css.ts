const D = `[data-sh-diff]`

export const css = `\
${D} .sh__line {
  padding-left: calc(var(--sh-padding) * 0.5 + var(--sh-diff-gutter-width));
}
${D} [data-sh-diff-gutter] {
  display: inline-block;
  width: var(--sh-diff-gutter-width);
  margin-left: calc(var(--sh-diff-gutter-width) * -1);
  white-space: pre;
  user-select: none;
  color: var(--sh-line-number-color);
}
${D} .sh__line--diff-hunk {
  padding-left: calc(var(--sh-padding) * 0.5);
  color: var(--sh-comment);
  user-select: none;
}
`
