# 变更日志 — `tree-sitter-ktav`

`tree-sitter-ktav` 语法的所有显著变更均记录于此。格式遵循
[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，本
包遵循[语义化版本](https://semver.org/lang/zh-CN/)：在 1.0 之前，次
版本号增加意味着对解析器输出的 AST 的破坏性变更。

格式规范本身的变更历史见
[`ktav-lang/spec`](https://github.com/ktav-lang/spec) 仓库。

**Languages:** [English](CHANGELOG.md) · [Русский](CHANGELOG.ru.md) · **简体中文**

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

## [0.8.1] — 2026-10-26

- crate、npm 和 Tree-sitter 元数据版本同步至 0.8.1，spec 子模块固定
  在 `v0.8.1`。语料检查覆盖五类全部 340 个样例（228/90/5/4/13），
  不扩大语法错误豁免范围。
- 新增 Node 绑定回归测试，确保只有小写进制前缀为数值，覆盖整行、
  根数组和内联值，以及 LF、CRLF、CR 和无末尾换行。
  `0x1A` 是数值；`0X1A`、`0O17`、`0B101` 是字符串。
- 回归测试固定 EOF 未闭合显式根的语法错误，并包含闭合根的对照。
  语法规则保持不变；生成的解析器版本元数据与 0.8.1 同步。
  语义及原始 UTF-8 验证仍不属于 Tree-sitter 的职责。
- 安装和状态文档同步更新英语、俄语和中文。

## [0.8.0] — 2026-09-28

语法跟随 Ktav 规范 **0.8.0**（spec 子模块固定在 `v0.8.0`），并覆盖
0.6 以来的全部语法变更：0.7.0 的带引号键、转义表、空白字符集和根类型
规则，以及 0.8.0 的 § 5.2 前导零类型推断规则。crate/包版本随之升至
**0.8.0**，与核心库及规范保持一致（本包从未发布过 0.7.x 标签）。

### 新增

- 带引号的键段（§ 5.3.3）：键段可写作 `"…"`、`'…'` 或 `` `…` ``
  而非裸段，按点分路径逐段适用；此类键段在 `queries/highlights.scm`
  中与裸键区分。空的带引号键段（`""`、`''`、` `` `）属于解析错误
  （`EmptyKey`，§ 6.5）；`" "` 是合法的单空格键。
- 转义表已完整，共 14 种形式（§ 3.7），包括支持代理对的 `\uXXXX`
  （§ 3.7.1）；单独的代理项，或其后未跟低代理项的高代理项，属于
  解析错误（`BadEscapeSequence`）。
- `{...}` 和 `[...]` 中的内联值与整行值一样进行类型区分：生成
  `integer`、`float` 和 `keyword` 节点，而非 `inline_scalar`，与
  字面量长度无关（§ 5.2、§ 5.8）。含转义的值一律为字符串（§ 3.7），
  `::` 之后的值保持 raw（§ 5.8.5）。
- 跳过恰好一个前导的字节顺序标记（BOM）（§ 3.1）。

### 修复

- 完整的 25 个码位空白字符集（§ 3.3）在各处都会被识别：缩进、词元
  边缘裁剪、复合值的开符与闭符、注释和空行——而不只是 ASCII 空白。
- DEL（`0x7F`）不再被接受为裸键字符（§ 4）。
- 带空格键的位置规则按段应用，而非按词
  （§ 5.3.3）。
- 单独的 CR 现在被接受为合法的行终止符（§ 3.2）。
- 原始 `#` 现在允许作为普通键字符（§ 3.4、§ 4）。
- 首个内容行决定根类型（§ 5.0.1）：Array 中形似键值对的行仍是
  字符串，已闭合的内联根之后不能再有内容。紧贴的 `:` 或未闭合的
  起始引号可使根类型成为 Array。
- `::` 之后的内联 raw 标量现在有专用的语法规则
  （§ 4、§ 5.8.5），而不再落入通用标量路径。
- 多行字符串内容中的嵌入 NUL 字节现在视为内容而非 EOF；外部扫描器
  会继续读取完整内容行。
- 文件末尾的值不再要求末尾换行，也不会产生缺失换行节点；
  整数和浮点数在 EOF 处仍保留各自的数值节点类型。
- EOF 数值词元必须覆盖整个值，因此 `1.2.3` 仍是字符串，
  不会在 `1.2` 前缀后被拆开。
- `01234`、`01.5` 等带冗余前导零的十进制形式归为标量节点，
  不再归为 integer/float；`0`、`0.5` 和带进制前缀的整数仍保留
  数值节点（§ 5.2）。
- `truex` 等关键字前缀仍是字符串；完整关键字即使带末尾空白或位于
  EOF，也保留关键字节点类型。
- 高亮查询现可捕获顶层及内联 raw 标量；locals 查询为内联对象
  定义作用域和键。
- 内联对象和数组的高亮现在仅捕获匿名的花括号与方括号 token，
  其内容仍由各自的捕获规则着色。

### 变更

- 一致性套件现在遍历规范 **0.8.0** 语料（此前为 0.6），不再豁免
  有效样例，并根据 JSON 预期结果检查根类型。
- 每个 `invalid/` 样例都必须产生语法错误，除非它需要验证键
  （`DuplicateKey`、`KeyPathConflict`）或在解析前检查原始 UTF-8
  字节（`InvalidUtf8`）。
- 语料保护检查 manifest、版本和 oracle 的结构，并安全校验
  raw-byte fixture 的文件名。
- 新增用于开发的浏览器演练场（`npm run playground`），显示高亮、解析错误
  和语法树，并按预期结果核对 spec 0.8 语料库；它不包含在发布包中。
- CI：`cargo publish` 使用 Trusted Publishing（OIDC）；
  `npm publish` 优先使用 OIDC，也可回退到 registry 令牌。

## [0.6.1] — 2026-06-05

- 文档：将所有 README 示例改写为 spec 0.6 语法（裸数字替代已移除的 `:i`/`:f` 标记；`##` 注释替代 `#`）。

## [0.6.0] — 2026-06-01

规范同步：跟进 **Ktav 0.6.0** —— 对键语法的破坏性修订。键现在
处理完整的 `§ 3.7` 转义集，转义表也从 8 项扩展到 10 项。

### 破坏性变更

- **键段现在感知转义。** `key` 段是普通键字节和/或转义序列
  的非空序列。未转义的 `.` 仍然分割点路径；未转义的 `:`
  仍然终止键（它是键值对分隔符）。`\.` 和 `\:` 现在表示
  单个段内的字面点号 / 冒号，因此像 `a.b`、`a:b`、
  `example.com`、`1.0` 这样的键终于可以表达
  （`a\.b`、`a\:b`、`example\.com`、`1\.0`）。
- **`\` 现在是键中的转义引导字符。** 键中的字面反斜杠现在
  必须写作 `\\`。以前 `\` 是普通的键字节。
- **转义表从 8 项扩展到 10 项：** `\\`、`\,`、`\}`、`\]`、
  `\{`、`\[`、`\n`、`\r`、**`\.`**、**`\:`**。这两个新形式
  在键段内和内联标量值内都会被识别（在值中它们是冗余的 ——
  `.` 和 `:` 已经是字面字节 —— 但为对称起见仍接受）。

### 变更

- `_key_segment` 正则更新为
  `([^\s\[\]\{\}\(\):#,.\r\n\\]|\\[\\,\}\]\{\[nr.:])+` ——
  "普通键字节"字符类现在排除原始的 `\`（它成为转义引导），
  而 10 种转义形式中的任何一种都被接受为段的一个单位。
  点路径规则仍按未转义的 `.` 分割。
- `escape_sequence`（内联标量）扩展了 `\\.` 与 `\\:`。

### 测试

- 一致性测试 harness 从 `spec/versions/0.5/tests` 重新指向
  `spec/versions/0.6/tests`。六个新的
  `valid/key_escaping/*.ktav` 样例以及新的
  `invalid/key_escaping/` 与 `invalid/bad_escape/` 分类
  均按预期解析。

### 未变更

- 注释标记仍为 `##`（单独的 `#` 仍是内容字节）。
- 值侧 8 种原有转义的语义不变；值中的 `\.` 与 `\:` 现在
  产生字面 `.` / `:`，而不是 `BadEscapeSequence`（遵循规范）。

## [0.5.0] — 2026-05-27

规范同步：跟进 **Ktav 0.5.0** —— 对格式的破坏性修订。以下所有变更
均对应规范 0.5.0 § 1"Introduction"中列出的规范增量条目。

### 破坏性变更

- **注释标记：`#` → `##`。**  `comment` 规则现在匹配
  `/##[^\r\n]*\r?\n/`。单个 `#` 字节是普通内容，不再开启注释；
  它在键与标量值中均合法。所有注释语料测试已更新。

- **类型化标记已移除：`:i` 与 `:f` 不再存在。**  节点类型 `sep_int`
  与 `sep_float` 已从语法中删除。现在仅有的键值对分隔符是 `:`
  （`sep_string`）与 `::`（`sep_raw`）。`array_item` 不再接受
  `:i`/`:f` 标记分支。任何此前使用 `:i`/`:f` 的文档都必须迁移到
  裸 `:` 键值对（规范现在从标量的词法形式推断类型 —— 见下文
  数字字面量）。

### 新增

- **内联复合体**（`inline_object`、`inline_array`）。
  `{key: val, key2: val2}` 与 `[v1, v2, v3]` 现在可作为键值对的值
  或数组项。允许尾随逗号。支持嵌套（`{a: {b: c}}`、
  `[[1, 2], [3]]`）。新增语料文件
  **`test/corpus/inline_compounds.txt`**，含四个用例。

- **内联标量中的转义序列**（`escape_sequence`）。规范 § 3.7 定义
  的八种序列（`\\`、`\,`、`\}`、`\]`、`\{`、`\[`、
  `\n`、`\r`）现在在 `inline_scalar` 值内部被识别为独立的 AST
  节点。新增语料文件 **`test/corpus/escape_sequences.txt`**。

- **数字字面量**（`integer`、`float`）。  纯数字行现在被捕获为
  独立的节点类型，而非通用的 `scalar`，从而无需后处理即可实现
  不同的语法高亮。整数：十进制、十六进制（`0x`）、八进制
  （`0o`）、二进制（`0b`），均可带下划线分隔符。浮点数：小数
  点形式与纯指数形式。  新增语料文件
  **`test/corpus/number_literals.txt`**，含四个用例。

- **`raw_scalar` 节点类型**  用于 `::` 键值对的值体与 `::` 数组
  项。与 `scalar` 不同，`raw_scalar` 允许值以任意非空白字节开头
  （包括 `(`、`{`、`[`），从而保持规范 § 5.2 的保证：raw 标记
  体绝不会被派发为复合体开启符。

### 变更

- `grammar.js` 为 0.5.0 语法重写；`src/parser.c` 与
  `src/grammar.json` 通过 `npx tree-sitter generate` 重新生成。
- `queries/highlights.scm`：移除了 `sep_int`、`sep_float` 的捕获；
  新增 `(integer) @number`、`(float) @number.float`、
  `(escape_sequence) @string.escape` 及内联复合体捕获。
- `_scalar_text`（`scalar` 背后的正则）现在在第 0 位排除 `{`、`[`、
  `(`。以这些字节开头的行一律由结构规则或内联复合体规则处理。
- `_key_segment` 现在同样排除 `(` 与 `)`（它们在 0.5.0 内联复合体
  语境中属于结构字符）。
- spec 子模块前进到标签 `v0.5.0`
  （提交 `4d0a8aa — Ktav Specification 0.5.0`）。
- 许可证更改为 **MIT OR Apache-2.0**（双重）。新增 `LICENSE-MIT`
  与 `LICENSE-APACHE`；`package.json` 与 `Cargo.toml` 已更新。

### 兼容性

- **破坏性 AST 变更**（使用方必须更新）：
  - `sep_int`、`sep_float` 节点类型不再存在。
  - `::`（raw 标记）之后不再发射 `scalar` —— 改为发射 `raw_scalar`。
  - 纯整数/浮点行现在产生 `integer`/`float` 节点，而非 `scalar`。
  - `comment` 词元现在要求 `##` 前缀；单 `#` 行解析为标量或键值
    对的值。

## [0.3.0] — 2026-05-10

规范同步：跟进 **Ktav 0.1.1**（顶层 Array 检测，§ 5.0.1，纯增量
变更）。语法现在接受根为数组项序列的文档 —— 裸标量、类型化标记项
（`:: …` / `:i …` / `:f …`）、独立的 `{` / `[` 开启、多行开启
（`(` / `((`）、关键字以及内联空复合体 —— 与之前只接受键-值对的
位置一致。

根处形如「键-值对」的行仍按 `object_pair` 解析（规范 § 5.0.1
第 2 步）：包含冒号的行是键值对，而非顶层 Array 项。如需把根处
含冒号的标量强制识别为数组项，请使用 raw 标记
（`:: host: localhost`）。

### 新增

- 新顶层节点 **`top_array_item`**：结构上是 `array_item` 的
  兄弟，但仅在文档根部发射（`[…]` 内部仍使用既有的
  `array_item`）。形态：`marker?: <sep_*>`、`value: <…>`。
  其裸标量分支产生新节点 **`top_scalar`**，与对内 `scalar`
  区分开，便于使用方一眼识别顶层数组元素与键-值对的值。
- 新增语料文件 **`test/corpus/top_level_array.txt`**，覆盖
  九个用例：裸标量、类型化/raw 标记、嵌套对象、嵌套数组、
  多行项、注释与空行夹杂、根处「键-值对优先」规则、顶层关键字
  与顶层空内联复合体。
- `tests/conformance.rs` 一致性套件自动接入 spec 子模块新增
  的 `valid/top_level_array/**` 样例（六个文件）；全部通过。

### 变更

- **`grammar.js`**：
  - 顶层重复单元 `_line` 现在除了 `object_pair` 还会分支到
    `top_array_item`。
  - `comment` 现以单 token 整行捕获（`#[^\r\n]*\r?\n`），
    带 `prec(1)`。此前为
    `seq('#', optional(/[^\r\n]*/), $._newline)` 的三段拼接。
    单 token 形式是为了在词法器最长匹配阶段令注释胜过新
    引入的整行 `_top_scalar_text` token。`(comment)` 的 AST
    形态不变。
  - 新 token `_top_scalar_text` 故意覆盖**整行包括末尾换
    行**。这令其在不含冒号的行上严格长于 `_key_segment`
    （后者在任意结构字节处停止），从而词法器在 `foo\n` 上
    选择顶层 Array 项分支，而非永远失败的「无分隔符的键-值对」
    分支。在含冒号的行上，正则完全无法匹配（排除 `:`），故
    `_key_segment` 是唯一可行 token，解析器正确进入
    `object_pair`。
- spec 子模块前进到 `7256816`（`spec 0.1.1: top-level Array
  support`）。

### 兼容性

- 现存的顶层 Object 文档与 0.2.x 在 AST 形态上**完全一致**。
  没有删除节点、没有重命名字段、也不会对此前合法的输入引入
  解析错误。
- 遍历 `source_file` 子节点的使用方现在还需要处理
  `top_array_item`（除 `comment`、`blank_line`、
  `object_pair` 之外）。`queries/*.scm` 中的 highlights、
  locals、injections 查询未受影响。

## [0.2.1] — 2026-05-01

缺陷修复版本。conformance 测试套件中此前两个失败的 valid 用例现已
通过，`tests/conformance.rs` 中的 `KNOWN_VALID_FAILURES` 列表已清空。

### 修复

- **§ 5.2（raw / 类型化标记之后的值体不再走多行派发）。** 在 `::`、
  `:i`、`:f` 之后，`grammar.js` 现在仅允许 `empty_value` 或 `scalar`。
  此前以 `(` 开头的值体（例如 `a:: (`）会被错误地识别为多行 stripped
  开始符；现在会被原样捕获为单行标量。同样，`null` / `true` / `false`
  在 `::` 之后将解析为 `scalar`，与规范对 raw 标记体的「字面字符串」
  解释一致。（`test/corpus/keywords.txt` 已同步更新，先前的形状不正确。）
- **stripped `(...)` 内部的 `))` 与 verbatim `((...))` 内部的单个 `)`
  现在被视为内容而非闭合符。** 两个闭合符（`)` / `))`）已变为上下文
  相关的外部扫描器 token（`_stripped_close`、`_verbatim_close`）；
  扫描器仅在当前解析状态下有效时发出对应 token，不匹配的括号序列
  会回落到 `multiline_content_line`。

### 新增

- `test/corpus/spec-conformance.txt` 中新增四个 corpus 用例：raw
  标记后带 `(`、`((`、`()`、`(())`；stripped 块内含 `))`；verbatim
  块内含单个 `)`；stripped 块内含 `((`。
- 两个新的外部 token：`_stripped_close`、`_verbatim_close`（在
  `grammar.js` 中声明，在 `src/scanner.c` 中实现）。

### 变更

- `tests/conformance.rs` —— `KNOWN_VALID_FAILURES` 现已为空。

## [0.2.0] — 2026-05-01

严格规范一致性升级。语法现在拒绝上一版本因疏漏而接受的两种语法
形式。

### 新增

- **外部扫描器（`src/scanner.c`）**，提供两个自定义 token：
  - `_marker_ws` — 零宽断言；仅当对分隔符（`:`、`::`、`:i`、
    `:f`）之后的下一个字节为空格、制表符、CR、LF 或 EOF 时成功。
    实现 § 6.10（**MissingSeparatorSpace**）。
  - `_strict_eol` — `[ \t]*\r?\n`（或 EOF）；用作复合值与多行
    字符串闭合括号所在行的行终止符，因此
    `} trailing\n`、`] trailing\n`、`) trailing\n`、
    `)) trailing\n` 现在均为语法错误（§ 5.6.1 与闭合行整洁
    规则）。
- **语料库测试**（`test/corpus/spec-conformance.txt`），覆盖
  四种「贴紧」标记形式、四种空主体形式、四种「空白 + 主体」
  形式、闭合括号后跟随尾随内容的两种情况、含注释与空行的
  多层嵌套，以及围绕两种多行字符串形式的点分键。

### 变更

- `grammar.js` 声明两个新的外部 token，并相应重连
  `object_pair`、`array_item` 与四条复合闭合规则。
- `binding.gyp` 与 `bindings/rust/build.rs` 现在与
  `src/parser.c` 一同编译 `src/scanner.c`。

### 删除（局限性）

- 「分隔符后必须有空白」（§ 6.10）——现已强制。
- 「复合闭合括号后存在尾随内容」——现已对 `}`、`]`、`)`、
  `))` 全部拒绝。

## [0.1.0] — 2026-04-26

首次发布。实现 [Ktav 0.1.0 规范](https://github.com/ktav-lang/spec/blob/main/versions/0.1/spec.md)。

### 新增

- **语法（`grammar.js`）** — 行式 LR(1) 语法，无需外部扫描器。识别：
  - 行注释（`# ...`）；
  - 空行；
  - 键值对（四种分隔符：`:`、`::`、`:i`、`:f`）；
  - 点式键（`a.b.c: 值`）；
  - 关键字（`null`、`true`、`false`，区分大小写）；
  - 空内联复合值（`{}`、`[]`、`()`、`(())`）；
  - 多行对象（`{` … `}`）和数组（`[` … `]`）；
  - 多行字符串：去缩进式（`(` … `)`）与原文式（`((` … `))`）；
  - 数组元素的标记前缀（`:: x`、`:i 42`、`:f 0.5`）。
- **Node 绑定**（`bindings/node/*`）— 供 Node.js `tree-sitter` 使用
  的 N-API 绑定。
- **Rust 绑定**（`bindings/rust/*`）— 为 `tree-sitter` crate 提供
  `LANGUAGE: LanguageFn`，并暴露 `HIGHLIGHTS_QUERY`、`LOCALS_QUERY`、
  `INJECTIONS_QUERY`、`NODE_TYPES`。
- **高亮查询**（`queries/highlights.scm`）— 键（`@property`）、关键
  字（`@constant.builtin`）、注释（`@comment`）、标记
  （`@punctuation.special`）、字符串、数字、括号的捕获。
- **作用域查询**（`queries/locals.scm`）— 对象作用域与属性定义。
- **注入查询**（`queries/injections.scm`）— 占位（v0.1.0 暂未定义注
  入）。
- **语料库测试**（`test/corpus/*.txt`）— 12 个文件，覆盖标量、点式
  键、类型标记、raw 标记、关键字、注释、多行与内联复合值、多行字符
  串、嵌套及边界键名。
- **CI**（`.github/workflows/ci.yml`）— 在 Ubuntu / macOS / Windows
  上运行 `tree-sitter generate` 和 `tree-sitter test`。
- **Release**（`.github/workflows/release.yml`）— 当推送 `v*` 标签
  时发布到 crates.io 与 npm，并创建 GitHub Release。

### 已知限制

- 语法**不**强制规范中"标记后必须有空格"规则（§ 6.10）：
  `key:value` 会被解析为 `key + sep_string`，`value` 进入 scalar。
  需要严格 v0.1.0 一致性的消费者请使用规范实现与一致性测试套件。
- 多行字符串内容以不透明的 `multiline_content_line` 词元捕获；解析
  器无法识别带尾随空白的封闭符边界条件（§ 5.6.1）。在真实文档中没
  有影响。
- 不强制缩进——这与规范一致（Ktav 并非缩进敏感的格式）。
