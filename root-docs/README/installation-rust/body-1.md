>>>>> lang=en
## Installation

### Rust (`tree-sitter` crate)

```toml
[dependencies]
tree-sitter         = "0.25"
tree-sitter-ktav    = "0.8.1"
```

```rust
fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut parser = tree_sitter::Parser::new();
    parser.set_language(&tree_sitter_ktav::LANGUAGE.into())?;

    let source = "name: Russia\nport: 8080\n";
    let tree = parser.parse(source, None).unwrap();
    println!("{}", tree.root_node().to_sexp());
    Ok(())
}
```

The example above installs the **published** crate (`0.8.1`). Version
0.9.0 is not published yet; to try this repository's 0.9.0 grammar
from a local checkout before it is published, depend on it by path
instead:

```toml
[dependencies]
tree-sitter-ktav    = { path = "../tree-sitter-ktav" }
```

>>>>> lang=ru
## Установка

### Rust (крейт `tree-sitter`)

```toml
[dependencies]
tree-sitter         = "0.25"
tree-sitter-ktav    = "0.8.1"
```

```rust
fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut parser = tree_sitter::Parser::new();
    parser.set_language(&tree_sitter_ktav::LANGUAGE.into())?;

    let source = "name: Russia\nport: 8080\n";
    let tree = parser.parse(source, None).unwrap();
    println!("{}", tree.root_node().to_sexp());
    Ok(())
}
```

Пример выше устанавливает **опубликованный** крейт (`0.8.1`). Версия
0.9.0 ещё не опубликована; чтобы попробовать грамматику 0.9.0 из этого
репозитория до публикации, подключите её по локальному пути:

```toml
[dependencies]
tree-sitter-ktav    = { path = "../tree-sitter-ktav" }
```

>>>>> lang=zh
## 安装

### Rust（`tree-sitter` crate）

```toml
[dependencies]
tree-sitter         = "0.25"
tree-sitter-ktav    = "0.8.1"
```

```rust
fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut parser = tree_sitter::Parser::new();
    parser.set_language(&tree_sitter_ktav::LANGUAGE.into())?;

    let source = "name: Russia\nport: 8080\n";
    let tree = parser.parse(source, None).unwrap();
    println!("{}", tree.root_node().to_sexp());
    Ok(())
}
```

上面的示例安装的是**已发布**的 crate（`0.8.1`）。0.9.0 尚未发布；要在
发布前试用本仓库的 0.9.0 语法包，请改用本地路径依赖：

```toml
[dependencies]
tree-sitter-ktav    = { path = "../tree-sitter-ktav" }
```

