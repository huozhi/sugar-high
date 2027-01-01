// @ts-check
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while continue enum try const switch catch and null or struct volatile extern union var async await fn defer export inline asm error noinline pub suspend addrspace align allowzero anyframe anytype callconv comptime errdefer linksection noalias nosuspend opaque orelse packed resume test threadlocal undefined unreachable usingnamespace')

export const typeKeywords = /* @__PURE__ */ words('void bool type anyerror anyopaque c_char c_int c_long c_longdouble c_longlong c_short c_uint c_ulong c_ulonglong c_ushort comptime_float comptime_int f128 f16 f32 f64 f80 i128 i16 i32 i64 i8 isize noreturn u128 u16 u32 u64 u8 usize')

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) => curr === '/' && next === '/' ? 1 : 0

export { onCommentEnd } from '../presets/hash-comment-base.js'

/** @param {string} curr @param {number} index @param {string} code */
export function onLiteral(curr, index, code) {
  if (curr !== '\\' || code[index + 1] !== '\\') return 0
  const lineStart = code.lastIndexOf('\n', index - 1) + 1
  if (code.slice(lineStart, index).trim()) return 0
  const lineEnd = code.indexOf('\n', index + 2)
  return (lineEnd === -1 ? code.length : lineEnd) - index
}
