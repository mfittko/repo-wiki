import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { lintWiki } from '../src/linter.js';

const cliPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../bin/repo-wiki.js');

async function writeWikiFixture(pages: Record<string, string>, graph: any = null) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-linter-test-'));
  const wikiDir = path.join(dir, 'wiki');
  const scanDir = path.join(dir, 'scan');
  await mkdir(wikiDir, { recursive: true });
  await mkdir(scanDir, { recursive: true });
  await writeFile(path.join(scanDir, 'manifest.json'), JSON.stringify({ commit: 'abc123', files: [] }), 'utf8');

  for (const [name, content] of Object.entries(pages)) {
    const pagePath = path.join(wikiDir, name);
    await mkdir(path.dirname(pagePath), { recursive: true });
    await writeFile(pagePath, content, 'utf8');
  }

  if (graph) {
    await writeFile(path.join(dir, 'graph.json'), JSON.stringify(graph), 'utf8');
  }

  return { dir, wikiDir, scanDir };
}

function generatedPage(title: string, body = '', extraFrontmatter: string[] = []) {
  return ['---', 'source_commit: "abc123"', 'page_state: "generated"', ...extraFrontmatter, '---', '', `# ${title}`, '', body].join('\n');
}

const requiredPages = {
  'Home.md': generatedPage('Home', '[Index](Index)'),
  '_Sidebar.md': generatedPage('Navigation', '- [Home](Home)'),
  'Index.md': generatedPage('Index'),
  'Log.md': generatedPage('Log'),
  'Agent-Context-Pack.md': generatedPage('Agent Context Pack'),
  'Repository-Overview.md': generatedPage('Repository Overview'),
  'Architecture.md': generatedPage('Architecture'),
  'Build-Test-and-Run.md': generatedPage('Build Test and Run'),
  'Open-Questions.md': generatedPage('Open Questions')
};

test('lintWiki accepts required generated pages with valid internal links', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture(requiredPages);

  try {
    const result = await lintWiki({ wikiDir, scanDir });

    assert.equal(result.summary.pages, 9);
    assert.equal(result.summary.errors, 0);
    assert.equal(result.summary.warnings, 0);
    assert.deepEqual(result.issues, []);
    assert.equal(result.manifest.commit, 'abc123');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki returns a null manifest without a scan folder and still checks the pages', async () => {
  const { 'Log.md': _log, ...pages } = requiredPages;
  const { dir, wikiDir, scanDir } = await writeWikiFixture(pages);

  try {
    await rm(scanDir, { recursive: true });
    const result = await lintWiki({ wikiDir, scanDir });

    assert.equal(result.manifest, null);
    assert.deepEqual(result.issues.map((issue) => issue.code), ['missing-required-page']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki rejects a manifest that exists but is not readable', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture(requiredPages);

  try {
    await rm(path.join(scanDir, 'manifest.json'));
    await mkdir(path.join(scanDir, 'manifest.json'));
    await assert.rejects(lintWiki({ wikiDir, scanDir }), { code: 'EISDIR' });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki reports missing required pages, source commit, broken links, and secrets', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    'Home.md': '# Home\n\n[Missing](Missing)\n\ntoken=super-secret-value\n'
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const codes = result.issues.map((issue) => issue.code);

    assert.ok(codes.includes('missing-required-page'));
    assert.ok(codes.includes('missing-source-commit'));
    assert.ok(codes.includes('broken-wiki-link'));
    assert.ok(codes.includes('secret-like-content'));
    assert.ok(result.summary.errors > 0);
    assert.ok(result.summary.warnings > 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki validates nested markdown without letting nested pages satisfy required top-level pages', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    'nested/Home.md': generatedPage('Nested Home', 'token=super-secret-value')
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingHome = result.issues.find((issue) => issue.code === 'missing-required-page' && issue.message.includes('Home.md'));
    const nestedSecret = result.issues.find((issue) => issue.code === 'secret-like-content' && issue.message.includes('nested/Home.md'));

    assert.ok(missingHome);
    assert.ok(nestedSecret);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki checks every regular file outside .git for secrets and runs page checks only on .md files', async () => {
  const secret = 'token=super-secret-value';
  const image = (comment: string) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0xff]), Buffer.from(comment), Buffer.from([0xff, 0x00])]);
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'notes.txt': `[Missing](Missing)\n${secret}\npassword=other-secret-value\n`,
    'Page.MD': secret,
    '.hidden/data.json': secret,
    'clean.txt': '[Missing](Missing)\n',
    '.git/config': secret,
    'nested/.git': secret
  });

  try {
    await writeFile(path.join(wikiDir, 'image.png'), image(secret));
    await writeFile(path.join(wikiDir, 'clean.png'), image('no match'));
    await writeFile(path.join(dir, 'outside.txt'), secret);
    await symlink(path.join(dir, 'outside.txt'), path.join(wikiDir, 'link.txt'));
    const { issues, summary } = await lintWiki({ wikiDir, scanDir });

    assert.deepEqual(issues.map(({ level, code, message }) => `${level} ${code} ${message}`).sort(), [
      'error secret-like-content .hidden/data.json contains secret-like content.',
      'error secret-like-content Page.MD contains secret-like content.',
      'error secret-like-content image.png contains secret-like content.',
      'error secret-like-content notes.txt contains secret-like content.'
    ]);
    assert.equal(summary.pages, Object.keys(requiredPages).length);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki requires source_commit in frontmatter, not just page body text', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Home.md': '# Home\n\nThe source_commit is abc123.\n'
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const sourceCommitIssue = result.issues.find((issue) => issue.code === 'missing-source-commit' && issue.message.includes('Home.md'));

    assert.ok(sourceCommitIssue);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki does not let nested pages satisfy top-level wiki links', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Home.md': generatedPage('Home', '[Nested duplicate only](Duplicate)'),
    'nested/Duplicate.md': generatedPage('Nested Duplicate')
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const brokenLink = result.issues.find((issue) => issue.code === 'broken-wiki-link' && issue.message.includes('Duplicate'));

    assert.ok(brokenLink);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki ignores external, anchor, and path-like markdown links', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Home.md': generatedPage('Home', [
      '[External](https://example.com)',
      '[Anchor](#section)',
      '[Path](docs/page.md)',
      '[Index with extension](Index.md)'
    ].join('\n'))
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });

    assert.equal(result.summary.errors, 0);
    assert.equal(result.summary.warnings, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki accepts generated module pages with source_paths provenance metadata', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Core.md': generatedPage(
      'Core',
      'This module documents runtime behavior using scanner-derived source files.',
      ['kind: "module"', 'source_paths: ["src/core.ts"]', 'confidence: "high"']
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance');
    const missingSourcePaths = result.issues.find((issue) => issue.code === 'missing-source-paths');

    assert.equal(missingProvenance, undefined);
    assert.equal(missingSourcePaths, undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki accepts schema-valid YAML block-list source_paths provenance metadata', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Core.md': generatedPage(
      'Core',
      'This module documents runtime behavior using scanner-derived source files.',
      ['kind: "module"', 'source_paths:', '  - "src/core.ts"', '  - "test/core.test.ts"', 'confidence: "high"']
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    assert.equal(result.issues.find((issue) => issue.code === 'missing-source-provenance'), undefined);
    assert.equal(result.issues.find((issue) => issue.code === 'missing-source-paths'), undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki applies provenance checks to generated mixed pages', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Mixed.md': ['---', 'source_commit: "abc123"', 'page_state: "mixed"', 'kind: "module"', '---', '', '# Mixed', '', 'This mixed page claims runtime behavior without any source provenance.'].join('\n')
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Mixed.md'));
    assert.ok(missingProvenance);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki does not treat documentation paths as authoritative provenance unless labeled secondary', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Docs.md': generatedPage(
      'Docs',
      'This page claims current runtime behavior based only on documentation paths.',
      ['kind: "module"', 'source_paths: ["docs/usage.md", "README.md"]']
    ),
    'Documentation-Debt-Report.md': generatedPage(
      'Documentation Debt Report',
      'Markdown documentation is ingested as secondary evidence. Review `docs/usage.md` before promoting documentation-derived claims.',
      ['kind: "documentation_debt_report"', 'source_paths: ["docs/usage.md"]', 'claim_status: "review-needed"']
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const docsOnlyWarning = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Docs.md'));
    const labeledDocsWarning = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Documentation-Debt-Report.md'));

    assert.ok(docsOnlyWarning);
    assert.equal(labeledDocsWarning, undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki does not treat documentation body paths as authoritative inline provenance unless labeled secondary', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Docs-Body.md': generatedPage(
      'Docs Body',
      'This page claims current runtime behavior based only on `docs/usage.md`, `README.md`, and `docs/reference.mdx`.'
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Docs-Body.md'));

    assert.ok(missingProvenance);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki accepts explicitly labeled secondary documentation body paths as provenance', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Secondary-Docs-Body.md': generatedPage(
      'Secondary Docs Body',
      'This page records secondary documentation evidence from `docs/usage.md`, `README.md`, and `docs/reference.mdx` and does not promote it as authoritative runtime behavior.'
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Secondary-Docs-Body.md'));

    assert.equal(missingProvenance, undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki accepts non-documentation source and config body paths as authoritative inline provenance', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Source-Body.md': generatedPage(
      'Source Body',
      'This page claims current runtime behavior with inline provenance from `src/foo.ts`, `.github/workflows/ci.yml`, and `package.json`.'
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Source-Body.md'));

    assert.equal(missingProvenance, undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki treats source files under docs-named directories as authoritative provenance', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Docs-Source.md': generatedPage(
      'Docs Source',
      'This page claims current runtime behavior based on a source file path.',
      ['kind: "module"', 'source_paths: ["src/docs/parser.ts"]']
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Docs-Source.md'));

    assert.equal(missingProvenance, undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki parses and strips frontmatter using the shared delimiter rules', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Dot-Delimiter.md': [
      '---   ',
      'source_commit: "abc123"',
      'page_state: "generated"',
      'kind: "module"',
      'source_paths:',
      '  - "src/core.ts"',
      '...',
      '',
      '# Dot Delimiter',
      '',
      'This module documents runtime behavior using scanner-derived source files.'
    ].join('\n')
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const sourceCommitIssue = result.issues.find((issue) => issue.code === 'missing-source-commit' && issue.message.includes('Module-Dot-Delimiter.md'));
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Dot-Delimiter.md'));
    const missingSourcePaths = result.issues.find((issue) => issue.code === 'missing-source-paths' && issue.message.includes('Module-Dot-Delimiter.md'));

    assert.equal(sourceCommitIssue, undefined);
    assert.equal(missingProvenance, undefined);
    assert.equal(missingSourcePaths, undefined);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki warns for generated module pages with material claims but missing provenance metadata', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Module-Core.md': generatedPage(
      'Core',
      'This module provides authentication and request lifecycle behavior for production traffic.',
      ['kind: "module"', 'confidence: "high"']
    )
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const missingProvenance = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Module-Core.md'));
    const missingSourcePaths = result.issues.find((issue) => issue.code === 'missing-source-paths' && issue.message.includes('Module-Core.md'));

    assert.ok(missingProvenance);
    assert.ok(missingSourcePaths);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki exempts top-level hub pages from provenance warnings', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Home.md': generatedPage('Home', 'This generated home page summarizes repository behavior without source citations yet.', ['kind: "home"']),
    'Index.md': generatedPage('Index', 'This index page references generated content only.', ['kind: "index"']),
    'Log.md': generatedPage('Log', 'This log records compilation history.', ['kind: "log"'])
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const provenanceWarnings = result.issues.filter((issue) => issue.code === 'missing-source-provenance');

    assert.equal(provenanceWarnings.length, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki still requires content provenance for Agent-Context-Pack', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Agent-Context-Pack.md': generatedPage('Agent Context Pack', 'This page summarizes repository behavior for agents without direct source citations yet.', ['kind: "agent_context"'])
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const provenanceWarning = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('Agent-Context-Pack.md'));

    assert.ok(provenanceWarning);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});


test('lintWiki checks nested pages with hub filenames for provenance warnings', async () => {
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'nested/Home.md': generatedPage('Nested Home', 'This nested page makes repository behavior claims without source provenance.', ['kind: "home"'])
  });

  try {
    const result = await lintWiki({ wikiDir, scanDir });
    const nestedProvenanceWarning = result.issues.find((issue) => issue.code === 'missing-source-provenance' && issue.message.includes('nested/Home.md'));

    assert.ok(nestedProvenanceWarning);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki rejects malformed graph contracts deterministically', async () => {
  const graph = {
    schema_version: 1,
    nodes: [
      { id: 'page:Home.md', kind: 'page', path: 'Home.md', page_state: 'generated' },
      { id: 'page:_Sidebar.md', kind: 'page', path: '_Sidebar.md', page_state: 'generated' },
      { id: 'page:Index.md', kind: 'page', path: 'Index.md', page_state: 'generated' },
      { id: 'page:Log.md', kind: 'page', path: 'Log.md', page_state: 'generated' },
      { id: 'page:Agent-Context-Pack.md', kind: 'page', path: 'Agent-Context-Pack.md', page_state: 'generated' },
      { id: 'page:Repository-Overview.md', kind: 'page', path: 'Repository-Overview.md', page_state: 'generated' },
      { id: 'page:Orphan-Page.md', kind: 'page', path: 'Orphan-Page.md', page_state: 'generated' },
      { id: 'page:Broken-Link-Page.md', kind: 'page', path: 'Broken-Link-Page.md', page_state: 'generated' },
      { id: 'page:Missing-Provenance-Page.md', kind: 'page', path: 'Missing-Provenance-Page.md', page_state: 'generated' },
      { id: 'page:Dangling-Provenance-Page.md', kind: 'page', path: 'Dangling-Provenance-Page.md', page_state: 'generated' },
      { id: 'source:src/existing.ts', kind: 'source', path: 'src/existing.ts' }
    ],
    edges: [
      { type: 'wiki_link', from: 'page:Home.md', to: 'page:Repository-Overview.md' },
      { type: 'wiki_link', from: 'page:Home.md', to: 'page:Broken-Link-Page.md' },
      { type: 'wiki_link', from: 'page:Home.md', to: 'page:Missing-Provenance-Page.md' },
      { type: 'wiki_link', from: 'page:Home.md', to: 'page:Dangling-Provenance-Page.md' },
      { type: 'provenance', from: 'page:Repository-Overview.md', to: 'source:src/existing.ts' },
      { type: 'provenance', from: 'page:Orphan-Page.md', to: 'source:src/existing.ts' },
      { type: 'provenance', from: 'page:Broken-Link-Page.md', to: 'source:src/existing.ts' },
      { type: 'provenance', from: 'page:Dangling-Provenance-Page.md', to: 'source:src/missing.ts' }
    ]
  };
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Orphan-Page.md': generatedPage('Orphan Page'),
    'Broken-Link-Page.md': generatedPage('Broken Link Page'),
    'Missing-Provenance-Page.md': generatedPage('Missing Provenance Page'),
    'Dangling-Provenance-Page.md': generatedPage('Dangling Provenance Page')
  }, graph);

  try {
    await assert.rejects(
      lintWiki({ wikiDir, scanDir }),
      (error: any) => /missing to-node source:src\/missing\.ts/.test(String(error?.message || ''))
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});


/** A wiki with two kept pages of deleted modules, a page without source_commit and a nested page. The graph has none of them. */
async function writeKeptPagesFixture(schemaVersion: number | null) {
  return writeWikiFixture({
    ...requiredPages,
    'Module-Notes.md': generatedPage('Notes', '<!-- HUMAN_NOTES_START -->\nKeep this.\n<!-- HUMAN_NOTES_END -->').replace('"generated"', '"mixed"'),
    'Module-Owned.md': generatedPage('Owned').replace('"generated"', '"human-owned"'),
    'Hand-Written.md': '# Hand-written',
    'archive/Module-Nested.md': generatedPage('Nested')
  }, schemaVersion === null ? null : {
    schema_version: schemaVersion,
    nodes: Object.keys(requiredPages).map((page) => ({ id: `page:${page}`, kind: 'page', path: page, page_state: 'generated' })),
    edges: []
  });
}

test('CLI lint warns about a mixed and a human-owned page that are not in the graph and exits with zero', async () => {
  const { dir, wikiDir, scanDir } = await writeKeptPagesFixture(1);

  try {
    // execFile rejects when the exit code is not zero.
    const { stdout } = await promisify(execFile)(process.execPath, [cliPath, 'lint', '--wiki', wikiDir, '--scan', scanDir], { cwd: dir });
    const summary = JSON.parse(stdout);
    const reported = summary.issues.filter((issue: any) => issue.code === 'page-not-in-graph');

    assert.deepEqual(reported.map((issue: any) => [issue.level, issue.message.split(' ')[0]]), [
      ['warning', 'Module-Notes.md'],
      ['warning', 'Module-Owned.md']
    ]);
    assert.equal(summary.errors, 0);
    assert.equal(summary.graph_health.findings.some((finding: any) => finding.code === 'page-not-in-graph'), false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

for (const [title, schemaVersion] of [['does not exist', null], ['has an unsupported schema', 2]] as const) {
  test(`lintWiki does not report pages outside the graph when graph.json ${title}`, async () => {
    const { dir, wikiDir, scanDir } = await writeKeptPagesFixture(schemaVersion);

    try {
      const { issues } = await lintWiki({ wikiDir, scanDir });
      assert.deepEqual(issues.map((issue) => issue.code), ['missing-source-commit']);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
}

test('lintWiki skips graph-health findings for unsupported graph schema versions', async () => {
  const graph = {
    schema_version: 2,
    nodes: [
      { id: 'page:Home.md', kind: 'page', path: 'Home.md', page_state: 'generated' },
      { id: 'page:Repository-Overview.md', kind: 'page', path: 'Repository-Overview.md', page_state: 'generated' }
    ],
    edges: []
  };
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages
  }, graph);

  try {
    const result = await lintWiki({ wikiDir, scanDir });

    assert.deepEqual(result.summary.graph_health.findings, []);
    assert.equal(result.issues.some((issue) => issue.code.startsWith('GRAPH')), false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('lintWiki does not emit GRAPH003 for human-owned graph pages without provenance edges', async () => {
  const graph = {
    schema_version: 1,
    nodes: [
      { id: 'page:Home.md', kind: 'page', path: 'Home.md', page_state: 'generated' },
      { id: 'page:Human-Owned-Page.md', kind: 'page', path: 'Human-Owned-Page.md', page_state: 'human-owned' }
    ],
    edges: [
      { type: 'wiki_link', from: 'page:Home.md', to: 'page:Human-Owned-Page.md' }
    ]
  };
  const { dir, wikiDir, scanDir } = await writeWikiFixture({
    ...requiredPages,
    'Human-Owned-Page.md': generatedPage('Human Owned Page', '', ['page_state: "human-owned"'])
  }, graph);

  try {
    const result = await lintWiki({ wikiDir, scanDir });

    assert.equal(result.summary.graph_health.findings.some((finding: any) => finding.code === 'GRAPH003' && finding.page_or_path === 'Human-Owned-Page.md'), false);
    assert.equal(result.issues.some((issue) => issue.code === 'GRAPH003' && issue.message.includes('Human-Owned-Page.md')), false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
