# @sugar-high/remark

## 1.0.6

### Patch Changes

- f95d1cf: Bound fence metadata highlight ranges to the number of lines in the code block.
- Updated dependencies [25ecb0c]
  - sugar-high@2.9.1

## 1.0.5

### Patch Changes

- 9f49f39: Resolve punctuation in code fence aliases such as `c++` and `c#` and handle empty code blocks.
- Updated dependencies [d3b9bbf]
- Updated dependencies [4f92659]
  - sugar-high@2.8.0

## 1.0.4

### Patch Changes

- a7a0c15: Require Sugar High 2.6.4 or later to include the latest tokenization performance improvements.
- Updated dependencies [a19ced0]
  - sugar-high@2.6.4

## 1.0.3

### Patch Changes

- 4996c5b: Update the React and remark integrations to pick up the latest language support from Sugar High.

## 1.0.2

### Patch Changes

- a72f0c2: Install Sugar High as a runtime dependency of the React package instead of requiring applications to declare it as a peer dependency. Document the simplified React and Remark installation commands.

## 1.0.1

### Patch Changes

- 43771a4: fix inline style of remark plugin rendered lines

## 1.0.0

### Major Changes

- 70ddc26: Release Sugar High v2 with canonical multi-language highlighting, a composable core, typed generated nodes, granular token and line styling, first-party React components, Remark integration, themes, and updated documentation.

  The default `highlight()` API stays focused on common highlighting, while `sugar-high/core` provides `parse()`, `generate()`, and `render()` for advanced composition. Language aliases are normalized through `sugar-high/lang`, and related dialects share canonical implementations.

### Patch Changes

- Updated dependencies [70ddc26]
  - sugar-high@2.0.0
