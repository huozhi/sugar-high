// @ts-check

import { configs } from './presets/configs.js'

/**
 * @typedef {import('./core.js').ParseOptions} ParseOptions
 * @typedef {{ id: string, extension: string, aliases: readonly string[] }} LanguageMetadata
 * @typedef {LanguageMetadata & { config?: ParseOptions }} Language
 */

// Keep configurations out of this table so bundles that only use `lang()` can drop every preset.
/** @type {readonly LanguageMetadata[]} */
const metadata = [
  { id: 'javascript', extension: 'js', aliases: ['js', 'jsx', 'node'] },
  { id: 'typescript', extension: 'ts', aliases: ['ts', 'tsx'] },
  { id: 'css', extension: 'css', aliases: ['scss'] },
  { id: 'python', extension: 'py', aliases: ['py', 'python3'] },
  { id: 'c', extension: 'c', aliases: [] },
  { id: 'go', extension: 'go', aliases: ['golang'] },
  { id: 'glsl', extension: 'glsl', aliases: ['vert', 'frag', 'geom', 'tesc', 'tese', 'comp'] },
  { id: 'java', extension: 'java', aliases: [] },
  { id: 'rust', extension: 'rs', aliases: ['rs'] },
  { id: 'json', extension: 'json', aliases: ['jsonc'] },
  { id: 'diff', extension: 'diff', aliases: ['patch'] },
  { id: 'shell', extension: 'sh', aliases: ['sh', 'bash', 'zsh'] },
  { id: 'cpp', extension: 'cpp', aliases: ['c++', 'cc', 'cxx'] },
  { id: 'csharp', extension: 'cs', aliases: ['c#', 'cs', 'dotnet'] },
  { id: 'sql', extension: 'sql', aliases: [] },
  { id: 'html', extension: 'html', aliases: ['htm', 'xml'] },
  { id: 'vue', extension: 'vue', aliases: [] },
  { id: 'svelte', extension: 'svelte', aliases: [] },
  { id: 'yaml', extension: 'yaml', aliases: ['yml'] },
  { id: 'markdown', extension: 'md', aliases: ['md', 'mdx'] },
  { id: 'plaintext', extension: 'txt', aliases: ['text', 'plain'] },
  { id: 'ruby', extension: 'rb', aliases: [] },
  { id: 'kotlin', extension: 'kt', aliases: ['kts'] },
  { id: 'swift', extension: 'swift', aliases: [] },
  { id: 'php', extension: 'php', aliases: [] },
  { id: 'toml', extension: 'toml', aliases: [] },
  { id: 'powershell', extension: 'ps1', aliases: ['pwsh'] },
  { id: 'dockerfile', extension: 'dockerfile', aliases: ['docker'] },
  { id: 'graphql', extension: 'graphql', aliases: ['gql'] },
  { id: 'hcl', extension: 'hcl', aliases: ['terraform', 'tf'] },
  { id: 'zig', extension: 'zig', aliases: [] },
  { id: 'lua', extension: 'lua', aliases: [] },
  { id: 'elixir', extension: 'ex', aliases: ['exs'] },
]

/** @type {readonly Language[]} */
const languages = /* @__PURE__ */ metadata.map(language => ({ ...language, config: configs[language.id] }))

/** @type {Map<string, string>} */
const names = /* @__PURE__ */ new Map(metadata.flatMap(({ id, extension, aliases }) =>
  [id, extension, ...aliases].map(name => [name, id])))

/**
 * Resolve a name, alias, or extension to its canonical language name.
 * @param {string} name
 * @returns {string | undefined}
 */
function lang(name) {
  if (typeof name !== 'string') return undefined
  return names.get(name.trim().toLowerCase().replace(/^\./, ''))
}

export {
  lang,
  languages,
}
