// @ts-check
import { onCommentEnd, onCommentStartWithHash } from '../presets/clike-base.js'
import { heredoc } from '../presets/strings.js'

export const keywords = new Set(['abstract','and','array','as','break','callable','case','catch','class','clone','const','continue','declare','default','do','echo','else','elseif','empty','enddeclare','endfor','endforeach','endif','endswitch','endwhile','enum','eval','exit','extends','false','final','finally','fn','for','foreach','from','function','global','goto','if','implements','include','include_once','instanceof','insteadof','interface','isset','list','match','namespace','new','null','or','print','private','protected','public','readonly','require','require_once','return','static','switch','throw','trait','true','try','unset','use','var','while','xor','yield'])
export const typeKeywords = new Set(['bool','float','int','iterable','mixed','never','object','string','void'])
export { onCommentEnd }

// `#[` opens an attribute, such as `#[Route('/')]`.
/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) => next === '[' ? 0 : onCommentStartWithHash(curr, next)

export const onLiteral = heredoc(/<<<\s*["']?([a-z_]\w*)/i)
