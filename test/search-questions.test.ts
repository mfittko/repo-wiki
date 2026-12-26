import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanRepository } from '../src/scanner.js';
import { createBootstrapPlan } from '../src/planner.js';
import { compileWiki } from '../src/compiler.js';
import { searchWiki } from '../src/search.js';

process.env.LLMWIKI_COMPILER_MODE = 'deterministic';

// The compiled test runs from dist/test.
const repoPath = fileURLToPath(new URL('../../', import.meta.url));

const questions = [
  ['Where are secret patterns defined?', 'Module-secret-patterns-ts.md'],
  ['scanRepository', 'Module-scanner-ts.md'],
  ['How are pages published to GitHub Pages?', 'Module-publisher-ts.md'],
  ['Which module resolves import targets for the dependency graph?', 'Module-repository-analysis-ts.md'],
  ['extract route surfaces', 'Module-extractors-ts.md'],
  ['How does detectLanguage classify a file path?', 'Module-language-ts.md'],
  ['Where is the page state of a human-owned page detected?', 'Module-page-ownership-ts.md'],
  ['load the configuration file', 'Module-config-ts.md'],
  ['retry a failed LLM provider request', 'Module-llm-provider-ts.md'],
  ['Which code validates documented route claims?', 'Module-docs-validation-ts.md'],
  ['How is the review context bundle built?', 'Module-review-context-ts.md'],
  ['find the shortest path between two nodes in the wiki graph', 'Module-wiki-graph-ts.md']
];

const questionsWithoutMatch = [
  'kubernetes ingress annotation',
  'invoice refund payment',
  'How do I bake a chocolate cake?',
  'How does the payment module handle refunds?',
  'Which page lists the supported kubernetes versions?',
  'Where is the user login form?'
];

test('search answers the stored questions about the wiki of this repository', async (context) => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-search-questions-'));

  try {
    const scanDir = path.join(tempDir, 'run');
    const planFile = path.join(tempDir, 'plan.json');
    const wikiDir = path.join(tempDir, 'wiki');
    await scanRepository({ mode: 'bootstrap', repoPath, outDir: scanDir });
    await createBootstrapPlan({ scanDir, outFile: planFile });
    await compileWiki({ scanDir, planFile, wikiDir });

    const search = async (query: string, limit: number) =>
      (await searchWiki({ query, wikiDir, limit })).results.map((result) => result.pagePath);

    await context.test('the right page is in the top 3 for at least 9 of 12 questions', async () => {
      const misses: string[] = [];
      for (const [question, page] of questions) {
        const pages = await search(question, 3);
        if (!pages.includes(page)) {
          misses.push(`${question} expected ${page}, found ${pages.join(', ') || 'nothing'}`);
        }
      }
      context.diagnostic(`top 3: ${questions.length - misses.length} of ${questions.length}`);
      assert.ok(questions.length - misses.length >= 9, misses.join('\n'));
    });

    for (const question of questionsWithoutMatch) {
      await context.test(`no result for: ${question}`, async () => {
        assert.deepEqual(await search(question, 10), []);
      });
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
