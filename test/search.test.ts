import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { buildSearchIndex, defaultSearchDirForWiki, formatSearchResults, searchIndex, type SearchIndex } from '../src/search.js';

async function seedWikiFixture(rootDir: string) {
  const wikiDir = path.join(rootDir, 'wiki');
  await mkdir(wikiDir, { recursive: true });

  await writeFile(path.join(wikiDir, 'Architecture.md'), `---
kind: "foundation"
page_state: "generated"
source_commit: "abc1234"
source_paths:
  - "src/compiler.ts"
  - "src/planner.ts"
---
# Architecture

Architecture explains how compile, graph generation, and search routing fit together.

See [Module scanner ts](Module-scanner-ts) for repository scanning and [Build Test and Run](Build-Test-and-Run) for validation commands.
`, 'utf8');

  await writeFile(path.join(wikiDir, 'Module-scanner-ts.md'), `---
kind: "module"
page_state: "generated"
source_commit: "abc1234"
source_paths:
  - "src/scanner.ts"
---
# Module scanner ts

Scanner loads repository files, extracts metadata, and builds the manifest for later compile and search steps.
`, 'utf8');

  await writeFile(path.join(wikiDir, 'Build-Test-and-Run.md'), `---
kind: "foundation"
page_state: "generated"
source_commit: "abc1234"
source_paths:
  - "package.json"
---
# Build Test and Run

Run build, test, and coverage checks for the repository wiki pipeline.
`, 'utf8');

  await writeFile(path.join(wikiDir, 'Alpha.md'), '# Alpha\n\nShared tie token.\n', 'utf8');
  await writeFile(path.join(wikiDir, 'Beta.md'), '# Beta\n\nShared tie token.\n', 'utf8');

  return wikiDir;
}

test('buildSearchIndex writes a deterministic offline index and captures link context', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-search-test-'));

  try {
    const wikiDir = await seedWikiFixture(tempDir);
    const outDir = defaultSearchDirForWiki(wikiDir);

    const first = await buildSearchIndex({ wikiDir, outDir });
    const firstContent = await readFile(path.join(outDir, 'index.json'), 'utf8');
    const second = await buildSearchIndex({ wikiDir, outDir });
    const secondContent = await readFile(path.join(outDir, 'index.json'), 'utf8');

    assert.equal(first.summary.pages, 5);
    assert.deepEqual(first.index.sourceCommits, ['abc1234']);
    assert.equal(first.index.wikiDir, '../wiki');
    assert.equal(path.isAbsolute(first.summary.outDir), false);
    assert.equal(path.isAbsolute(first.summary.outFile), false);
    assert.equal(firstContent, secondContent);
    assert.deepEqual(first.index.entries.find((entry) => entry.pagePath === 'Architecture.md')?.outboundLinks, ['Build-Test-and-Run.md', 'Module-scanner-ts.md']);
    assert.deepEqual(second.index.entries.find((entry) => entry.pagePath === 'Module-scanner-ts.md')?.inboundLinks, ['Architecture.md']);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('buildSearchIndex keeps code spans with angle brackets and removes HTML tags and comments', async () => {
  const wikiDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-search-test-'));

  try {
    await writeFile(path.join(wikiDir, 'Module-cart.md'), `# Cart

- \`Cart#<<\`, \`Cart#add\`, \`a<b>c\`
- spec/basket_spec.rb

A <b>bold</b> word.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
`, 'utf8');

    const { index } = await buildSearchIndex({ wikiDir });
    const { searchText } = index.entries[0];

    assert.equal(searchText, 'cart cart cart add a b c spec basket spec rb a bold word');
  } finally {
    await rm(wikiDir, { recursive: true, force: true });
  }
});

async function indexPages(pages: Record<string, string>) {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-search-test-'));
  try {
    const wikiDir = path.join(tempDir, 'wiki');
    await mkdir(wikiDir);
    for (const [name, content] of Object.entries(pages)) {
      await writeFile(path.join(wikiDir, name), content, 'utf8');
    }
    return (await buildSearchIndex({ wikiDir })).index;
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

function foundPages(index: SearchIndex, query: string) {
  return searchIndex(index, query).map((result) => result.pagePath);
}

test('buildSearchIndex holds the body and the source paths once and leaves out link targets', async () => {
  const index = await indexPages({
    'Guide.md': `---
kind: "module"
source_paths:
  - "src/scanCards.ts"
---
# Guide

## Links

[load2Files](https://example.com/blob/abc1234/a.ts) ![logo](images/logo.png) größe
`
  });

  assert.equal(index.entries[0].searchText, 'guide links load2 files logo größe src scan cards ts');
});

test('buildSearchIndex leaves out link targets after escaped brackets and with parentheses', async () => {
  const index = await indexPages({
    'Routes.md': String.raw`# Routes

- [app/blog/\[slug\]/page.tsx](https://example.com/blob/abc1234/app/blog/%5Bslug%5D/page.tsx#L1) first
- [app/(shop)/page.tsx](https://example.com/blob/abc1234/app/(shop)/page.tsx#L2) second
- ![logo \[big\]](images/(shop)/logo.png) third
`
  });

  assert.equal(index.entries[0].searchText, 'routes app blog slug page tsx first app shop page tsx second logo big third');
});

test('buildSearchIndex keeps code that looks like a link and leaves out the target of a link with code as its text', async () => {
  const index = await indexPages({
    'Events.md': '# Events\n\n`handlers[event](scanRepository)` [`name`](target) ![`logo`](target) `icons![size](large)`\n'
  });

  assert.equal(index.entries[0].searchText, 'events handlers event scan repository name logo icons size large');
});

test('buildSearchIndex keeps a code span with several backticks and a backtick inside', async () => {
  const index = await indexPages({
    'Span.md': '# Span\n\n``literal ` [handler](scanRepository)`` ``icons ` ![size](large)`` ``a ` <b>c`` [`` name ` ``](target)\n'
  });

  const [entry] = index.entries;
  assert.equal(entry.searchText, 'span literal handler scan repository icons size large a b c name');
  assert.equal(entry.summary, 'literal ` [handler](scanRepository) icons ` ![size](large) a ` <b>c name `');
});

test('buildSearchIndex ends a code span at a blank line and keeps one that continues on the next line', async () => {
  for (const newline of ['\n', '\r\n']) {
    const index = await indexPages({
      'Lines.md': ['# Lines', '', '`one', '[two](three)`', '', '` [four](target)', '', '[five](target) `'].join(newline)
    });

    assert.equal(index.entries[0].searchText, 'lines one two three four five');
  }
});

test('buildSearchIndex leaves out link targets after backticks that open no code span', async () => {
  const index = await indexPages({
    'Stray.md': '# Stray\n\n`` ` [one](target)\n\n``` `` [two](target)\n\n` [three](target)\n'
  });

  assert.equal(index.entries[0].searchText, 'stray one two three');
});

test('buildSearchIndex leaves out link targets after balanced brackets in the link text', async () => {
  const index = await indexPages({
    'Slug.md': '# Slug\n\n[Module [slug]](Module-target) ![logo [big]](target) [Module [slug]] text\n'
  });

  assert.equal(index.entries[0].searchText, 'slug module slug logo big module slug text');
});

test('buildSearchIndex keeps the text after an escaped bracket that opens no link', async () => {
  const index = await indexPages({
    'Escaped.md': String.raw`# Escaped

\[one](two) \\[three](target) \![four](target) \` [five](target) \`
`
  });

  assert.equal(index.entries[0].searchText, 'escaped one two three four five');
});

test('buildSearchIndex reads a large page with many escaped brackets in less than two seconds', async () => {
  const start = performance.now();
  const index = await indexPages({ 'Large.md': String.raw`\[x\] !\[x\] `.repeat(20_000) });
  const elapsed = performance.now() - start;

  assert.equal(index.entries[0].searchText.length, 40_000 * 2 - 1);
  assert.ok(elapsed < 2000, `took ${Math.round(elapsed)} ms`);
});

test('formatSearchResults prints the score with two decimals and keeps the full number in the result', async () => {
  const results = searchIndex(await indexPages({ 'A.md': 'word one\n', 'B.md': 'other\n' }), 'word');

  assert.notEqual(results[0].score, Number(results[0].score.toFixed(2)));
  assert.match(formatSearchResults('word', results), /^ {3}score: \d+\.\d{2}$/m);
});

test('searchIndex matches only whole words', async () => {
  const index = await indexPages({
    'Import.md': '# Import\n\nimport imported\n',
    'Port.md': '# Port\n\nA port.\n'
  });

  assert.deepEqual(foundPages(index, 'port'), ['Port.md']);
  assert.deepEqual(foundPages(index, 'por'), []);
});

test('searchIndex puts the page with the rare word first', async () => {
  const index = await indexPages({
    'A.md': 'common common filler\n',
    'B.md': 'common common filler\n',
    'C.md': 'rare filler filler\n'
  });

  assert.deepEqual(foundPages(index, 'common rare'), ['C.md', 'A.md', 'B.md']);
});

test('searchIndex puts the shorter page first for the same word count', async () => {
  const index = await indexPages({
    'A.md': 'word one two three four five\n',
    'B.md': 'word one\n'
  });

  assert.deepEqual(foundPages(index, 'word'), ['B.md', 'A.md']);
});

test('searchIndex leaves out a page with less than 30 percent of the question weight', async () => {
  const index = await indexPages({
    'A.md': 'common\n',
    'B.md': 'common rare\n',
    'C.md': 'common\n'
  });

  // Weights: common ln(2), rare ln(4), and a word that no page holds ln(7).
  assert.deepEqual(foundPages(index, 'common rare'), ['B.md', 'A.md', 'C.md']);
  assert.deepEqual(foundPages(index, 'common missing'), []);
  assert.deepEqual(foundPages(index, 'rare missing'), ['B.md']);
});

test('searchIndex gives the same results for scanRepository and scan repository', async () => {
  const index = await indexPages({
    'A.md': 'Exports `scanRepository` from the scanner.\n',
    'B.md': 'Can scan each repository.\n',
    'C.md': 'Nothing here.\n'
  });

  const results = searchIndex(index, 'scanRepository');
  assert.equal(results.length, 2);
  assert.deepEqual(results, searchIndex(index, 'scan repository'));
});

test('searchIndex counts neighbouring words that together give a word of the question', async () => {
  const index = await indexPages({
    'A.md': 'A TypeScript guide.\n',
    'B.md': 'More TypeScript, TypeScript.\n',
    'C.md': 'A GitHub page.\n',
    'D.md': 'Calls `scan_repository` first.\n',
    'E.md': 'Runs GitHubActions and builds the review-context\n',
    'F.md': 'The type of a script. A script type.\n',
    'G.md': 'An import. The last word is type\n'
  });

  assert.deepEqual(foundPages(index, 'typescript'), ['B.md', 'A.md']);
  assert.deepEqual(foundPages(index, 'github').sort(), ['C.md', 'E.md']);
  assert.deepEqual(foundPages(index, 'githubactions'), ['E.md']);
  assert.deepEqual(foundPages(index, 'scanrepository'), ['D.md']);
  assert.deepEqual(foundPages(index, 'reviewcontext'), ['E.md']);
  for (const partOfWords of ['port', 'typescrip', 'ypescript', 'typescripts']) {
    assert.deepEqual(foundPages(index, partOfWords), []);
  }
});

test('searchIndex ignores English short forms in the question and keeps d and re as words', async () => {
  const index = await indexPages({
    'A.md': 'Scan each file.\n',
    'B.md': 'Scan types in extension.d.ts\n',
    'C.md': 'Scan with the module re\n'
  });
  const expected = searchIndex(index, 'Where is the scan?');
  assert.equal(expected.length, 3);

  const shortForms = ("aren't can't couldn't didn't doesn't don't hadn't hasn't haven't I'll I'm I've isn't mustn't "
    + "shouldn't wasn't weren't what's won't wouldn't").split(' ');
  for (const shortForm of shortForms.flatMap((word) => [word, word.replace("'", '\u2019')])) {
    assert.deepEqual(searchIndex(index, `Where ${shortForm} is the scan?`), expected, shortForm);
  }
  assert.deepEqual(foundPages(index, 'd'), ['B.md']);
  assert.deepEqual(foundPages(index, 're'), ['C.md']);
});

test('searchIndex returns no result for only stop words, no words or an empty page', async () => {
  const index = await indexPages({ 'A.md': 'How is this done, and where?\n', 'B.md': '' });

  assert.deepEqual(foundPages(index, 'How is this, and where?'), []);
  assert.deepEqual(foundPages(index, '?!'), []);
  assert.deepEqual(foundPages(index, 'done'), ['A.md']);
  assert.deepEqual(foundPages(await indexPages({ 'B.md': '' }), 'done'), []);
});

test('searchIndex ranks the scanner page first, breaks ties by title and honors the limit', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-search-test-'));

  try {
    const wikiDir = await seedWikiFixture(tempDir);
    const { index } = await buildSearchIndex({ wikiDir });

    const scannerResults = searchIndex(index, 'scanner');
    assert.ok(scannerResults.length >= 2);
    assert.equal(scannerResults[0].pagePath, 'Module-scanner-ts.md');
    assert.match(scannerResults[0].snippet, /scanner/i);

    const tieResults = searchIndex(index, 'shared tie', 2);
    assert.deepEqual(tieResults.map((entry) => entry.pagePath), ['Alpha.md', 'Beta.md']);

    const emptyResults = searchIndex(index, 'nonexistent-query');
    assert.deepEqual(emptyResults, []);

    const zeroLimitResults = searchIndex(index, 'scanner', 0);
    assert.deepEqual(zeroLimitResults, []);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
