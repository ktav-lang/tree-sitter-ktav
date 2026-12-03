>>>>> lang=en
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

>>>>> lang=ru
## Не выпущено

- Подготовка **0.9.0** (только согласование метаданных, релиз ещё не
  выпущен): версии crate, npm и метаданных Tree-sitter поднимаются до
  0.9.0, а указатель подмодуля spec перемещается на `main` спецификации
  (`6390786b6de71823d8cae496e5e270bd10950238`). Ktav 0.9 сохраняет
  синтаксис 0.8.1: правила разбора не меняются, эмитируемое AST и все
  ожидания корпуса остаются прежними. Runner конформности остаётся
  закреплённым на `spec/versions/0.8` (Ktav **0.8.1**, 340 фикстур пяти
  категорий: 228 valid, 90 invalid, 5 unrepresentable,
  4 parseable-unrepresentable, 13 strict-lossy) и обходится Rust-набором
  конформности под `cargo test`; Tree-sitter job в CI покрывает только
  свой корпус в `test/corpus`. Tree-sitter проверяет лишь успешность
  разбора и корневой тип — он не является нормативным семантическим
  парсером. Корпус черновика 0.9 (412 фикстур) в runner грамматики не
  подключён.
- Сгенерированные исходники парсера по-прежнему проверяются в CI, а не
  локально: закреплённый `tree-sitter-cli` (0.26.8) выполняет
  `tree-sitter generate` перед корпусными тестами на Ubuntu, macOS и
  Windows, а `git diff --exit-code` защищает `src/grammar.json`,
  `src/node-types.json`, `src/parser.c` и `src/tree_sitter/*` от
  расхождения с `grammar.js`.

>>>>> lang=zh
## 未发布

- 准备 **0.9.0**（仅同步元数据，尚未发布）：crate、npm 与 Tree-sitter
  元数据版本升至 0.9.0，spec 子模块指针移动到规范的 `main`
  （`6390786b6de71823d8cae496e5e270bd10950238`）。Ktav 0.9 保留 0.8.1
  语法：解析规则不变，生成的 AST 与全部语料预期均保持不变。一致性
  runner 保持固定在 `spec/versions/0.8`（Ktav **0.8.1**，五类共 340 个
  样例：228 valid、90 invalid、5 unrepresentable、
  4 parseable-unrepresentable、13 strict-lossy），由 `cargo test` 下的
  Rust 一致性套件遍历；CI 的 Tree-sitter 作业只覆盖 `test/corpus` 中
  自己的语料。Tree-sitter 只检查解析成功与根类型——它不是规范性
  语义解析器。0.9 草案语料（412 个样例）未接入语法 runner。
- 生成的解析器源码继续在 CI 中（而非本地）验证：固定的
  `tree-sitter-cli`（0.26.8）在 Ubuntu、macOS 和 Windows 上于语料测试
  之前运行 `tree-sitter generate`，并用 `git diff --exit-code` 保护
  `src/grammar.json`、`src/node-types.json`、`src/parser.c` 与
  `src/tree_sitter/*` 不与 `grammar.js` 产生漂移。

