import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const named = (code: string, lang: string) =>
  tokenize(code, configs[lang]).map(([type, value]) => [SugarHigh.TokenTypes[type], value])

const comments = (code: string, lang: string) =>
  named(code, lang).filter(([type]) => type === 'comment').map(([, value]) => value)

describe('block comments', () => {
  it.each(['javascript', 'typescript', 'css', 'c', 'java', 'go', 'sql', 'php', 'rust', 'swift', 'kotlin'])(
    'do not close at the start in %s', (lang) => {
      expect(comments('/*/ a { b } */ c /**/ d /***/', lang)).toEqual(['/*/ a { b } */', '/**/', '/***/'])
    },
  )

  it('opens after a multiplication sign', () => {
    expect(comments('2 */* two */3', 'javascript')).toEqual(['/* two */'])
    expect(comments('2 */* two */3', 'c')).toEqual(['/* two */'])
  })

  it('does not close at the start in powershell', () => {
    expect(comments('<#> a #> b', 'powershell')).toEqual(['<#> a #>'])
  })

  it.each(['rust', 'swift', 'kotlin'])('nest in %s', (lang) => {
    expect(comments('/* a /* b */ c */ d // e /* f\n/* g */', lang)).toEqual(['/* a /* b */ c */', '// e /* f\n', '/* g */'])
    expect(comments('/* /*/ a */ b */ c', lang)).toEqual(['/* /*/ a */ b */'])
    expect(comments('/* a\n/* b */\nc', lang)).toEqual(['/* a\n/* b */\nc'])
  })

  it.each(['c', 'java', 'go'])('do not nest in %s', (lang) => {
    expect(comments('/*/////\n BANNER\n/////*/ c', lang)).toEqual(['/*/////\n BANNER\n/////*/'])
    expect(comments('/* a /* b */ c', lang)).toEqual(['/* a /* b */'])
  })
})
