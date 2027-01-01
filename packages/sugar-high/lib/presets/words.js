// @ts-check

/**
 * Build a set from words separated by spaces. Words that many languages share come first and in the
 * same order, because gzip stores a repeated run of words only once.
 * @param {string} list
 */
export const words = (list) => new Set(list.split(' '))
