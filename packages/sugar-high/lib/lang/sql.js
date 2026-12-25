// @ts-check

export const keywords = new Set([
  'add', 'all', 'alter', 'and', 'as', 'asc', 'between', 'by', 'case', 'check',
  'column', 'constraint', 'create', 'cross', 'database', 'default', 'delete', 'desc',
  'distinct', 'drop', 'else', 'end', 'exists', 'foreign', 'from', 'full', 'group',
  'having', 'in', 'index', 'inner', 'insert', 'into', 'is', 'join', 'key', 'left',
  'like', 'limit', 'not', 'null', 'offset', 'on', 'or', 'order', 'outer', 'primary',
  'references', 'right', 'select', 'set', 'table', 'then', 'union', 'unique', 'update',
  'values', 'view', 'when', 'where', 'with',
])

export const typeKeywords = new Set([
  'bigint', 'binary', 'bit', 'blob', 'boolean', 'char', 'date', 'datetime', 'decimal',
  'double', 'float', 'int', 'integer', 'interval', 'json', 'numeric', 'real', 'smallint',
  'text', 'time', 'timestamp', 'uuid', 'varchar',
])

export const caseInsensitive = true

/** @param {string} curr @param {string | undefined} next */
export const onCommentStart = (curr, next) =>
  curr === '-' && next === '-' ? 1 : curr === '/' && next === '*' ? 2 : 0

export { onCommentEnd } from '../presets/clike-base.js'
