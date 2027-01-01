// @ts-check
import { onCommentEnd, onCommentStart } from '../presets/clike-base.js'
import { onLiteral, word } from '../presets/c-preprocessor.js'
import { words } from '../presets/words.js'

export const keywords = /* @__PURE__ */ words('else for if return break false true while do continue case enum try const switch catch class default and or struct throw goto static not private public volatile extern protected union new operator this export inline namespace sizeof using virtual asm auto delete explicit register typedef xor alignas alignof and_eq bitand bitor co_await co_return co_yield compl concept const_cast consteval constexpr constinit decltype dynamic_cast friend mutable noexcept not_eq nullptr or_eq reinterpret_cast requires static_assert static_cast template thread_local typeid typename xor_eq')

export const typeKeywords = /* @__PURE__ */ words('int float void bool double char long short signed unsigned char16_t char32_t char8_t wchar_t')

export { onCommentEnd, onCommentStart, onLiteral, word }
