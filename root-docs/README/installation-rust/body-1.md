>>>>> lang=en
## Installation

### Rust (`tree-sitter` crate)

```toml
[dependencies]
tree-sitter         = "0.25"
tree-sitter-ktav    = "0.9.0"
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

To use the grammar from a local checkout, depend on it by path:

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
tree-sitter-ktav    = "0.9.0"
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

Чтобы использовать грамматику из локальной копии репозитория,
подключите её по пути:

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
tree-sitter-ktav    = "0.9.0"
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

如需使用本地检出的语法包，请改用路径依赖：

```toml
[dependencies]
tree-sitter-ktav    = { path = "../tree-sitter-ktav" }
```

