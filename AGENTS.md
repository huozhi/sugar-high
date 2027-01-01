# Development

- Packages live in `packages/`: `sugar-high`, `react` (`@sugar-high/react`), and `remark`
  (`@sugar-high/remark`). Apps live in `apps/`.
- Always use the running development server at `http://localhost:3000` to verify site changes; do
  not run a production build for verification.
- For website-only changes, implement and verify locally, then share the local preview for user
  review. Do not create or update a PR or push these changes until the user chooses whether to
  use a PR or push directly to `main`.
- Keep README benchmarks after the usage and API documentation, before License. Refresh the
  existing benchmark markers in place; do not move the section back above Install.
- Use pnpm. Run `pnpm test`, `pnpm build`, and `git diff --check` before submitting changes.
- The homepage size label reads `docs/package-sizes.json`. The version PR refreshes it through
  `pnpm run version`; do not update it in other pull requests.
- For React layout changes, build the React package and optionally run
  `pnpm --filter @sugar-high/react test:browser`. This uses an existing `agent-browser` installation
  to verify the built components without a site server. It skips successfully when the CLI is
  absent locally; do not install browser tooling just to run it locally. CI installs a pinned CLI
  and runs it in the separate `react-layout` job on pushes to `main` (including merged PRs).
  It is not part of PR checks or the default unit tests.
- Keep internal package dependencies on `workspace:^` (or `workspace:*` for private apps); pnpm
  rewrites them to normal semver ranges when publishing.
- Add a Changeset with `pnpm changeset` for user-facing package changes. Do not add one for
  internal-only work unless requested.

# Pull requests

- Use Conventional Commits for commit and pull request titles. Start the subject after the type
  prefix with a lowercase letter, for example `fix: preserve multiline comments`, not
  `fix: Preserve multiline comments`.
- Prefix commit and pull request titles by change type: `feat:` for features, `fix:` for patches
  and bug fixes, `web:` for website-only fixes, `docs:` for documentation-only changes, and
  `ci:` for CI, workflow, and release-process changes.
- Follow the prefix with a concise imperative title, for example `ci: fix package checks before
  publishing`.
- Write pull request descriptions for a reviewer who has not seen the issue. Lead with the
  user-visible problem and resulting behavior, use a concrete before/after example when helpful,
  and keep implementation details brief. Omit validation sections; CI already reports checks.
- When a change affects a public API, add an `### API changes` section near the top of the
  description, right after the opening summary. This covers exports, function signatures, options,
  callback parameters, published types, and CSS class or variable names. Show each change as a
  before/after code example, say whether it breaks existing users, and explain why the current API
  could not express it. First look for a solution that needs no API change.
- When a change affects highlighting output, put a visual diff in the description when you open the
  pull request:
  1. Write a minimal snippet that shows the change to a temporary file, outside the repository.
  2. Run `pnpm visual-diff <snippet file>` and check the generated images.
  3. Run `pnpm --silent visual-diff <snippet file> --push` and paste the Markdown it prints directly
     into the description. The images go to a separate ref on your `origin` (normally your fork), not
     to your branch. Never commit them to the pull request.

  Do not ask the reviewer to run it or link to another pull request instead. Images are public, so
  never use private code.
- Include benchmark results when required, but keep setup details and internal workflow notes out
  of the main narrative unless they affect how a reviewer should assess the change.

# Architecture

- Keep the default API focused on the common path. Put advanced composition in existing subpaths
  such as `sugar-high/core`; do not add an export or option when the current API can express it.
- Prefer short canonical names with one meaning. Avoid aliases for the same operation, duplicate
  exports, and separate language implementations for compatible dialects.
- Keep options few and orthogonal: language selection, class composition, and mutable display
  hooks should remain distinct. The root highlighter must not forward undocumented options into
  core parsing.
- Keep internal function signatures small and give each stage one job. `html(tokens)` is only the
  default fast path; display options such as `cx`, `mark`, and `markLine` belong in
  `render(parsed, options)`. Do not thread individual options through as extra positional
  parameters, such as `html(tokens, cx)`, to save a small amount of time.
- Treat exported language metadata and configurations as shared read-only data. Do not mutate the
  registry at runtime; copy a configuration before extending it.
- Bundle size is part of every API and architecture decision. Measure affected entry points and
  prefer the simpler design when added abstraction does not earn its bytes.
- Run `pnpm --filter sugar-high benchmark` for architecture changes and include the affected
  minified and gzip sizes in the pull request description.

# Highlighting style

The default look is deliberately restrained: most code stays in the text color. Treat it as part of
the public contract.

- Keep these JavaScript and TypeScript token types, even if another highlighter differs:

  | Code | Token type |
  | --- | --- |
  | `foo` in `{ foo: 1 }`, and interface or class fields | `identifier` |
  | `"foo"` in `{ "foo": 1 }` | `string` |
  | `foo` in `user.foo` | `property` |
  | `foo` in `<A foo={1}>` | `property` |

- Do not mark unquoted keys as `property`, by default or behind an option. #294 did this and #295
  reverted it because it made the `taffy` theme too light; #321 and the first version of #386
  proposed it again. JSON, YAML, TOML, and HCL keys are `property`; that is not a precedent for
  JavaScript.
- Fixing a word with a wrong token type is welcome, such as `type` in `{ type: 'x' }` colored as a
  keyword. Prefer the fix that adds no new color.
- Do not change `taffy` colors to make up for a tokenizer change.
- Before proposing a change to token types or theme colors, search merged, closed, and reverted pull
  requests for it. Show the result in `taffy` light and dark, not only accuracy numbers.

# Changing a lexer

- Put a rule in the narrowest place that can express it: the language preset first (`word`,
  `onLiteral`, `keys`, comment hooks), then a shared helper in `lib/presets`, and `core.js` last.
  Syntax of one language, such as PHP's `$name`, never belongs in `core.js`.
- Most languages run through `core.js`. For a change there, check other languages that use the same
  characters, and add tests that their tokens stay the same. For example, `.5` is a number in CSS,
  but the `.0` in Rust's `next()?.0` is a property.
- Search `lib/presets` before writing a scanner. Extend a helper such as `literal()` instead of
  adding or moving a hand-written loop.
- Hooks run for almost every token. Compare `curr` first and return early; run a regex, slice, or
  string concatenation only after that.
- Highlight, do not validate. Prefer a short pattern that accepts some invalid code over a precise
  one, and leave rare cases alone when fixing them costs size in `core.js`.
- Measure size and speed from `packages/sugar-high` with
  `node scripts/benchmark.mjs --markdown --perf --base origin/main`. In the pull request, state the
  gzip change of `sugar-high` and `sugar-high/core`, the speed of the affected languages, and any
  case that is still wrong.

# Releases

- Pushes to `main` run the `Release PR` workflow, which may create/update the Changesets version PR
  but must never publish packages.
- Merge the version PR to apply versions and changelogs.
- That workflow also comments bundle size and performance against the latest npm release on the
  version PR, so the release's combined effect is visible before merging.
- Publishing is manual: Actions → Publish → Run workflow on `main`. Keep the `publish.yml` file name;
  npm trusted publishing is tied to it.
- npm publishing uses trusted publishing through OIDC. Do not add npm tokens or publish directly
  from CI.
- The manual publish job uses Changesets to create package tags and GitHub Releases from the
  reviewed changelogs. Major umbrella releases may still use separately curated `vX.Y.Z` notes.
