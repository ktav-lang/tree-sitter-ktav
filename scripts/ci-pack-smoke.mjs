// CI-only smoke check for the packaged artifacts (#284).
//
// Verifies that what actually ships — the npm .tgz produced by
// `npm pack` and the Cargo .crate produced by `cargo package` — is
// self-sufficient: every file a consumer needs is inside the archive,
// and the archive builds and parses without the source checkout.
//
// Usage:
//   node scripts/ci-pack-smoke.mjs npm <repo-root> <tgz-file> <work-dir>
//   node scripts/ci-pack-smoke.mjs crate <repo-root> <crate-dir> <work-dir>
//
// `crate-dir` is the .crate archive already extracted by the workflow;
// this script checks its contents and writes a path-only consumer
// crate into `work-dir/consumer` (the workflow then runs `cargo test`
// there). Nothing here is used outside CI.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const [, , mode, ...args] = process.argv;

function fail(message) {
  console.error(`pack-smoke: ${message}`);
  process.exit(1);
}

function expectFile(root, rel) {
  const p = path.join(root, ...rel.split("/"));
  if (!fs.existsSync(p)) fail(`packaged artifact is missing required file: ${rel}`);
  if (!fs.statSync(p).isFile()) fail(`packaged artifact entry is not a file: ${rel}`);
}

// Generated parser sources + the external scanner (bindings compile it
// in; see bindings/rust/build.rs and binding.gyp) + tree_sitter headers.
const SHARED_PARSER_FILES = [
  "src/grammar.json",
  "src/node-types.json",
  "src/parser.c",
  "src/scanner.c",
  "src/tree_sitter/parser.h",
  "src/tree_sitter/alloc.h",
  "src/tree_sitter/array.h",
  "grammar.js",
  "queries/highlights.scm",
  "queries/locals.scm",
  "queries/injections.scm",
];

function checkCommon(root, manifest) {
  if (!fs.existsSync(path.join(root, manifest))) {
    fail(`packaged artifact does not contain ${manifest}`);
  }
  for (const rel of SHARED_PARSER_FILES) expectFile(root, rel);
}

function run(cmd, cmdArgs, cwd, label, extraEnv) {
  const res = spawnSync(cmd, cmdArgs, {
    cwd,
    encoding: "utf8",
    shell: false,
    env: extraEnv ? { ...process.env, ...extraEnv } : undefined,
  });
  if (res.status !== 0) {
    console.error(res.stdout);
    console.error(res.stderr);
    fail(`${label} failed with exit code ${res.status}`);
  }
}

if (mode === "npm") {
  const [repoRoot, tgzFile, workDir] = args;
  if (!repoRoot || !tgzFile || !workDir) fail("npm mode: expected <repo-root> <tgz-file> <work-dir>");

  const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"));

  // 1. Unpack the .tgz into a throwaway directory (npm archives wrap
  //    everything in package/).
  const unpacked = path.join(workDir, "unpacked");
  fs.mkdirSync(unpacked, { recursive: true });
  run("tar", ["-xzf", path.resolve(tgzFile), "-C", unpacked], workDir, "tar (unpack npm tgz)");
  const pkgRoot = path.join(unpacked, "package");

  // 2. Mandatory shipped files: metadata, sources, scanner, native
  //    binding, queries. README/LICENSE/package.json are always added
  //    by npm; everything else must come from the "files" allowlist.
  checkCommon(pkgRoot, "package.json");
  for (const rel of [
    // README / LICENSE are always added by npm; fail loudly if absent.
    "README.md",
    "LICENSE",
    "binding.gyp",
    "bindings/node/index.js",
    "bindings/node/index.d.ts",
    "bindings/node/binding.cc",
    "scripts/rebuild-node.mjs",
  ]) {
    expectFile(pkgRoot, rel);
  }

  const shippedPkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"));
  if (shippedPkg.name !== pkg.name || shippedPkg.version !== pkg.version) {
    fail(`tgz identity mismatch: ${shippedPkg.name}@${shippedPkg.version}`);
  }

  // 3. Consumer project in a temp dir; installs the packed .tgz plus
  //    the peer `tree-sitter` runtime. This mirrors an ordinary external
  //    npm consumer: NO extra build tooling here, and the first check
  //    must pass with plain `npm install` alone. `node-gyp` (needed
  //    only for the explicit rebuild) is installed later from a
  //    separate tooling directory, so the consumer keeps no node-gyp
  //    dependency.
  const consumer = path.join(workDir, "consumer");
  fs.mkdirSync(consumer, { recursive: true });
  fs.writeFileSync(
    path.join(consumer, "package.json"),
    JSON.stringify(
      {
        name: "ktav-pack-consumer",
        private: true,
        version: "1.0.0",
        dependencies: {
          [pkg.name]: path.resolve(tgzFile),
          "tree-sitter": JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"))
            .devDependencies["tree-sitter"],
        },
      },
      null,
      2,
    ) + "\n",
  );
  run("npm", ["install", "--no-package-lock", "--ignore-scripts=false"], consumer, "npm install (consumer)");

  // 3a. Check the ordinary install BEFORE any rebuild: require/parse
  //     against what `npm install` produced alone, so a broken plain
  //     install cannot be masked by the forced rebuild below.
  const installCheck = `
    const assert = require("node:assert/strict");
    const fs = require("node:fs");
    const path = require("node:path");
    const name = ${JSON.stringify(pkg.name)};
    const consumerDir = ${JSON.stringify(path.resolve(consumer))};
    const resolved = require.resolve(name);
    const real = fs.realpathSync(resolved);
    const nmRoot = fs.realpathSync(path.join(consumerDir, "node_modules"));
    assert.ok(real.startsWith(nmRoot + path.sep), "resolved outside consumer node_modules: " + real);
    const grammar = require(name);
    assert.equal(grammar.name, "ktav");
    assert.ok(grammar.language);
    assert.ok(Array.isArray(grammar.nodeTypeInfo) && grammar.nodeTypeInfo.length > 0);
    const Parser = require("tree-sitter");
    const parser = new Parser();
    parser.setLanguage(grammar);
    const tree = parser.parse("name: Russia\\nport: 8080\\n");
    assert.equal(tree.rootNode.hasError, false);
    console.log("npm plain-install smoke OK: " + real);
  `;
  run(process.execPath, ["-e", installCheck], consumer, "plain-install require/parse check");

  // 3b. Isolated node-gyp tooling: a separate directory with its own
  //     minimal package.json, so the consumer never carries a node-gyp
  //     dependency and the plain-install check above stays honest.
  const toolingDir = path.join(workDir, "rebuild-tools");
  fs.mkdirSync(toolingDir, { recursive: true });
  fs.writeFileSync(
    path.join(toolingDir, "package.json"),
    JSON.stringify(
      {
        name: "ktav-pack-smoke-rebuild-tools",
        private: true,
        version: "1.0.0",
        dependencies: {
          "node-gyp": "^11.0.0",
        },
      },
      null,
      2,
    ) + "\n",
  );
  run("npm", ["install", "--no-package-lock"], toolingDir, "npm install (node-gyp tooling)");

  // 3c. The shipped package.json has `install: node-gyp-build` and the
  //     npm "files" allowlist ships no prebuilds, so the install step is
  //     a no-op when no prebuilt binary exists. The package's own
  //     scripts/rebuild-node.mjs runs node-gyp-build with
  //     npm_config_build_from_source=true — invoke it explicitly against
  //     the *extracted tgz* copy in the consumer's node_modules (realpath,
  //     so a symlink back to the checkout cannot be built instead).
  const pkgDir = fs.realpathSync(path.join(fs.realpathSync(path.join(consumer, "node_modules")), pkg.name));
  // rebuild-node.mjs -> node-gyp-build spawns the `node-gyp` CLI, so it
  // must find the tooling-local install via
  // <toolingDir>/node_modules/.bin — never the consumer's node_modules.
  const binDir = path.join(toolingDir, "node_modules", ".bin");
  const pathSep = process.platform === "win32" ? ";" : ":";
  run(process.execPath, ["scripts/rebuild-node.mjs"], pkgDir, "rebuild packaged module from source (rebuild-node.mjs)", {
    PATH: `${binDir}${pathSep}${process.env.PATH ?? ""}`,
  });

  // 4. Provenance: the module the consumer resolves must live inside
  //    the consumer's own node_modules (realpath, so symlinks back to
  //    the checkout cannot pass).
  const check = `
    const assert = require("node:assert/strict");
    const fs = require("node:fs");
    const path = require("node:path");
    const name = ${JSON.stringify(pkg.name)};
    const consumerDir = ${JSON.stringify(path.resolve(consumer))};
    const resolved = require.resolve(name);
    const real = fs.realpathSync(resolved);
    const nmRoot = fs.realpathSync(path.join(consumerDir, "node_modules"));
    assert.ok(real.startsWith(nmRoot + path.sep), "resolved outside consumer node_modules: " + real);
    const grammar = require(name);
    assert.equal(grammar.name, "ktav");
    assert.ok(grammar.language);
    assert.ok(Array.isArray(grammar.nodeTypeInfo) && grammar.nodeTypeInfo.length > 0);
    const Parser = require("tree-sitter");
    const parser = new Parser();
    parser.setLanguage(grammar);
    const tree = parser.parse("name: Russia\\nport: 8080\\n");
    assert.equal(tree.rootNode.hasError, false);
    console.log("npm pack smoke OK: " + real);
  `;
  run(process.execPath, ["-e", check], consumer, "consumer require/parse check");
} else if (mode === "crate") {
  const [repoRoot, crateDir, workDir] = args;
  if (!repoRoot || !crateDir || !workDir) fail("crate mode: expected <repo-root> <crate-dir> <work-dir>");

  // 1. Mandatory shipped files per the Cargo.toml `include` list.
  checkCommon(crateDir, "Cargo.toml");
  for (const rel of [
    "Cargo.toml",
    "README.md",
    "LICENSE",
    "LICENSE-MIT",
    "LICENSE-APACHE",
    "tree-sitter.json",
    "bindings/rust/lib.rs",
    "bindings/rust/build.rs",
  ]) {
    expectFile(crateDir, rel);
  }

  const repoToml = fs.readFileSync(path.join(repoRoot, "Cargo.toml"), "utf8");
  const shippedToml = fs.readFileSync(path.join(crateDir, "Cargo.toml"), "utf8");
  const version = (repoToml.match(/^version\s*=\s*"([^"]+)"/m) || [])[1];
  // cargo package may normalize whitespace when it rewrites the
  // manifest, so compare parsed values, not the raw spacing.
  const shippedVersion = (shippedToml.match(/^version\s*=\s*"([^"]+)"/m) || [])[1];
  if (!version || shippedVersion !== version) {
    fail("crate Cargo.toml does not carry the repository version");
  }
  // A published crate must not carry path dependencies (cargo package
  // resolves them into registry requirements; any leftover means the
  // consumer could be pointed back at the checkout). Only keys inside
  // dependency sections count — the `[lib] path = "..."` entry is the
  // shipped lib file location, not a dependency. Dependency sections may
  // appear as plain tables (`[dependencies]`), as nested dependency
  // tables (`[dependencies.foo]`, `[build-dependencies.bar]`), and as
  // target-qualified variants (`[target.<cfg>.dependencies]`, including
  // per-package extensions like
  // `[target.'cfg(unix)'.dependencies.foo]`). <cfg> may be a target
  // triple with dots or a quoted cfg expression like `cfg(unix)` /
  // `cfg(all(...))`, so the target family is matched by prefix and
  // dependency-type suffix instead of assuming a dot-free segment.
  const depSectionRe = /^(?:build-|dev-)?dependencies(?:\..+)?$/;
  const targetDepRe = /^target\..*\.(?:build-|dev-)?dependencies(?:\..+)?$/;
  const lines = shippedToml.split(/\r?\n/);
  let section = null;
  for (const line of lines) {
    const header = line.match(/^\[([^\]]+)\]\s*$/);
    if (header) {
      const name = header[1].trim();
      section = depSectionRe.test(name) || targetDepRe.test(name) ? name : null;
      continue;
    }
    if (!section || !line.trim() || line.trim().startsWith("#")) continue;
    // Inside a dependency section any `path = ...` is a path dependency:
    // either inline (`foo = { path = ... }`) or as its own table key
    // (`path = "..."` in a `[dependencies.foo]`-style nested table).
    if (/^[A-Za-z0-9_.-]+\s*=\s*\{/.test(line) && /(?:^|[,{\s])(?:path|"path"|'path')\s*=/.test(line)) {
      fail(`crate Cargo.toml contains a path dependency in [${section}]: ${line.trim()}`);
    }
    if (/^\s*(?:path|"path"|'path')\s*=/.test(line)) {
      fail(`crate Cargo.toml contains a path dependency in [${section}]: ${line.trim()}`);
    }
  }

  // 2. Write a consumer crate that depends ONLY on the extracted
  //    directory (path dependency). Cargo cannot resolve it to the
  //    source checkout; `cargo test` there compiles parser.c and
  //    scanner.c from the crate alone (build.rs) and parses a simple
  //    valid Ktav line through the shipped grammar.
  const consumer = path.join(workDir, "consumer");
  fs.mkdirSync(path.join(consumer, "src"), { recursive: true });
  const crateName = "tree-sitter-ktav";
  // Crate name in Rust code must be underscored.
  const crateIdent = "tree_sitter_ktav";
  fs.writeFileSync(
    path.join(consumer, "Cargo.toml"),
    `[package]
name = "ktav-crate-consumer"
version = "1.0.0"
edition = "2021"

[workspace]

[dependencies]
${crateName} = { path = ${JSON.stringify(path.resolve(crateDir)).replace(/\\\\/g, "/")} }
tree-sitter = "0.25"
`,
  );
  fs.writeFileSync(
    path.join(consumer, "src", "lib.rs"),
    `#[test]
fn packaged_crate_parses_ktav() {
    let mut parser = tree_sitter::Parser::new();
    parser
        .set_language(&${crateIdent}::LANGUAGE.into())
        .expect("loading Ktav grammar from packaged crate");
    let tree = parser.parse("name: Russia\\nport: 8080\\n", None).unwrap();
    assert!(!tree.root_node().has_error());
    assert!(tree.root_node().to_sexp().contains("object_pair"));
}
`,
  );
  console.log(`crate smoke: consumer crate written at ${consumer}; run "cargo test" there.`);
} else {
  fail(`unknown mode: ${mode} (expected "npm" or "crate")`);
}
