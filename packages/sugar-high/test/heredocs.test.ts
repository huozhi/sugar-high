import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const named = (code: string, lang: string) =>
  tokenize(code, configs[lang]).map(([type, value]) => [SugarHigh.TokenTypes[type], value])

const cases: Array<[lang: string, opening: string, body: string, after: string]> = [
  ['shell', 'cat <<EOF > "$file"', "\nDon't # stop\nEOF", '\nls "$dir"'],
  ['shell', "cat <<'END-TEXT' | sh", '\n"open\nEND\nEND-TEXT', '\nls'],
  ['shell', '  cat <<-EOF', "\n\tit's\n\tEOF", '\n)'],
  ['shell', '\ncat <<EOF', "\nit's\nEOF", '\nls'],
  ['ruby', 'sql = <<~SQL.strip', "\n  SELECT 'a # b\nSQL", '\nputs sql'],
  ['ruby', "run(<<-'CODE', 1)", '\n  "open\n  CODE', '\nputs 1'],
  ['php', '$text = <<<HTML', "\n  <p>Don't</p>\n  HTML", ';\necho $text;'],
  ['php', "$text = <<<'SQL'", '\n"open\nSQL', ";\necho 'a';"],
  ['hcl', 'policy = <<-EOT', "\n    it's # here\n  EOT", '\nname = "a"'],
]

describe('heredocs', () => {
  it.each(cases)('%s reads the lines after %j as text', (lang, opening, body, after) => {
    for (const eol of ['\n', '\r\n']) {
      const [start, text, rest] = [opening, body, after].map(part => part.replaceAll('\n', eol))
      const tokens = named(start + text + rest, lang)
      const index = tokens.findIndex(([, value]) => value === text)
      expect(tokens[index]).toEqual(['string', text])
      expect(tokens.slice(0, index)).toEqual(named(start, lang))
      expect(tokens.slice(index + 1)).toEqual(named(rest, lang))
    }
  })

  it.each([
    ['shell', 'x=$((1 << n))\nls n'],
    ['shell', 'cat <<< EOF\nls\nEOF'],
    ['shell', '# cat <<EOF\nls\nEOF'],
    ['shell', 'cat <<EOF\nls'],
    ['shell', 'cat \\\n<<EOF\nls\nEOF'],
    ['ruby', 'class << self\n  def a; end\nself\nend'],
    ['ruby', 'list <<item\nitem'],
    ['ruby', 'list << User\nUser.new'],
    ['php', '$a = 1 << B;\nB();'],
  ])('%s keeps other uses of << in %j as code', (lang, code) => {
    expect(named(code, lang).filter(([type]) => type === 'string')).toEqual([])
  })
})
