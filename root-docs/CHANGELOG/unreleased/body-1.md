>>>>> lang=en
## [0.9.0] — 2026-12-16

- Update the Rust conformance suite and playground to the Ktav 0.9 corpus (`e946fa0a2c4fbc0529c4f47c6f0ee516c0216a76`).
- Generated parser sources stay verified in CI, not locally: pinned
  `tree-sitter-cli` (0.26.8) runs `tree-sitter generate` before the
  corpus tests on Ubuntu, macOS and Windows, and `git diff --exit-code`
  guards `src/grammar.json`, `src/node-types.json`, `src/parser.c` and
  `src/tree_sitter/*` against drift from `grammar.js`.

>>>>> lang=ru
## [0.9.0] — 2026-12-16

- Перевести тесты на Rust и интерактивные примеры на корпус Ktav 0.9 (`e946fa0a2c4fbc0529c4f47c6f0ee516c0216a76`).
- Сгенерированные исходники парсера по-прежнему проверяются в CI, а не
  локально: закреплённый `tree-sitter-cli` (0.26.8) выполняет
  `tree-sitter generate` перед корпусными тестами на Ubuntu, macOS и
  Windows, а `git diff --exit-code` защищает `src/grammar.json`,
  `src/node-types.json`, `src/parser.c` и `src/tree_sitter/*` от
  расхождения с `grammar.js`.

>>>>> lang=zh
## [0.9.0] — 2026-12-16

- 将 Rust 一致性测试和交互示例切换到 Ktav 0.9 语料库 (`e946fa0a2c4fbc0529c4f47c6f0ee516c0216a76`).
- 生成的解析器源码继续在 CI 中（而非本地）验证：固定的
  `tree-sitter-cli`（0.26.8）在 Ubuntu、macOS 和 Windows 上于语料测试
  之前运行 `tree-sitter generate`，并用 `git diff --exit-code` 保护
  `src/grammar.json`、`src/node-types.json`、`src/parser.c` 与
  `src/tree_sitter/*` 不与 `grammar.js` 产生漂移。

