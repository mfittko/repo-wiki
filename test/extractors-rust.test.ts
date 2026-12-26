import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { extractImports, extractSymbols, extractExportedSymbols } from '../src/extractors.js';
import { scanRepository } from '../src/scanner.js';

const rustSource = `
use std::collections::{HashMap, HashSet};
use crate::models::{self, User as DomainUser};
use super::helpers::*;
pub use serde::{Deserialize, Serialize};

pub mod api;
mod internal;

pub struct Service;
struct Local;

pub enum Status { Ready, Busy }
enum LocalState { Init }

pub trait Handler {
    fn handle(&self);
}
trait PrivateTrait {}

pub const MAX_RETRIES: usize = 3;
const CACHE_KEY: &str = "cache:key";

pub static APP_NAME: &str = "repo-wiki";
static mut COUNTER: usize = 0;

pub async fn run() {}
fn helper() {}

impl Service {
    pub fn new() -> Self { Service }
}

impl Handler for Service {
    fn handle(&self) {}
}

impl<T> From<T> for Service where T: Into<String> {
    fn from(_value: T) -> Self { Service }
}
`;

test('extractImports returns deterministic Rust use metadata', () => {
  assert.deepEqual(extractImports(rustSource, 'Rust'), [
    'crate::models',
    'crate::models::User',
    'serde::Deserialize',
    'serde::Serialize',
    'std::collections::HashMap',
    'std::collections::HashSet',
    'super::helpers::*'
  ]);
});

test('extractImports handles Rust `as _` aliases without corrupting import paths', () => {
  const source = `
use foo::Bar as _;
use foo::{Baz as _, Qux as LocalQux};
`;

  assert.deepEqual(extractImports(source, 'Rust'), [
    'foo::Bar',
    'foo::Baz',
    'foo::Qux'
  ]);
});

test('extractImports returns Rust imports of modules declared in the same file in the self:: form', () => {
  const source = `
mod args;
mod r#async;
// mod commented;
cfg_net! {
    pub mod net;
}

use args::Args;
use net::{self, TcpStream};
use r#async::Task;
use argset::Set;
use ::args::Other;
use commented::Item;
`;

  assert.deepEqual(extractImports(source, 'Rust'), [
    '::args::Other',
    'argset::Set',
    'commented::Item',
    'self::args::Args',
    'self::net',
    'self::net::TcpStream',
    'self::r#async::Task'
  ]);
});

test('extractImports matches declared Rust modules with and without the r# prefix', () => {
  const source = `
mod args;
mod r#net;

use r#args::Args;
use net::TcpStream;
use ::r#args::Other;
`;

  assert.deepEqual(extractImports(source, 'Rust'), [
    '::r#args::Other',
    'self::net::TcpStream',
    'self::r#args::Args'
  ]);
});

test('extractImports matches declared Rust modules by the complete Unicode name', () => {
  const source = `
mod café;
mod 模块;

use café::Item;
use caf::External;
use 模块::Item;
`;

  assert.deepEqual(extractImports(source, 'Rust'), [
    'caf::External',
    'self::café::Item',
    'self::模块::Item'
  ]);
});

test('extractImports matches declared Rust modules across composed and decomposed Unicode names', () => {
  const source = `
mod cafe\u0301;
mod na\u00efve;

use caf\u00e9::Item;
use nai\u0308ve::Item;
use cafe::External;
`;

  assert.deepEqual(extractImports(source, 'Rust'), [
    'cafe::External',
    'self::caf\u00e9::Item',
    'self::nai\u0308ve::Item'
  ]);
});

test('extractExportedSymbols handles Rust public use re-export edge cases', () => {
  const source = `
pub use crate::models::{self, User as DomainUser, Role as _, nested::{self, Item}, *};
pub use ::outer::Name;
pub use crate::*;
pub use crate::;
pub use crate::One, crate::Two;
`;

  assert.deepEqual(extractExportedSymbols(source, 'Rust'), [
    { name: 'DomainUser', kind: 're-export' },
    { name: 'Item', kind: 're-export' },
    { name: 'models', kind: 're-export' },
    { name: 'Name', kind: 're-export' },
    { name: 'nested', kind: 're-export' },
    { name: 'One', kind: 're-export' },
    { name: 'Two', kind: 're-export' }
  ]);
});

test('extractSymbols and extractExportedSymbols extract Rust items and impl blocks', () => {
  const symbols = extractSymbols(rustSource, 'Rust');
  assert.ok(symbols.includes('Deserialize'));
  assert.ok(symbols.includes('Serialize'));
  assert.ok(symbols.includes('Service'));
  assert.ok(symbols.includes('Status'));
  assert.ok(symbols.includes('Handler'));
  assert.ok(symbols.includes('api'));
  assert.ok(symbols.includes('MAX_RETRIES'));
  assert.ok(symbols.includes('APP_NAME'));
  assert.ok(symbols.includes('COUNTER'));
  assert.ok(symbols.includes('run'));
  assert.ok(symbols.includes('helper'));
  assert.ok(symbols.includes('impl Service'));
  assert.ok(symbols.includes('impl Handler for Service'));
  assert.ok(symbols.includes('impl From<T> for Service'));

  const exported = extractExportedSymbols(rustSource, 'Rust');
  assert.deepEqual(exported, [
    { name: 'api', kind: 'mod' },
    { name: 'APP_NAME', kind: 'static' },
    { name: 'Deserialize', kind: 're-export' },
    { name: 'Handler', kind: 'trait' },
    { name: 'MAX_RETRIES', kind: 'const' },
    { name: 'run', kind: 'fn' },
    { name: 'Serialize', kind: 're-export' },
    { name: 'Service', kind: 'struct' },
    { name: 'Status', kind: 'enum' }
  ]);
});

test('Rust extraction is parse-error tolerant', () => {
  const malformed = `
pub fn still_works() {}
impl Broken {
impl for Broken {}
pub struct Recovered;
use crate::broken::{self, Item;
`;

  assert.doesNotThrow(() => extractImports(malformed, 'Rust'));
  assert.doesNotThrow(() => extractSymbols(malformed, 'Rust'));
  assert.doesNotThrow(() => extractExportedSymbols(malformed, 'Rust'));

  assert.ok(extractImports(malformed, 'Rust').includes('crate::broken'));
  assert.ok(extractSymbols(malformed, 'Rust').includes('still_works'));
  assert.ok(extractSymbols(malformed, 'Rust').includes('Recovered'));
});

test('Rust extractor accepts indented top-level declarations but ignores nested module bodies', () => {
  const source = `
    use crate::prelude::{Context, Result};
    pub use crate::api::Handler as ApiHandler;

    pub struct Service;
      pub enum Status { Ready }
    pub const MAX_RETRIES: usize = 3;
    pub static APP_NAME: &str = "repo-wiki";
    pub async fn run() {}
    impl Service {}

    pub mod api {
      pub struct Request;
      pub fn nested() {}
    }
`;

  assert.deepEqual(extractImports(source, 'Rust'), [
    'crate::api::Handler',
    'crate::prelude::Context',
    'crate::prelude::Result'
  ]);

  const symbols = extractSymbols(source, 'Rust');
  assert.ok(symbols.includes('Service'));
  assert.ok(symbols.includes('Status'));
  assert.ok(symbols.includes('MAX_RETRIES'));
  assert.ok(symbols.includes('APP_NAME'));
  assert.ok(symbols.includes('run'));
  assert.ok(symbols.includes('impl Service'));
  assert.ok(symbols.includes('api'));
  assert.ok(!symbols.includes('Request'));
  assert.ok(!symbols.includes('nested'));

  assert.deepEqual(extractExportedSymbols(source, 'Rust'), [
    { name: 'api', kind: 'mod' },
    { name: 'ApiHandler', kind: 're-export' },
    { name: 'APP_NAME', kind: 'static' },
    { name: 'MAX_RETRIES', kind: 'const' },
    { name: 'run', kind: 'fn' },
    { name: 'Service', kind: 'struct' },
    { name: 'Status', kind: 'enum' }
  ]);
});

test('Rust extractor is top-level-only for inline module item declarations', () => {
  const source = `
pub mod api { pub struct Request; pub enum Response { Ok } }
`;

  const symbols = extractSymbols(source, 'Rust');
  const exported = extractExportedSymbols(source, 'Rust');

  assert.ok(symbols.includes('api'));
  assert.ok(!symbols.includes('Request'));
  assert.ok(!symbols.includes('Response'));
  assert.ok(exported.some((entry) => entry.name === 'api' && entry.kind === 'mod'));
  assert.ok(!exported.some((entry) => entry.name === 'Request'));
  assert.ok(!exported.some((entry) => entry.name === 'Response'));
});

for (const literal of [`'"'`, `b'"'`, String.raw`'\"'`, String.raw`'\''`, String.raw`'\\'`, String.raw`'\u{2764}'`, `'{'`, `'🦀'`]) {
  test(`Rust extractor reads the code after the character literal ${literal}`, () => {
    // The second literal opens a string if the extractor misses the end of the first literal.
    const source = `
fn first(value: &'static str) -> bool { [${literal},'"'].contains(value) }
    use log::info;
mod between;
struct Pair<'a, 'b>(&'a str, &'b str);
const TEXT: &str = "
mod fake;
use fake::Item;
";
    pub fn last() {}
`;

    assert.deepEqual(extractImports(source, 'Rust'), ['log::info']);
    assert.deepEqual(extractSymbols(source, 'Rust'), ['Pair', 'TEXT', 'between', 'first', 'last']);
  });
}

test('Rust extractor lists only top-level code for each combination of empty lines and line endings', () => {
  const compact = `
use std::fmt;
  pub use crate::api::Handler;
struct Cart;
impl Cart {
    pub fn add(&self) {
\t\tfn nested() {}
    }
}
  pub fn run() {}
  impl Clone for Cart {
    fn clone(&self) -> Self { Cart }
  }
mod tests {
    use proptest::prelude;
    pub use proptest::strategy;
    struct Fixture;
    impl Fixture {
        fn check() {}
    }
}
pub fn last() {}
`;
  const spaced = compact.replaceAll('\n', '\n\n');

  for (const source of [compact, spaced, compact.replaceAll('\n', '\r\n'), spaced.replaceAll('\n', '\r\n')]) {
    const form = JSON.stringify(source);
    assert.deepEqual(extractImports(source, 'Rust'), ['crate::api::Handler', 'std::fmt'], form);
    assert.deepEqual(extractSymbols(source, 'Rust'), ['Cart', 'Handler', 'impl Cart', 'impl Clone for Cart', 'last', 'run', 'tests'], form);
    assert.deepEqual(extractExportedSymbols(source, 'Rust'), [
      { name: 'Handler', kind: 're-export' },
      { name: 'last', kind: 'fn' },
      { name: 'run', kind: 'fn' }
    ], form);
  }
});

test('Rust extractor lists an item directly after a byte order mark', () => {
  assert.deepEqual(extractImports('\uFEFFuse foo::Bar;', 'Rust'), ['foo::Bar']);
});

test('Rust extractor accepts qualifiers and complete identifiers in item declarations', () => {
  const source = `
pub const fn constant() {}
pub const unsafe fn constant_unsafe() {}
pub unsafe extern "C" fn external() {}
pub extern "C" fn safe_external() {}
pub async unsafe fn asynchronous() {}
pub unsafe trait Marker {}
pub static mut COUNTER: usize = 0;
pub const _: () = ();
pub const _HIDDEN: usize = 1;
pub fn größe() {}
pub fn r#match() {}
unsafe impl Send for X {}
unsafe impl<T> Sync for Y<T> {}
`;

  assert.deepEqual(extractExportedSymbols(source, 'Rust'), [
    { name: '_HIDDEN', kind: 'const' },
    { name: 'asynchronous', kind: 'fn' },
    { name: 'constant', kind: 'fn' },
    { name: 'constant_unsafe', kind: 'fn' },
    { name: 'COUNTER', kind: 'static' },
    { name: 'external', kind: 'fn' },
    { name: 'größe', kind: 'fn' },
    { name: 'Marker', kind: 'trait' },
    { name: 'r#match', kind: 'fn' },
    { name: 'safe_external', kind: 'fn' }
  ]);
  assert.deepEqual(extractSymbols(source, 'Rust'), [
    'COUNTER',
    'Marker',
    '_HIDDEN',
    'asynchronous',
    'constant',
    'constant_unsafe',
    'external',
    'größe',
    'impl Send for X',
    'impl Sync for Y<T>',
    'r#match',
    'safe_external'
  ]);
});

test('Rust extractor keeps imports complete with raw or Unicode aliases and a leading :: before a group', () => {
  const source = `
mod args;
pub use serde as r#type;
pub use serde::{Serialize as größe};
use ::{args::Other};
`;

  assert.deepEqual(extractImports(source, 'Rust'), ['::args::Other', 'serde', 'serde::Serialize']);
  assert.deepEqual(extractExportedSymbols(source, 'Rust'), [
    { name: 'größe', kind: 're-export' },
    { name: 'r#type', kind: 're-export' }
  ]);
});

test('scanRepository produces Rust source cards with import and item metadata', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-rust-test-'));

  try {
    await fs.mkdir(path.join(dir, 'src'), { recursive: true });
    await fs.writeFile(path.join(dir, 'src', 'lib.rs'), rustSource, 'utf8');

    const out = path.join(dir, '.llmwiki', 'run');
    const result = await scanRepository({ mode: 'bootstrap', repoPath: dir, outDir: out });
    const card = result.manifest.files.find((file) => file.path === 'src/lib.rs');

    assert.ok(card, 'lib.rs card should exist');
    assert.equal(card.language, 'Rust');
    assert.deepEqual(card.imports, [
      'crate::models',
      'crate::models::User',
      'serde::Deserialize',
      'serde::Serialize',
      'std::collections::HashMap',
      'std::collections::HashSet',
      'super::helpers::*'
    ]);
    assert.ok(card.symbols.includes('Deserialize'));
    assert.ok(card.symbols.includes('Service'));
    assert.ok(card.symbols.includes('impl Service'));
    assert.ok(card.symbols.includes('impl Handler for Service'));
    assert.ok(card.exported_symbols.some((entry) => entry.name === 'Deserialize' && entry.kind === 're-export'));
    assert.ok(card.exported_symbols.some((entry) => entry.name === 'Service' && entry.kind === 'struct'));
    assert.ok(card.exported_symbols.some((entry) => entry.name === 'run' && entry.kind === 'fn'));
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
