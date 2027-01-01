import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const comments = (code: string, lang: string) =>
  tokenize(code, configs[lang])
    .filter(([type]) => SugarHigh.TokenTypes[type] === 'comment')
    .map(([, value]) => value)

describe('block comments', () => {
  it.each(['javascript', 'typescript', 'css', 'c', 'cpp', 'csharp', 'java', 'go', 'glsl', 'sql', 'php', 'hcl'])(
    'keep a banner whole in %s', (lang) => {
      const banner = '/*/////\n BANNER\n/////*/'
      expect(comments(`${banner} a`, lang)).toEqual([banner])
    },
  )

  it.each(['javascript', 'css', 'c', 'rust', 'swift', 'kotlin'])('do not close at their own start in %s', (lang) => {
    expect(comments('/*/ a */ b /**/ c /***/ d', lang)).toEqual(['/*/ a */', '/**/', '/***/'])
  })

  it.each(['javascript', 'c'])('open after a multiplication sign in %s', (lang) => {
    expect(comments('2 */* two */3', lang)).toEqual(['/* two */'])
  })

  it.each(['c', 'java', 'go'])('do not nest in %s', (lang) => {
    expect(comments('/* a /* b */ c', lang)).toEqual(['/* a /* b */'])
  })

  it.each(['javascript', 'c'])('run to the end of the code without a close in %s', (lang) => {
    for (const code of ['/*', '/*/', '/* a', '/* a *']) expect(comments(code, lang)).toEqual([code])
  })
})
