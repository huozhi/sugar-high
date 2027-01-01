// @ts-check

// Numbers such as `1.5e3`, `1.f`, and `1'000'000`, with the digit separators of C++14 and C23.
export const word = /\d(?:['.]?\w)*/y

/**
 * Highlight the `<header>` of an `#include <header>` directive as a string.
 * @param {string} curr
 * @param {number} index
 * @param {string} code
 * @returns {number} code units of the header, 0 when `<` is not an include header
 */
export function onLiteral(curr, index, code) {
  if (curr !== '<' || !/^[ \t]*#[ \t]*include[ \t]*$/.test(
    code.slice(code.lastIndexOf('\n', index - 1) + 1, index)
  )) return 0

  return code.slice(index).match(/^<[^>\r\n]*>/)?.[0].length || 0
}
