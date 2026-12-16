>>>>> lang=en
## Status

Tree-sitter 0.9.0 follows the [Ktav 0.8.1 syntax](https://github.com/ktav-lang/spec/blob/v0.8.1/versions/0.8/spec.md) retained by [Ktav 0.9](https://github.com/ktav-lang/spec/blob/e946fa0a2c4fbc0529c4f47c6f0ee516c0216a76/versions/0.9/README.md). The Rust conformance suite checks `spec/versions/0.9/tests` (427 fixtures: 240 valid, 165 invalid, 5 unrepresentable, 4 parseable-unrepresentable and 13 strict-lossy). It checks syntax and root kinds, not diagnostic spans or semantic equivalence. `DuplicateKey`, `KeyPathConflict` and `InvalidUtf8` require key or byte validation outside the grammar. The Tree-sitter CLI runs `test/corpus` separately.

>>>>> lang=ru
## Статус

Tree-sitter 0.9.0 следует [синтаксису Ktav 0.8.1](https://github.com/ktav-lang/spec/blob/v0.8.1/versions/0.8/spec.md), сохранённому в [Ktav 0.9](https://github.com/ktav-lang/spec/blob/e946fa0a2c4fbc0529c4f47c6f0ee516c0216a76/versions/0.9/README.md). Тесты на Rust проверяют `spec/versions/0.9/tests` (427 примеров: 240 valid, 165 invalid, 5 unrepresentable, 4 parseable-unrepresentable и 13 strict-lossy). Они проверяют синтаксис и тип корня, но не диапазоны диагностик или семантическую эквивалентность. Для `DuplicateKey`, `KeyPathConflict` и `InvalidUtf8` нужна проверка ключей или байтов вне грамматики. Tree-sitter CLI отдельно проверяет `test/corpus`.

>>>>> lang=zh
## 状态

Tree-sitter 0.9.0 遵循 [Ktav 0.9](https://github.com/ktav-lang/spec/blob/e946fa0a2c4fbc0529c4f47c6f0ee516c0216a76/versions/0.9/README.md) 沿用的 [Ktav 0.8.1 语法](https://github.com/ktav-lang/spec/blob/v0.8.1/versions/0.8/spec.md)。Rust 一致性测试检查 `spec/versions/0.9/tests`（427 个样例：240 valid、165 invalid、5 unrepresentable、4 parseable-unrepresentable、13 strict-lossy），验证语法和根节点类型，不验证诊断范围或语义等价性。`DuplicateKey`、`KeyPathConflict` 和 `InvalidUtf8` 需要在语法之外验证键或字节。Tree-sitter CLI 单独测试 `test/corpus`。

