// @ts-check

import * as c from '../lang/c.js'
import * as cpp from '../lang/cpp.js'
import * as csharp from '../lang/csharp.js'
import * as css from '../lang/css.js'
import * as diff from '../lang/diff.js'
import * as dockerfile from '../lang/dockerfile.js'
import * as elixir from '../lang/elixir.js'
import * as go from '../lang/go.js'
import * as glsl from '../lang/glsl.js'
import * as graphql from '../lang/graphql.js'
import * as hcl from '../lang/hcl.js'
import * as html from '../lang/html.js'
import * as java from '../lang/java.js'
import * as javascript from '../lang/javascript.js'
import * as json from '../lang/json.js'
import * as kotlin from '../lang/kotlin.js'
import * as lua from '../lang/lua.js'
import * as markdown from '../lang/markdown.js'
import * as php from '../lang/php.js'
import * as plaintext from '../lang/plaintext.js'
import * as powershell from '../lang/powershell.js'
import * as python from '../lang/python.js'
import * as ruby from '../lang/ruby.js'
import * as rust from '../lang/rust.js'
import * as shell from '../lang/shell.js'
import * as sql from '../lang/sql.js'
import * as swift from '../lang/swift.js'
import * as toml from '../lang/toml.js'
import * as typescript from '../lang/typescript.js'
import * as yaml from '../lang/yaml.js'
import * as zig from '../lang/zig.js'

// List each field instead of passing the module itself: a module used as an object makes bundlers
// add a getter for every export.
function createConfigs() {
  const htmlConfig = {
    jsx: html.jsx,
    regex: html.regex,
    templateStrings: html.templateStrings,
    keywords: html.keywords,
    onCommentStart: html.onCommentStart,
    onCommentEnd: html.onCommentEnd,
    tokenize: html.tokenize,
  }

  return {
    javascript: { tokenize: javascript.tokenize },
    typescript: { tokenize: typescript.tokenize },
    css: {
      keywords: css.keywords,
      word: css.word,
      onCommentStart: css.onCommentStart,
      onCommentEnd: css.onCommentEnd,
      onLiteral: css.onLiteral,
      tokenize: css.tokenize,
    },
    python: {
      keywords: python.keywords,
      onCommentStart: python.onCommentStart,
      onCommentEnd: python.onCommentEnd,
      onLiteral: python.onLiteral,
    },
    c: {
      keywords: c.keywords,
      typeKeywords: c.typeKeywords,
      word: c.word,
      onCommentStart: c.onCommentStart,
      onCommentEnd: c.onCommentEnd,
      onLiteral: c.onLiteral,
    },
    go: {
      keywords: go.keywords,
      typeKeywords: go.typeKeywords,
      onCommentStart: go.onCommentStart,
      onCommentEnd: go.onCommentEnd,
      onLiteral: go.onLiteral,
    },
    glsl: {
      keywords: glsl.keywords,
      typeKeywords: glsl.typeKeywords,
      onCommentStart: glsl.onCommentStart,
      onCommentEnd: glsl.onCommentEnd,
    },
    java: {
      keywords: java.keywords,
      typeKeywords: java.typeKeywords,
      onCommentStart: java.onCommentStart,
      onCommentEnd: java.onCommentEnd,
      onLiteral: java.onLiteral,
    },
    rust: {
      keywords: rust.keywords,
      word: rust.word,
      onCommentStart: rust.onCommentStart,
      onCommentEnd: rust.onCommentEnd,
    },
    json: {
      keywords: json.keywords,
      keys: json.keys,
      onCommentStart: json.onCommentStart,
      onCommentEnd: json.onCommentEnd,
    },
    diff: {
      keywords: diff.keywords,
      word: diff.word,
      annotateLine: diff.annotateLine,
    },
    shell: {
      keywords: shell.keywords,
      onCommentStart: shell.onCommentStart,
      onCommentEnd: shell.onCommentEnd,
      onLiteral: shell.onLiteral,
    },
    cpp: {
      keywords: cpp.keywords,
      typeKeywords: cpp.typeKeywords,
      word: cpp.word,
      onCommentStart: cpp.onCommentStart,
      onCommentEnd: cpp.onCommentEnd,
      onLiteral: cpp.onLiteral,
    },
    csharp: {
      keywords: csharp.keywords,
      typeKeywords: csharp.typeKeywords,
      onCommentStart: csharp.onCommentStart,
      onCommentEnd: csharp.onCommentEnd,
      onLiteral: csharp.onLiteral,
    },
    sql: {
      caseInsensitive: sql.caseInsensitive,
      keywords: sql.keywords,
      typeKeywords: sql.typeKeywords,
      onCommentStart: sql.onCommentStart,
      onCommentEnd: sql.onCommentEnd,
    },
    html: htmlConfig,
    vue: htmlConfig,
    svelte: htmlConfig,
    yaml: {
      keywords: yaml.keywords,
      keys: yaml.keys,
      word: yaml.word,
      onCommentStart: yaml.onCommentStart,
      onCommentEnd: yaml.onCommentEnd,
    },
    markdown: {
      keywords: markdown.keywords,
      onCommentStart: markdown.onCommentStart,
      onCommentEnd: markdown.onCommentEnd,
      tokenize: markdown.tokenize,
      annotateLine: markdown.annotateLine,
    },
    plaintext: { tokenize: plaintext.tokenize },
    ruby: {
      keywords: ruby.keywords,
      onCommentStart: ruby.onCommentStart,
      onCommentEnd: ruby.onCommentEnd,
      onLiteral: ruby.onLiteral,
    },
    kotlin: {
      keywords: kotlin.keywords,
      typeKeywords: kotlin.typeKeywords,
      onCommentStart: kotlin.onCommentStart,
      onCommentEnd: kotlin.onCommentEnd,
      onLiteral: kotlin.onLiteral,
    },
    swift: {
      keywords: swift.keywords,
      typeKeywords: swift.typeKeywords,
      onCommentStart: swift.onCommentStart,
      onCommentEnd: swift.onCommentEnd,
      onLiteral: swift.onLiteral,
    },
    php: {
      keywords: php.keywords,
      typeKeywords: php.typeKeywords,
      onCommentStart: php.onCommentStart,
      onCommentEnd: php.onCommentEnd,
      onLiteral: php.onLiteral,
    },
    toml: {
      keywords: toml.keywords,
      keys: toml.keys,
      word: toml.word,
      onCommentStart: toml.onCommentStart,
      onCommentEnd: toml.onCommentEnd,
      onLiteral: toml.onLiteral,
    },
    powershell: {
      caseInsensitive: powershell.caseInsensitive,
      keywords: powershell.keywords,
      onCommentStart: powershell.onCommentStart,
      onCommentEnd: powershell.onCommentEnd,
    },
    dockerfile: {
      caseInsensitive: dockerfile.caseInsensitive,
      keywords: dockerfile.keywords,
      onCommentStart: dockerfile.onCommentStart,
      onCommentEnd: dockerfile.onCommentEnd,
    },
    graphql: {
      keywords: graphql.keywords,
      typeKeywords: graphql.typeKeywords,
      onCommentStart: graphql.onCommentStart,
      onCommentEnd: graphql.onCommentEnd,
      onLiteral: graphql.onLiteral,
    },
    hcl: {
      keywords: hcl.keywords,
      keys: hcl.keys,
      onCommentStart: hcl.onCommentStart,
      onCommentEnd: hcl.onCommentEnd,
      onLiteral: hcl.onLiteral,
    },
    zig: {
      keywords: zig.keywords,
      typeKeywords: zig.typeKeywords,
      onCommentStart: zig.onCommentStart,
      onCommentEnd: zig.onCommentEnd,
      onLiteral: zig.onLiteral,
    },
    lua: {
      keywords: lua.keywords,
      onCommentStart: lua.onCommentStart,
      onCommentEnd: lua.onCommentEnd,
      onLiteral: lua.onLiteral,
    },
    elixir: {
      keywords: elixir.keywords,
      keys: elixir.keys,
      word: elixir.word,
      onCommentStart: elixir.onCommentStart,
      onCommentEnd: elixir.onCommentEnd,
      onLiteral: elixir.onLiteral,
    },
  }
}

const configs = /* @__PURE__ */ createConfigs()

/** @param {string | undefined} name */
function configFor(name) {
  return configs[name || 'javascript']
}

export { configFor, configs }
