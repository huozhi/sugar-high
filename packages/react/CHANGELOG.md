# @sugar-high/react

## 2.6.1

### Patch Changes

- eaa2fdf: Keep the Git email signature separator out of the removed lines in `Diff` when displaying a patch from `git format-patch`.
- Updated dependencies [8650756]
- Updated dependencies [0c0673b]
- Updated dependencies [8132917]
- Updated dependencies [cb507c3]
- Updated dependencies [607a8ec]
- Updated dependencies [4dac8ea]
- Updated dependencies [221e0ac]
- Updated dependencies [8098432]
- Updated dependencies [dc3f8a9]
- Updated dependencies [9e73911]
- Updated dependencies [66558d1]
- Updated dependencies [397ff2c]
- Updated dependencies [90bdf52]
- Updated dependencies [c50a748]
  - sugar-high@2.9.2

## 2.6.0

### Minor Changes

- 95308a0: Add `focusLines` to `Code`. It dims every other line until the block is hovered.
- 1a89243: Add a `Diff` component that shows the changes between `before` and `after`, or a unified `patch`, with syntax highlighting for the code's own language.

### Patch Changes

- 488fca3: Show the added or removed blank line when `Diff` compares an empty file with a file containing just a newline.
- 108e5a6: Re-export themes from `sugar-high/themes`. `@sugar-high/react/themes` keeps the same names, colors, and types.
- 4774442: Render unchanged lines in `Diff` only once so `mark` runs once per displayed token per render.
- f79a5aa: Give `highlightLines` and the added and removed lines of `lang="diff"` visible default colors, keep line backgrounds inside the block and reaching its right edge, stop `Code` from showing an extra empty line for a final newline, and skip parsing again when the code has not changed.
- Updated dependencies [dad36cc]
- Updated dependencies [6acd27b]
- Updated dependencies [2a01e6d]
- Updated dependencies [108e5a6]
- Updated dependencies [58352de]
- Updated dependencies [eeacedd]
  - sugar-high@2.9.0

## 2.5.4

### Patch Changes

- b79a835: Fix Editor selections extending into the next word when outdenting multiple lines with Shift+Tab.
- Updated dependencies [9e4a377]
- Updated dependencies [b977173]
- Updated dependencies [41d718b]
- Updated dependencies [176ca32]
- Updated dependencies [3b972aa]
- Updated dependencies [756d454]
- Updated dependencies [264664d]
- Updated dependencies [fa2bb0f]
- Updated dependencies [f9cc121]
- Updated dependencies [8ef6730]
- Updated dependencies [8d93299]
  - sugar-high@2.8.2

## 2.5.3

### Patch Changes

- 5474a11: Let Tab and Shift+Tab move focus out of a read-only Editor without changing its text or firing onChange.
- a99b835: Speed up rendering large file trees by computing row positions once per tree.
- 5e08d65: Keep language presets out of bundles that only use FileTree from @sugar-high/react.
- 295da4e: Fix the TypeScript types for `Code` from `@sugar-high/react/core` so `lang` accepts language presets such as `sugar-high/lang/python`.
- Updated dependencies [f7090e7]
- Updated dependencies [c3c0ca0]
- Updated dependencies [f7d95cc]
- Updated dependencies [8a01a5f]
  - sugar-high@2.8.1

## 2.5.2

### Patch Changes

- d92dab6: Reduce temporary objects when rendering Code and Highlight without custom classes or display hooks.
- Updated dependencies [d3b9bbf]
- Updated dependencies [4f92659]
  - sugar-high@2.8.0

## 2.5.1

### Patch Changes

- a7a0c15: Require Sugar High 2.6.4 or later to include the latest tokenization performance improvements.
- Updated dependencies [a19ced0]
  - sugar-high@2.6.4

## 2.5.0

### Minor Changes

- 6012575: Support GLSL highlighting in `Code` and `Editor` with `lang="glsl"`.

### Patch Changes

- Updated dependencies [47610a5]
  - sugar-high@2.6.0

## 2.4.1

### Patch Changes

- 4996c5b: Update the React and remark integrations to pick up the latest language support from Sugar High.

## 2.4.0

### Minor Changes

- a63d7ed: Add opt-in WebGPU syntax highlighting through `sugar-high/gpu` and client-side `Code` and `Editor` components from `@sugar-high/react/gpu`. The experimental `gpu-lexer` integration is an optional peer dependency accepting version 0.0.2 and newer, and is installed separately.

### Patch Changes

- Updated dependencies [a63d7ed]
  - sugar-high@2.4.0

## 2.3.1

### Patch Changes

- a72f0c2: Install Sugar High as a runtime dependency of the React package instead of requiring applications to declare it as a peer dependency. Document the simplified React and Remark installation commands.

## 2.3.0

### Minor Changes

- bed24dc: Add a themed FileTree with controlled file selection, folder expansion, and keyboard navigation that composes with Editor or Code.
- 6c43b5c: Render highlighted lines in Code and Editor as blocks to prevent extra baseline spacing after blank lines and keep editor selection aligned. Custom styles relying on inline-block line alignment should be reviewed.

### Patch Changes

- bda310f: Keep file tree row backgrounds, focus outlines, and click targets aligned with long filenames and deeply nested paths when scrolling horizontally.
  
  Preserve the selected file's background while hovering.
  
  Keep the tree contained in narrow or short panels and give larger filename text a consistent line height.
  
  Isolate filename text direction and mirror indentation and disclosure arrows in right-to-left trees.
  
  Use the theme foreground for selection and focus contrast, and system selection colors in forced-color mode.

## 2.2.3

### Patch Changes

- 22812aa: Keep editor text and highlighting aligned by inheriting font size, line height, and letter spacing from the root, and prevent later global code styles from changing the highlighted layer's typography independently.

## 2.2.2

### Patch Changes

- 0fd8503: Keep empty code lines full-height, match Code and Editor wrapping at the same width, and apply fontSize consistently to source text and filename headers.

## 2.2.1

### Patch Changes

- c3fe994: Keep the default editor and editable-title caret visible when their text layer is transparent.

## 2.2.0

### Minor Changes

- fdc0a35: Add JavaScript theme objects, a `theme` prop for Code and Editor, ten built-in presets including
  Taffy and Vercel, and automatic light and dark palettes through the inherited CSS color scheme.

## 2.1.0

### Minor Changes

- 2c64725: Add starting line numbers and configurable long-line wrapping to `Code` and `Editor`.
- 2af2b1d: Add a registry-free, server-compatible `@sugar-high/react/core` entry whose `Code` component accepts language configurations through `lang`.
- 359f2e3: Add Tab and Shift+Tab indentation to `Editor`, plus `textareaProps` for customizing the underlying textarea.
- 3ecadac: Add a server-compatible headless `Highlight` API with a `render` prop to `@sugar-high/react/core`.

## 2.0.0

### Major Changes

- e0bd2d1: Improve editor value synchronization and highlighting performance, add `defaultValue` for
  uncontrolled editors, and introduce canonical `data-sh-*` component markers while retaining the
  Codice compatibility attributes. Replace the legacy `--codice-*` styling variables with canonical
  `--sh-*` variables.

## 1.0.0

### Major Changes

- 70ddc26: Release Sugar High v2 with canonical multi-language highlighting, a composable core, typed generated nodes, granular token and line styling, first-party React components, Remark integration, themes, and updated documentation.

  The default `highlight()` API stays focused on common highlighting, while `sugar-high/core` provides `parse()`, `generate()`, and `render()` for advanced composition. Language aliases are normalized through `sugar-high/lang`, and related dialects share canonical implementations.

### Patch Changes

- Updated dependencies [70ddc26]
  - sugar-high@2.0.0
