# Changelog — `tree-sitter-ktav`

All notable changes to the `tree-sitter-ktav` grammar are documented
here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
this package follows [Semantic Versioning](https://semver.org/) with
the convention that, while pre-1.0, a minor bump signals a breaking
change to the parser's emitted AST.

For the format specification's own history, see the
[`ktav-lang/spec`](https://github.com/ktav-lang/spec) repository.

**Languages:** **English** · [Русский](CHANGELOG.ru.md) · [简体中文](CHANGELOG.zh.md)

## Unreleased

- Prepare **0.9.0** (metadata alignment only, not yet released): the
  crate, npm and Tree-sitter metadata versions move to 0.9.0, and the
  spec submodule pointer moves to spec `main`
  (`6390786b6de71823d8cae496e5e270bd10950238`). Ktav 0.9 keeps the
  0.8.1 syntax: no parsing rules change, the emitted AST and every
  corpus expectation are unchanged. The conformance runner stays
  pinned to `spec/versions/0.8` (Ktav **0.8.1**, 340 fixtures across
  five categories: 228 valid, 90 invalid, 5 unrepresentable,
  4 parseable-unrepresentable, 13 strict-lossy), walked by the Rust
  conformance suite under `cargo test`; the Tree-sitter CI job covers
  only its own corpus in `test/corpus`. Tree-sitter checks parse
  success and the root kind only — it is not the normative semantic
  parser. The 0.9 draft corpus (412 fixtures) is not wired into the
  grammar runner.
- Generated parser sources stay verified in CI, not locally: pinned
  `tree-sitter-cli` (0.26.8) runs `tree-sitter generate` before the
  corpus tests on Ubuntu, macOS and Windows, and `git diff --exit-code`
  guards `src/grammar.json`, `src/node-types.json`, `src/parser.c` and
  `src/tree_sitter/*` against drift from `grammar.js`.

## [0.8.1] — 2026-10-26

- Align crate, npm and Tree-sitter metadata versions on 0.8.1 and pin
  the spec submodule to `v0.8.1`. The corpus guard tracks all 340 fixtures
  in all five categories (228/90/5/4/13), without widening syntax exemptions.
- Add Node binding regressions for lowercase-only numeric prefixes in
  whole-line, root-array and inline values, with LF, CRLF, CR and no final
  newline. `0x1A` is numeric; `0X1A`, `0O17` and `0B101` are Strings.
- Pin syntax errors for explicit roots left open at EOF, with closed-root
  controls. Syntax rules are unchanged; the generated parser's version
  metadata is synchronized with 0.8.1. Semantic and raw UTF-8 validation
  remain outside Tree-sitter.
- Update installation and status documentation in English, Russian and Chinese.

## [0.8.0] — 2026-09-28

Grammar tracks Ktav spec **0.8.0** (spec submodule pinned to `v0.8.0`)
and covers every syntax change since 0.6: 0.7.0's quoted keys, escape
table, whitespace set and root-kind rules, and 0.8.0's § 5.2 leading-zero
typing rule. The crate/package version moves to **0.8.0**, in step with
the core and the specification (0.7.x was never tagged for this package).

### Added

- Quoted key segments (§ 5.3.3): a key segment may be written `"…"`,
  `'…'` or `` `…` `` instead of bare, per dotted-path segment, and is
  distinguished from a bare key in `queries/highlights.scm`. An empty
  quoted segment (`""`, `''`, ` `` `) is a parse error (`EmptyKey`,
  § 6.5); `" "` is a valid one-space key.
- The escape table is complete, at 14 forms (§ 3.7), including `\uXXXX`
  with surrogate pairs (§ 3.7.1); a lone surrogate, or a high surrogate
  not followed by a low one, is a parse error (`BadEscapeSequence`).
- Inline values inside `{...}` and `[...]` are typed like whole-line
  values: `integer`, `float` and `keyword` nodes instead of
  `inline_scalar`, whatever the literal's length (§ 5.2, § 5.8). An
  escape forces String (§ 3.7), and `::` values stay raw (§ 5.8.5).
- Exactly one leading byte-order mark is skipped (§ 3.1).

### Fixed

- The full 25-code-point whitespace set (§ 3.3) is recognised
  everywhere: indentation, token-edge trimming, compound openers and
  closers, comments and blank lines — not only ASCII whitespace.
- DEL (`0x7F`) is no longer accepted as a bare key character (§ 4).
- The spaced-key positional rule applies per segment, not per word
  (§ 5.3.3).
- A lone CR is accepted as a valid line terminator (§ 3.2).
- A raw `#` is admitted as an ordinary key character (§ 3.4, § 4).
- The first content line fixes the root kind (§ 5.0.1): pair-shaped Array
  items stay strings, and closed inline roots reject later content.
  A glued colon or unterminated leading quote can select an Array root.
- Inline raw scalars after `::` get their own dedicated grammar rule
  (§ 4, § 5.8.5) instead of falling through the generic scalar path.
- Embedded NUL bytes in multi-line string content are treated as content,
  not EOF; the external scanner now consumes the whole content line.
- Values at true EOF no longer need a trailing newline or produce a
  missing-newline error. Integers and floats keep their numeric node types.
- EOF number tokens must consume the full value, so `1.2.3` remains a
  string instead of being split after the `1.2` prefix.
- Redundant-leading-zero decimals such as `01234` and `01.5` are scalar
  nodes, not integer/float nodes, while `0`, `0.5`, and base-prefixed
  integers keep their numeric nodes (§ 5.2).
- Keyword prefixes such as `truex` remain strings; exact keywords retain
  their node type with trailing whitespace and at EOF.
- Highlight queries capture raw top-level and inline scalar values;
  locals queries define scopes and keys for inline objects.
- Inline object and array highlights capture only the anonymous brace
  and bracket delimiter tokens, leaving their contents to their own captures.

### Changed

- Conformance suite walks the spec **0.8.0** corpus (was 0.6) with no
  valid-fixture allow-list and checks root kinds against JSON oracles.
- Every `invalid/` fixture must surface a syntax error unless it needs
  key validation (`DuplicateKey`, `KeyPathConflict`) or pre-parse UTF-8
  byte validation (`InvalidUtf8`).
- Corpus guard validates manifest, version, and oracle schemas, and
  safely validates raw-byte fixture stems.
- A browser playground for development (`npm run playground`) shows
  highlighting, parse errors and the syntax tree, and checks the spec
  0.8 corpus against its expectations; it is not part of the packages.
- CI: `cargo publish` uses Trusted Publishing (OIDC); `npm publish`
  prefers OIDC and can fall back to a registry token.

## [0.6.1] — 2026-06-05

- Docs: rewrite all README examples to spec 0.6 syntax (bare numbers instead of removed `:i`/`:f` markers; `##` comments instead of `#`).

## [0.6.0] — 2026-06-01

Spec sync: tracks **Ktav 0.6.0** — a breaking revision of the key
grammar. Keys now process the full `§ 3.7` escape set, and the escape
table grows from 8 to 10 entries.

### Breaking changes

- **Key segments are now escape-aware.** A `key` segment is a non-empty
  run of plain key bytes and/or escape sequences. An unescaped `.`
  still splits a dotted path; an unescaped `:` still terminates the
  key (it is the pair separator). The bytes `\.` and `\:` now stand
  for a literal dot / literal colon inside a single segment, so keys
  like `a.b`, `a:b`, `example.com` and `1.0` are finally expressible
  (`a\.b`, `a\:b`, `example\.com`, `1\.0`).
- **`\` is now the escape lead in keys.** A literal backslash in a key
  must be written `\\`. Previously `\` was a plain key byte.
- **Escape table expanded from 8 to 10 entries:** `\\`, `\,`, `\}`,
  `\]`, `\{`, `\[`, `\n`, `\r`, **`\.`**, **`\:`**. The two new forms
  are recognised both inside key segments and inside inline-scalar
  values (in values they are redundant — `.` and `:` are already
  literal bytes there — but accepted for symmetry).

### Changed

- `_key_segment` regex updated to
  `([^\s\[\]\{\}\(\):#,.\r\n\\]|\\[\\,\}\]\{\[nr.:])+` — the plain
  key-byte class now excludes raw `\` (it becomes the escape lead)
  and any of the 10 escape forms is accepted as a single segment
  unit. The dotted-key rule still splits on an unescaped `.`.
- `escape_sequence` (inline scalars) extended with `\\.` and `\\:`.

### Tests

- Conformance harness re-pointed from `spec/versions/0.5/tests` to
  `spec/versions/0.6/tests`. Six new `valid/key_escaping/*.ktav`
  fixtures and the new `invalid/key_escaping/` + `invalid/bad_escape/`
  categories all parse as expected.

### Unchanged

- Comment marker stays `##` (single `#` remains a content byte).
- Value-side escape semantics for the eight original forms are
  unchanged; `\.` and `\:` in values now produce a literal `.` / `:`
  rather than a `BadEscapeSequence` (matches the spec).

## [0.5.0] — 2026-05-27

Spec sync: tracks **Ktav 0.5.0** — a breaking revision of the
format. All changes below correspond to spec delta items listed in
spec 0.5.0 § 1 "Introduction".

### Breaking changes

- **Comment marker: `#` → `##`.**  The `comment` rule now matches
  `/##[^\r\n]*\r?\n/`. A single `#` byte is ordinary content and no
  longer opens a comment; it is valid in keys and scalar values.
  All comment corpus tests updated.

- **Typed markers removed: `:i` and `:f` no longer exist.**  The
  `sep_int` and `sep_float` node kinds are removed from the grammar.
  The only pair separators are now `:` (`sep_string`) and `::` (`sep_raw`).
  `array_item` no longer accepts `:i`/`:f` marker branches.
  Any document that previously used `:i`/`:f` must migrate to a bare
  `:` pair (the spec now infers the type from the scalar's lexical
  form — see number literals below).

### Added

- **Inline compounds** (`inline_object`, `inline_array`).
  `{key: val, key2: val2}` and `[v1, v2, v3]` are now valid as a
  pair value or as an array item. Trailing commas are allowed.
  Nesting (`{a: {b: c}}`, `[[1, 2], [3]]`) is supported.
  New corpus file **`test/corpus/inline_compounds.txt`** with four
  test cases.

- **Escape sequences** (`escape_sequence`) inside inline scalars.
  The eight sequences defined in spec § 3.7 (`\\`, `\,`, `\}`, `\]`,
  `\{`, `\[`, `\n`, `\r`) are recognised as distinct AST nodes inside
  `inline_scalar` values. New corpus file
  **`test/corpus/escape_sequences.txt`**.

- **Number literals** (`integer`, `float`).  Pure-number lines are
  now captured as distinct node kinds rather than generic `scalar`,
  enabling distinct syntax highlighting without post-processing.
  Integer: decimal, hex (`0x`), octal (`0o`), binary (`0b`), all
  with optional underscore separators. Float: decimal-point form and
  exponent-only form.  New corpus file
  **`test/corpus/number_literals.txt`** with four test cases.

- **`raw_scalar` node kind** for the body of `::` pairs and `::` array
  items. Unlike `scalar`, `raw_scalar` allows any non-whitespace byte
  at the start of the value (including `(`, `{`, `[`), preserving spec
  § 5.2's guarantee that the raw marker body is never dispatched as a
  compound opener.

### Changed

- `grammar.js` rewritten for 0.5.0 syntax; `src/parser.c` and
  `src/grammar.json` regenerated with `npx tree-sitter generate`.
- `queries/highlights.scm`: removed captures for `sep_int`, `sep_float`;
  added `(integer) @number`, `(float) @number.float`,
  `(escape_sequence) @string.escape`, and inline-compound captures.
- `_scalar_text` (the backing regex for `scalar`) now excludes `{`, `[`,
  `(` at position 0. Lines that start with those bytes are always handled
  by the structural or inline-compound rules.
- `_key_segment` now also excludes `(` and `)` (they are structural in
  0.5.0 inline compound contexts).
- Spec submodule advanced to tag `v0.5.0`
  (commit `4d0a8aa — Ktav Specification 0.5.0`).
- License changed to **MIT OR Apache-2.0** (dual). `LICENSE-MIT` and
  `LICENSE-APACHE` added; `package.json` and `Cargo.toml` updated.

### Compatibility

- **Breaking AST changes** (consumers must update):
  - `sep_int`, `sep_float` node kinds no longer exist.
  - `scalar` is no longer emitted after `::` (raw marker) — `raw_scalar`
    is emitted instead.
  - Pure integer/float lines now produce `integer`/`float` nodes instead
    of `scalar`.
  - `comment` tokens now require `##` prefix; single-`#` lines parse as
    scalars or pair values.

## [0.3.0] — 2026-05-10

Spec sync: tracks **Ktav 0.1.1** (top-level Array detection,
§ 5.0.1, additive). The grammar now accepts a document whose root
is a sequence of array items — bare scalars, typed-marker items
(`:: …` / `:i …` / `:f …`), lone `{` / `[` openers, multi-line
openers (`(` / `((`), keywords, and inline empty compounds — at
the same level where it previously accepted only key-value pairs.

Pair-shaped lines at the root still parse as `object_pair` (spec
§ 5.0.1 step 2): a colon-bearing line is a pair, not a top-level
Array item. To force a colon-bearing scalar at the root to be
captured as an array item, use the raw marker form
(`:: host: localhost`).

### Added

- New top-level node kind **`top_array_item`**: structurally a
  sibling of `array_item` but emitted only at the document root
  (inside `[…]` the existing `array_item` is still used). Its
  shape is `marker?: <sep_*>`, `value: <…>`. The plain bare-scalar
  branch produces a new **`top_scalar`** node, distinguished from
  the inside-of-pair `scalar` so consumers can tell a top-level
  Array element apart from a pair value at a glance.
- New corpus file **`test/corpus/top_level_array.txt`** with nine
  cases: bare scalars, typed/raw markers, nested objects, nested
  arrays, multi-line items, comments-and-blanks interleaving, the
  pair-wins-at-root rule, top-level keywords, and top-level
  empty inline compounds.
- The conformance suite at `tests/conformance.rs` automatically
  picks up the spec submodule's new
  `valid/top_level_array/**` fixtures (six files); they now pass
  cleanly.

### Changed

- **`grammar.js`**:
  - `_line` (the top-level repetition unit) now branches on
    `top_array_item` in addition to `object_pair`.
  - `comment` is now captured as a single whole-line token
    (`#[^\r\n]*\r?\n`), with `prec(1)`. Previously it was a
    three-piece `seq('#', optional(/[^\r\n]*/), $._newline)`.
    The single-token form is required so that comments out-rank
    the new whole-line `_top_scalar_text` token at the lexer's
    longest-match step. The AST shape of `(comment)` is
    unchanged.
  - The new `_top_scalar_text` token deliberately spans the
    whole line **including the trailing newline**. This makes it
    strictly longer than `_key_segment` (which stops at any
    structural byte) on a colon-free line, so the lexer commits
    to the top-level Array-item path on `foo\n` rather than to
    the always-failing pair-without-separator path. On a
    colon-bearing line the regex cannot match at all (`:` is
    excluded), so `_key_segment` is the only viable token and
    the parser correctly enters `object_pair`.
- Spec submodule advanced to `7256816` (`spec 0.1.1: top-level
  Array support`).

### Compatibility

- Existing top-level Object documents parse with **identical AST
  shape** as in 0.2.x. There are no removed node kinds, no
  renamed fields, and no parser errors introduced for any
  previously-valid input.
- Consumers that walk `source_file` children must now also
  handle `top_array_item` (in addition to `comment`,
  `blank_line`, `object_pair`). Highlights, locals, and
  injections queries in `queries/*.scm` were not affected.

## [0.2.1] — 2026-05-01

Bug-fix release. Two valid-fixture gaps from the conformance suite
are now closed, so `KNOWN_VALID_FAILURES` in `tests/conformance.rs`
is empty.

### Fixed

- **§ 5.2 (raw / typed marker bodies are NOT dispatched).** After
  `::`, `:i`, or `:f` the value is now restricted in `grammar.js` to
  `empty_value` or `scalar`. Previously a body that began with `(` —
  e.g. `a:: (` — was mis-dispatched as a multi-line stripped opener;
  now it is captured verbatim as a one-line scalar. This also makes
  `null` / `true` / `false` after `::` parse as a `scalar`, matching
  the spec's "literal string" interpretation of raw-marker bodies.
  (`test/corpus/keywords.txt` updated; the prior shape was incorrect.)
- **`))` inside a stripped `(...)` and `)` inside a verbatim
  `((...))` are now content, not a closer.** The two compound
  closers `)` / `))` became context-sensitive external scanner tokens
  (`_stripped_close`, `_verbatim_close`) so the scanner only emits
  the one valid in the current parse state, and a non-matching
  bracket sequence falls through to `multiline_content_line`.

### Added

- Four corpus tests in `test/corpus/spec-conformance.txt`: raw-marker
  with `(`, `((`, `()`, `(())` bodies; stripped block containing
  `))`; verbatim block containing single `)`; stripped block
  containing `((`.
- Two new external tokens: `_stripped_close`, `_verbatim_close`
  (declared in `grammar.js`, implemented in `src/scanner.c`).

### Changed

- `tests/conformance.rs` — `KNOWN_VALID_FAILURES` is now empty.

## [0.2.0] — 2026-05-01

Strict spec-conformance pass. The grammar now rejects the two
syntactic forms that the previous release accepted by oversight.

### Added

- **External scanner (`src/scanner.c`)** with two custom tokens:
  - `_marker_ws` — zero-width assertion; succeeds only when the
    byte immediately after a pair separator (`:`, `::`, `:i`, `:f`)
    is space, tab, CR, LF, or EOF. Enforces § 6.10
    (**MissingSeparatorSpace**).
  - `_strict_eol` — `[ \t]*\r?\n` (or EOF); used as the line
    terminator for compound and multi-line-string closers, so that
    `} trailing\n`, `] trailing\n`, `) trailing\n`, `)) trailing\n`
    are now syntax errors (§ 5.6.1 and the closer-cleanliness rule).
- **Corpus tests** (`test/corpus/spec-conformance.txt`) covering
  the four glued-marker forms, the four empty-body forms, the four
  whitespace-and-body forms, both trailing-after-closer cases, deep
  nesting with comments and blank lines, and dotted keys around
  both multi-line-string forms.

### Changed

- `grammar.js` declares the two new externals and rewires
  `object_pair`, `array_item`, and the four compound-closer rules
  accordingly.
- `binding.gyp` and `bindings/rust/build.rs` now compile
  `src/scanner.c` alongside `src/parser.c`.

### Removed (limitations)

- The "mandatory whitespace after marker" gap (§ 6.10) — now
  enforced.
- The "trailing content after compound closer" gap — now rejected
  for `}`, `]`, `)`, `))`.

## [0.1.0] — 2026-04-26

Initial release. Implements [Ktav spec 0.1.0](https://github.com/ktav-lang/spec/blob/main/versions/0.1/spec.md).

### Added

- **Grammar (`grammar.js`)** — line-oriented LR(1) grammar for Ktav
  v0.1.0 with no external scanner. Recognises:
  - line comments (`# ...`)
  - blank lines
  - object pairs with all four separators (`:`, `::`, `:i`, `:f`)
  - dotted keys (`a.b.c: value`)
  - keywords (`null`, `true`, `false`, case-sensitive)
  - empty inline compounds (`{}`, `[]`, `()`, `(())`)
  - multi-line objects (`{` … `}`) and arrays (`[` … `]`)
  - multi-line strings, both stripped (`(` … `)`) and verbatim
    (`((` … `))`)
  - array items with marker prefixes (`:: x`, `:i 42`, `:f 0.5`)
- **Node bindings** (`bindings/node/*`) — N-API binding for use with
  `tree-sitter` from Node.js.
- **Rust bindings** (`bindings/rust/*`) — exposes `LANGUAGE: LanguageFn`
  for the `tree-sitter` crate, plus `HIGHLIGHTS_QUERY`,
  `LOCALS_QUERY`, `INJECTIONS_QUERY`, `NODE_TYPES`.
- **Highlight queries** (`queries/highlights.scm`) — captures for
  keys (`@property`), keywords (`@constant.builtin`), comments
  (`@comment`), markers (`@punctuation.special`), strings, numbers,
  brackets.
- **Locals queries** (`queries/locals.scm`) — object scopes and
  property definitions.
- **Injections queries** (`queries/injections.scm`) — placeholder
  (no injections defined for v0.1.0).
- **Corpus tests** (`test/corpus/*.txt`) — twelve files covering
  scalars, dotted keys, typed markers, raw markers, keywords,
  comments, multi-line and inline compounds, multi-line strings,
  nesting, and edge-case keys.
- **CI** (`.github/workflows/ci.yml`) — runs `tree-sitter generate`
  and `tree-sitter test` on Ubuntu / macOS / Windows.
- **Release** (`.github/workflows/release.yml`) — on tag `v*`,
  publishes to crates.io and npm and creates a GitHub Release.

### Known limitations

- The grammar does **not** enforce the spec's "mandatory whitespace
  after marker" rule (§ 6.10) — `key:value` parses as `key + sep_string`
  with `value` becoming part of the scalar. Lints / consumers that
  need strict v0.1.0 compliance should run the upstream spec
  conformance suite via the canonical implementations.
- Multi-line string content is captured as opaque `multiline_content_line`
  tokens; the parser cannot detect content lines whose trimmed form
  equals the block terminator with trailing whitespace pathologies
  (§ 5.6.1 edge cases). Real-world documents are unaffected.
- Indentation is not enforced — Ktav itself is not
  indentation-significant, so this matches the spec.
