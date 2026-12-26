import type { HighlightOptions } from '../presets/javascript-runtime.js';
export function tokenize(code: string, options: HighlightOptions | undefined): Array<[number, string]>;
