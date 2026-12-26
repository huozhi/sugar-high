export type HighlightOptions = {
    keywords?: Set<string> | undefined;
    typeKeywords?: Set<string> | undefined;
    onCommentStart?: ((curr: string, next: string, index: number, code: string) => number | boolean) | undefined;
    onCommentEnd?: import("../core.js").ParseOptions["onCommentEnd"];
    /**
     * Separator after a quoted key.
     */
    keys?: ":" | "=" | undefined;
    /**
     * Whether JSX tag parsing is enabled.
     */
    jsx?: boolean | undefined;
    /**
     * Whether JavaScript-style regular expressions are enabled.
     */
    regex?: boolean | undefined;
    /**
     * Whether JavaScript template strings are enabled.
     */
    templateStrings?: boolean | undefined;
    /**
     * Whether keyword matching ignores case.
     */
    caseInsensitive?: boolean | undefined;
    /**
     * Override heuristic TypeScript detection.
     */
    typescript?: boolean | undefined;
    annotateLine?: ((line: import("../core.js").AnnotateLine) => void) | undefined;
};
/**
 * @param {string} code
 * @param {HighlightOptions | undefined} options
 * @param {(code: string) => boolean} [detectTypeScript] Decides when `options.typescript` is unset.
 * @return {Array<[number, string]>}
 */
export function tokenize(code: string, options: HighlightOptions | undefined, detectTypeScript?: (code: string) => boolean): Array<[number, string]>;
