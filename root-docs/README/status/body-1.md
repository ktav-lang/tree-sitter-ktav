>>>>> lang=en
## Status

`0.9.0` — Tree-sitter grammar targeting the syntax in [Ktav 0.8.1](https://github.com/ktav-lang/spec/blob/v0.8.1/versions/0.8/spec.md); Ktav 0.9 keeps this syntax ([0.9 draft](https://github.com/ktav-lang/spec/blob/6390786b6de71823d8cae496e5e270bd10950238/versions/0.9/spec.md)).
The grammar is verified against the corpus pinned at `spec/versions/0.8`
(Ktav **0.8.1**, 340 fixtures: 228 valid, 90 invalid, 5 unrepresentable,
4 parseable-unrepresentable, 13 strict-lossy) by the Rust conformance
suite; the Tree-sitter CI job covers only its own corpus in `test/corpus`.
The conformance runner stays pinned to 0.8: the 0.9 draft corpus is not
wired into it. It parses every pinned spec 0.8 valid fixture without error and
checks each Object/Array root against its JSON oracle. Every invalid
fixture yields a syntax error except those needing key validation
(`DuplicateKey`, `KeyPathConflict`) or pre-parse UTF-8 byte validation
(`InvalidUtf8`). Tree-sitter supplies
editor syntax trees; it does not perform the semantic validation of the
reference Rust parser.

>>>>> lang=ru
## Статус

`0.9.0` — Tree-sitter-грамматика синтаксиса [Ktav 0.8.1](https://github.com/ktav-lang/spec/blob/v0.8.1/versions/0.8/spec.md); Ktav 0.9 сохраняет этот синтаксис ([черновик 0.9](https://github.com/ktav-lang/spec/blob/6390786b6de71823d8cae496e5e270bd10950238/versions/0.9/spec.md)).
Грамматика проверяется набором конформности на Rust по корпусу,
закреплённому в `spec/versions/0.8` (Ktav **0.8.1**, 340 фикстур:
228 valid, 90 invalid, 5 unrepresentable, 4 parseable-unrepresentable,
13 strict-lossy); Tree-sitter job в CI покрывает только свой корпус в
`test/corpus`. Runner конформности остаётся закреплённым на 0.8: корпус
черновика 0.9 в него не подключён. Она разбирает все закреплённые валидные фикстуры spec 0.8 без
ошибок и сверяет корневой Object/Array с JSON-оракулом. Каждая
невалидная фикстура даёт синтаксическую ошибку, кроме случаев, где
нужна проверка ключей (`DuplicateKey`, `KeyPathConflict`) или исходных
байтов UTF-8 до разбора (`InvalidUtf8`). Tree-sitter
строит синтаксическое дерево для редакторов и не заменяет
семантическую проверку эталонного Rust-парсера.

>>>>> lang=zh
## 状态

`0.9.0` — 面向 [Ktav 0.8.1](https://github.com/ktav-lang/spec/blob/v0.8.1/versions/0.8/spec.md) 语法的 Tree-sitter 语法包；Ktav 0.9 保留该语法（[0.9 草案](https://github.com/ktav-lang/spec/blob/6390786b6de71823d8cae496e5e270bd10950238/versions/0.9/spec.md)）。
语法包由 Rust 一致性套件在固定于 `spec/versions/0.8` 的语料上验证
（Ktav **0.8.1**，340 个样例：228 valid、90 invalid、5 unrepresentable、
4 parseable-unrepresentable、13 strict-lossy）；CI 的 Tree-sitter 作业只
覆盖 `test/corpus` 中自己的语料。一致性 runner 保持固定在 0.8：0.9 草案
语料未接入其中。语法可无错误地解析所有固定的 spec 0.8 有效样例，并将每个根
Object/Array 与 JSON 预期结果核对。除需验证键的错误（`DuplicateKey`、
`KeyPathConflict`）或解析前检查原始 UTF-8 字节的错误（`InvalidUtf8`）外，
每个无效样例都会产生语法错误。
Tree-sitter 为编辑器构建语法树，不代替参考 Rust 解析器的语义校验。

