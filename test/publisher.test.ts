import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { applyFrontmatterPolicy } from '../src/frontmatter.js';
import { hashPageText } from '../src/page-ownership.js';
import { publishWiki, rewriteInternalWikiLinks } from '../src/publisher.js';

const execFileAsync = promisify(execFile);

async function git(args: string[], cwd?: string) {
  return execFileAsync('git', args, cwd ? { cwd } : undefined);
}

/** Set environment variables for the duration of `run`. */
async function withEnv(values: Record<string, string>, run: () => Promise<unknown>) {
  const previous = Object.keys(values).map((key): [string, string | undefined] => [key, process.env[key]]);
  Object.assign(process.env, values);
  try {
    await run();
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

/** Git resolves each https remote to a local path that does not exist, so no dry run reads the network. */
const LOCAL_HTTPS_REMOTES = {
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: `url.${path.join(os.tmpdir(), 'repo-wiki-no-such-remote')}/.insteadOf`,
  GIT_CONFIG_VALUE_0: 'https://'
};

// A remote in the environment of the developer must not reach the tests.
delete process.env.LLMWIKI_PUBLISH_REMOTE;
delete process.env.GITHUB_WIKI_REMOTE;

async function fileExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function legacyGeneratedPagesLayout() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% if page.title %}{{ page.title | escape }}{% else %}{{ page.name | replace: '.md', '' | escape }}{% endif %}</title>
</head>
<body>
  <main>
    {{ content }}
  </main>
  <script type="module">
    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
    const blocks = document.querySelectorAll('pre > code.language-mermaid');
    await mermaid.run({ nodes: document.querySelectorAll('.mermaid') });
  </script>
</body>
</html>
`;
}

test('publishWiki redacts credential-bearing remotes in dry-run summaries', () => withEnv(LOCAL_HTTPS_REMOTES, async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');

    const result = await publishWiki({
      wikiDir,
      remote: 'https://x-access-token:super-secret@github.com/OWNER/REPO.wiki.git',
      dryRun: true
    });

    assert.equal(result.summary.status, 'dry-run');
    assert.equal(result.summary.target, 'github-wiki');
    assert.equal(result.summary.path, '.');
    assert.equal(result.summary.frontmatterPolicy, 'provenance');
    assert.equal(result.summary.remote, 'https://***:***@github.com/OWNER/REPO.wiki.git');

    const tokenOnlyResult = await publishWiki({
      wikiDir,
      remote: 'https://super-secret-token@github.com/OWNER/REPO.wiki.git',
      dryRun: true
    });

    assert.equal(tokenOnlyResult.summary.remote, 'https://***@github.com/OWNER/REPO.wiki.git');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}));

test('publishWiki rethrows non-fallback clone errors with credential-bearing remotes redacted', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');

    await assert.rejects(
      () => publishWiki({
        wikiDir,
        remote: 'https://super-secret-token@127.0.0.1:1/OWNER/REPO.wiki.git',
        branch: 'master'
      }),
      (error: unknown) => {
        const serialized = JSON.stringify(error, Object.getOwnPropertyNames(error));
        assert.equal(serialized.includes('super-secret-token'), false);
        assert.equal(serialized.includes('https://***@127.0.0.1:1/OWNER/REPO.wiki.git'), true);
        return true;
      }
    );
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki strips frontmatter from top-level and nested markdown without changing local wiki files', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const nestedDir = path.join(wikiDir, 'nested');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(nestedDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '---\nkind: home\n---\n# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, 'Page.md'), '---\nkind: page\n---\n# Top-level page\n', 'utf8');
    await fs.writeFile(path.join(nestedDir, 'Page.md'), '---\nkind: nested\n---\n# Nested\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, 'asset.txt'), '---\nnot markdown\n---\n', 'utf8');
    await fs.symlink('asset.txt', path.join(wikiDir, 'asset-link.txt'));
    await git(['init', '--bare', remoteDir]);

    const result = await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      message: 'Publish test wiki',
      frontmatterPolicy: 'strip'
    });

    assert.equal(result.summary.status, 'published');
    assert.equal(result.summary.target, 'github-wiki');
    assert.equal(result.summary.frontmatterPolicy, 'strip');
    assert.equal(result.summary.pages, 3);

    await git(['clone', '--branch', 'master', remoteDir, checkoutDir]);

    assert.equal(await fs.readFile(path.join(checkoutDir, 'Home.md'), 'utf8'), '# Home\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'Page.md'), 'utf8'), '# Top-level page\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'nested', 'Page.md'), 'utf8'), '# Nested\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'asset.txt'), 'utf8'), '---\nnot markdown\n---\n');
    assert.equal(await fs.readlink(path.join(checkoutDir, 'asset-link.txt')), 'asset.txt');

    assert.equal(await fs.readFile(path.join(wikiDir, 'Home.md'), 'utf8'), '---\nkind: home\n---\n# Home\n');
    assert.equal(await fs.readFile(path.join(nestedDir, 'Page.md'), 'utf8'), '---\nkind: nested\n---\n# Nested\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki renders a provenance block for github-wiki by default', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), [
      '---',
      'source_repo: "https://github.com/mfittko/repo-wiki.git"',
      'source_commit: "abc1234def5678"',
      'compiled_at: "2026-05-10T00:00:00.000Z"',
      'kind: "home"',
      'page_state: "generated"',
      'confidence: "medium"',
      'claim_status: "source-grounded"',
      'source_paths:',
      '  - "src/publisher.ts"',
      '---',
      '# Home',
      ''
    ].join('\n'), 'utf8');
    await git(['init', '--bare', remoteDir]);

    const result = await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      message: 'Publish provenance wiki'
    });

    assert.equal(result.summary.status, 'published');
    assert.equal(result.summary.frontmatterPolicy, 'provenance');

    await git(['clone', '--branch', 'master', remoteDir, checkoutDir]);
    const published = await fs.readFile(path.join(checkoutDir, 'Home.md'), 'utf8');
    assert.match(published, /\*\*Generated from:\*\* `https:\/\/github\.com\/mfittko\/repo-wiki\.git`/);
    assert.match(published, /\*\*Source commit:\*\* \[`abc1234`\]\(https:\/\/github\.com\/mfittko\/repo-wiki\/tree\/abc1234def5678\)/);
    assert.match(published, /\*\*Compiled at:\*\* `2026-05-10T00:00:00\.000Z`/);
    assert.match(published, /\*\*Page kind:\*\* `home`/);
    assert.match(published, /\*\*Page state:\*\* `generated`/);
    assert.match(published, /\*\*Confidence:\*\* `medium`/);
    assert.match(published, /\*\*Claim status:\*\* `source-grounded`/);
    assert.match(published, /\*\*Primary sources:\*\* \[src\/publisher\.ts\]\(https:\/\/github\.com\/mfittko\/repo-wiki\/blob\/abc1234def5678\/src\/publisher\.ts\)/);
    assert.equal((await fs.readFile(path.join(wikiDir, 'Home.md'), 'utf8')).startsWith('---\n'), true);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki removes generated pages deleted from the local wiki', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, 'Removed.md'), '---\nsource_commit: "abc123"\n---\n# Remove me\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    const firstPublish = await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      message: 'Publish initial test wiki'
    });

    assert.equal(firstPublish.summary.status, 'published');

    await fs.rm(path.join(wikiDir, 'Removed.md'));

    const secondPublish = await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      message: 'Publish deleted test wiki page'
    });

    assert.equal(secondPublish.summary.status, 'published');

    await git(['clone', '--branch', 'master', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, 'Home.md'), 'utf8'), '# Home\n');
    assert.equal(await fileExists(path.join(checkoutDir, 'Removed.md')), false);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki reports no changes when only stripped frontmatter changes', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '---\nkind: home\nsource_commit: abc123\n---\n# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    const firstPublish = await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      message: 'Publish test wiki',
      frontmatterPolicy: 'strip'
    });

    assert.equal(firstPublish.summary.status, 'published');

    await fs.writeFile(path.join(wikiDir, 'Home.md'), '---\nkind: home\nsource_commit: def456\n---\n# Home\n', 'utf8');

    const secondPublish = await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      message: 'Publish changed frontmatter only',
      frontmatterPolicy: 'strip'
    });

    assert.equal(secondPublish.summary.status, 'no-changes');
    assert.equal(secondPublish.summary.target, 'github-wiki');
    assert.equal(secondPublish.summary.frontmatterPolicy, 'strip');
    assert.equal(secondPublish.summary.pages, 1);

    await git(['clone', '--branch', 'master', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, 'Home.md'), 'utf8'), '# Home\n');
    assert.equal(await fs.readFile(path.join(wikiDir, 'Home.md'), 'utf8'), '---\nkind: home\nsource_commit: def456\n---\n# Home\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki uses target-specific defaults in dry-run summaries', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '---\nkind: home\n---\n# Home\n', 'utf8');

    const pagesResult = await publishWiki({
      wikiDir,
      target: 'github-pages',
      dryRun: true
    });

    assert.equal(pagesResult.summary.status, 'dry-run');
    assert.equal(pagesResult.summary.target, 'github-pages');
    assert.equal(pagesResult.summary.branch, 'gh-pages');
    assert.equal(pagesResult.summary.path, '.');
    assert.equal(pagesResult.summary.frontmatterPolicy, 'preserve');

    const wikiResult = await publishWiki({
      wikiDir,
      target: 'github-wiki',
      dryRun: true
    });

    assert.equal(wikiResult.summary.status, 'dry-run');
    assert.equal(wikiResult.summary.target, 'github-wiki');
    assert.equal(wikiResult.summary.branch, 'master');
    assert.equal(wikiResult.summary.path, '.');
    assert.equal(wikiResult.summary.frontmatterPolicy, 'provenance');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki skipped-no-remote guidance mentions supported wiki remote environment variables', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const previousPublishRemote = process.env.LLMWIKI_PUBLISH_REMOTE;
  const previousWikiRemote = process.env.GITHUB_WIKI_REMOTE;

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    delete process.env.LLMWIKI_PUBLISH_REMOTE;
    delete process.env.GITHUB_WIKI_REMOTE;

    const result = await publishWiki({
      wikiDir,
      target: 'github-wiki'
    });

    assert.equal(result.summary.status, 'skipped-no-remote');
    assert.match(result.summary.next_step, /LLMWIKI_PUBLISH_REMOTE/);
    assert.match(result.summary.next_step, /GITHUB_WIKI_REMOTE/);
    assert.match(result.summary.next_step, /--remote/);
  } finally {
    if (previousPublishRemote === undefined) {
      delete process.env.LLMWIKI_PUBLISH_REMOTE;
    } else {
      process.env.LLMWIKI_PUBLISH_REMOTE = previousPublishRemote;
    }
    if (previousWikiRemote === undefined) {
      delete process.env.GITHUB_WIKI_REMOTE;
    } else {
      process.env.GITHUB_WIKI_REMOTE = previousWikiRemote;
    }
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki resolves target-specific remote environment variables', () => withEnv(LOCAL_HTTPS_REMOTES, async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const previousPublishRemote = process.env.LLMWIKI_PUBLISH_REMOTE;
  const previousWikiRemote = process.env.GITHUB_WIKI_REMOTE;

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    delete process.env.LLMWIKI_PUBLISH_REMOTE;
    process.env.GITHUB_WIKI_REMOTE = 'https://github.com/OWNER/REPO.wiki.git';

    const pagesWithoutPublishRemote = await publishWiki({
      wikiDir,
      target: 'github-pages',
      dryRun: true
    });

    assert.equal(pagesWithoutPublishRemote.summary.remote, null);

    const wikiResult = await publishWiki({
      wikiDir,
      target: 'github-wiki',
      dryRun: true
    });

    assert.equal(wikiResult.summary.remote, 'https://github.com/OWNER/REPO.wiki.git');

    process.env.LLMWIKI_PUBLISH_REMOTE = 'https://github.com/OWNER/REPO.git';
    const pagesWithPublishRemote = await publishWiki({
      wikiDir,
      target: 'github-pages',
      dryRun: true
    });

    assert.equal(pagesWithPublishRemote.summary.remote, 'https://github.com/OWNER/REPO.git');
  } finally {
    if (previousPublishRemote === undefined) {
      delete process.env.LLMWIKI_PUBLISH_REMOTE;
    } else {
      process.env.LLMWIKI_PUBLISH_REMOTE = previousPublishRemote;
    }
    if (previousWikiRemote === undefined) {
      delete process.env.GITHUB_WIKI_REMOTE;
    } else {
      process.env.GITHUB_WIKI_REMOTE = previousWikiRemote;
    }
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}));

test('publishWiki publishes github-pages output into configured path and preserves frontmatter by default', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '---\nkind: home\n---\n# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), [
      '---',
      'kind: sidebar',
      '---',
      '# Navigation',
      '',
      '- [Home](Home)',
      '- [Architecture](Architecture)',
      '- [Index with extension](Index.md)',
      '- [External](https://example.com/docs)',
      '- [Anchor](#top)',
      ''
    ].join('\n'), 'utf8');
    await git(['init', '--bare', remoteDir]);

    const publishResult = await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: 'docs',
      message: 'Publish pages wiki'
    });

    assert.equal(publishResult.summary.status, 'published');
    assert.equal(publishResult.summary.target, 'github-pages');
    assert.equal(publishResult.summary.path, 'docs');
    assert.equal(publishResult.summary.frontmatterPolicy, 'preserve');

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'Home.md'), 'utf8'), '---\nkind: home\n---\n# Home\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'index.md'), 'utf8'), '---\nkind: home\n---\n# Home\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'Navigation.md'), 'utf8'), [
      '---',
      'kind: sidebar',
      '---',
      '# Navigation',
      '',
      '- [Home](Home.html)',
      '- [Architecture](Architecture.html)',
      '- [Index with extension](Index.html)',
      '- [External](https://example.com/docs)',
      '- [Anchor](#top)',
      ''
    ].join('\n'));
    const pagesConfig = await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8');
    assert.match(pagesConfig, /layout: "repo-wiki"/);
    const pagesLayout = await fs.readFile(path.join(checkoutDir, '_layouts', 'repo-wiki.html'), 'utf8');
    assert.match(pagesLayout, /mermaid@11/);
    assert.match(pagesLayout, /code\.language-mermaid/);
    assert.equal(await fileExists(path.join(checkoutDir, 'Home.md')), false);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki preserves frontmatter for github-wiki when explicitly requested', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '---\nkind: home\nsource_commit: abc123\n---\n# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    const result = await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      message: 'Publish preserved wiki',
      frontmatterPolicy: 'preserve'
    });

    assert.equal(result.summary.status, 'published');
    assert.equal(result.summary.frontmatterPolicy, 'preserve');

    await git(['clone', '--branch', 'master', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, 'Home.md'), 'utf8'), '---\nkind: home\nsource_commit: abc123\n---\n# Home\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki can render provenance blocks for github-pages when explicitly requested', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), [
      '---',
      'source_repo: "https://github.com/mfittko/repo-wiki.git"',
      'source_commit: "abc1234def5678"',
      'source_paths: ["src/publisher.ts"]',
      '---',
      '# Home',
      ''
    ].join('\n'), 'utf8');
    await git(['init', '--bare', remoteDir]);

    const publishResult = await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: 'docs',
      message: 'Publish pages provenance wiki',
      frontmatterPolicy: 'provenance'
    });

    assert.equal(publishResult.summary.status, 'published');
    assert.equal(publishResult.summary.frontmatterPolicy, 'provenance');

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const published = await fs.readFile(path.join(checkoutDir, 'docs', 'Home.md'), 'utf8');
    assert.match(published, /\*\*Generated from:\*\* `https:\/\/github\.com\/mfittko\/repo-wiki\.git`/);
    assert.match(published, /\*\*Primary sources:\*\* \[src\/publisher\.ts\]\(https:\/\/github\.com\/mfittko\/repo-wiki\/blob\/abc1234def5678\/src\/publisher\.ts\)/);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki rejects unsafe git branch and remote arguments', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');

    await assert.rejects(
      () => publishWiki({
        wikiDir,
        branch: '--upload-pack=echo pwned',
        dryRun: true
      }),
      /must not start with whitespace or "-"/
    );

    await assert.rejects(
      () => publishWiki({
        wikiDir,
        remote: '--upload-pack=echo pwned',
        dryRun: true
      }),
      /must not start with whitespace or "-"/
    );

    await assert.rejects(
      () => publishWiki({
        wikiDir,
        remote: ' https://super-secret-token@github.com/OWNER/REPO.git',
        dryRun: true
      }),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.equal(error.message.includes('super-secret-token'), false);
        assert.match(error.message, /Publish remote must not start with whitespace or "-"\./);
        return true;
      }
    );

    await assert.rejects(
      () => publishWiki({
        wikiDir,
        branch: 'main\ninjected',
        dryRun: true
      }),
      /contains unsupported control characters/
    );
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki rejects unsafe github-pages publish paths', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: '/absolute', dryRun: true }),
      /Publish path must be relative/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: '\\foo', dryRun: true }),
      /Publish path must be relative/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: '\\\\server\\share', dryRun: true }),
      /Publish path must be relative/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs\ninjected', dryRun: true }),
      /contains unsupported control characters/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs\rInjected', dryRun: true }),
      /contains unsupported control characters/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs\0injected', dryRun: true }),
      /contains unsupported control characters/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: '../sibling', dryRun: true }),
      /must not contain "\.\." path segments/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs/../secret', dryRun: true }),
      /must not contain "\.\." path segments/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs/..', dryRun: true }),
      /must not contain "\.\." path segments/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: '.git', dryRun: true }),
      /reserved \.git paths/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs/.git', dryRun: true }),
      /reserved \.git paths/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: '.GIT', dryRun: true }),
      /reserved \.git paths/
    );

    await assert.rejects(
      () => publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs/.Git', dryRun: true }),
      /reserved \.git paths/
    );

    const safeDotSegment = await publishWiki({ wikiDir, target: 'github-pages', pagesPath: 'docs/./site', dryRun: true });
    assert.equal(safeDotSegment.summary.path, 'docs/site');

    const safeSimilarSegment = await publishWiki({ wikiDir, target: 'github-pages', pagesPath: '.github/pages', dryRun: true });
    assert.equal(safeSimilarSegment.summary.path, '.github/pages');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki preserves existing files under github-pages publish path', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const seedDir = path.join(tempDir, 'seed');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# New home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);
    await git(['clone', remoteDir, seedDir]);
    await git(['config', 'user.name', 'repo-wiki-test'], seedDir);
    await git(['config', 'user.email', 'repo-wiki-test@example.com'], seedDir);
    await fs.mkdir(path.join(seedDir, 'docs', 'assets'), { recursive: true });
    await fs.mkdir(path.join(seedDir, '_layouts'), { recursive: true });
    await fs.writeFile(path.join(seedDir, 'docs', 'Old.md'), '# Old page\n', 'utf8');
    await fs.writeFile(path.join(seedDir, 'docs', 'index.md'), '# Existing index\n', 'utf8');
    await fs.writeFile(path.join(seedDir, 'docs', 'Navigation.md'), '# Existing navigation\n', 'utf8');
    await fs.writeFile(path.join(seedDir, 'docs', 'assets', 'logo.txt'), 'keep asset\n', 'utf8');
    await fs.writeFile(path.join(seedDir, '_config.yml'), 'title: Existing site\n', 'utf8');
    await fs.writeFile(path.join(seedDir, '_layouts', 'repo-wiki.html'), '<main>{{ content }}</main>\n', 'utf8');
    await fs.writeFile(path.join(seedDir, 'docs', 'CNAME'), 'example.com\n', 'utf8');
    await git(['add', '.'], seedDir);
    await git(['commit', '-m', 'Seed existing pages site'], seedDir);
    await git(['push', 'origin', 'HEAD:gh-pages'], seedDir);

    const result = await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: 'docs',
      message: 'Publish pages without deleting site assets'
    });

    assert.equal(result.summary.status, 'published');

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'Home.md'), 'utf8'), '# New home\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'Old.md'), 'utf8'), '# Old page\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'index.md'), 'utf8'), '# Existing index\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'Navigation.md'), 'utf8'), '# Existing navigation\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'assets', 'logo.txt'), 'utf8'), 'keep asset\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8'), 'title: Existing site\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, '_layouts', 'repo-wiki.html'), 'utf8'), '<main>{{ content }}</main>\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'CNAME'), 'utf8'), 'example.com\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki accepts contained github-pages paths whose names begin with dot-dot', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    const result = await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: '..docs',
      message: 'Publish pages wiki into dot-dot-prefixed path'
    });

    assert.equal(result.summary.status, 'published');
    assert.equal(result.summary.path, '..docs');

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, '..docs', 'Home.md'), 'utf8'), '# Home\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki keeps existing pages entry and navigation files when already present', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '---\nkind: home\n---\n# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), '---\nkind: sidebar\n---\n# Navigation\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, 'index.md'), '# Existing index\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, 'Navigation.md'), '# Existing navigation\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: 'docs',
      message: 'Publish pages wiki with existing navigation'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'index.md'), 'utf8'), '# Existing index\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, 'docs', 'Navigation.md'), 'utf8'), '# Existing navigation\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki generates _includes/wiki_nav.html from _Sidebar.md for github-pages', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), [
      '## Contents',
      '- [Home](Home)',
      '- [Index](Index)',
      '- [External](HTTPS://example.com/docs)',
      '- [Mail](MAILTO:test@example.com)',
      '## Foundation',
      '- [Architecture](Architecture)',
      '- [Build, Test & Run](Build-Test-and-Run)',
    ].join('\n') + '\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    const result = await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: 'docs',
      message: 'Publish with sidebar'
    });

    assert.equal(result.summary.status, 'published');

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const navHtml = await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8');
    // The generated marker must be present
    assert.match(navHtml, /repo-wiki-generated/);
    // Section headings
    assert.match(navHtml, /<h4 class="nav-section">Contents<\/h4>/);
    assert.match(navHtml, /<h4 class="nav-section">Foundation<\/h4>/);
    // Internal links use {{ _base }} prefix for depth-relative navigation
    assert.ok(navHtml.includes('href="{{ _base }}Home.html"'), 'Home link should use {{ _base }} prefix');
    assert.ok(navHtml.includes('href="{{ _base }}Index.html"'), 'Index link should use {{ _base }} prefix');
    assert.ok(navHtml.includes('href="{{ _base }}Architecture.html"'), 'Architecture link should use {{ _base }} prefix');
    assert.ok(navHtml.includes('href="{{ _base }}Build-Test-and-Run.html"'), 'Build link should use {{ _base }} prefix');
    assert.ok(navHtml.includes('href="HTTPS://example.com/docs"'), 'uppercase HTTPS link should not use {{ _base }} prefix');
    assert.ok(navHtml.includes('href="MAILTO:test@example.com"'), 'uppercase MAILTO link should not use {{ _base }} prefix');
    // Link text is HTML-escaped
    assert.match(navHtml, />Build, Test &amp; Run<\/a>/);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki generates _includes/wiki_nav.html from Navigation.md when _Sidebar.md is absent', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, 'Navigation.md'), '## Nav\n- [Home](Home)\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish with nav'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const navHtml = await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8');
    assert.ok(navHtml.includes('href="{{ _base }}Home.html"'), 'Navigation.md fallback should also use {{ _base }} prefix');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki writes empty _includes/wiki_nav.html when no sidebar content exists', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish without sidebar'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const navHtml = await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8');
    assert.ok(await fileExists(path.join(checkoutDir, '_includes', 'wiki_nav.html')), 'wiki_nav.html should always be written');
    assert.match(navHtml, /repo-wiki-generated/, 'generated marker should be present even in empty nav');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki preserves existing _includes/wiki_nav.html without overwriting', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const seedDir = path.join(tempDir, 'seed');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), '## Nav\n- [Home](Home)\n', 'utf8');
    await git(['init', '--bare', remoteDir]);
    await git(['clone', remoteDir, seedDir]);
    await git(['config', 'user.name', 'repo-wiki-test'], seedDir);
    await git(['config', 'user.email', 'repo-wiki-test@example.com'], seedDir);
    await fs.mkdir(path.join(seedDir, '_includes'), { recursive: true });
    await fs.writeFile(path.join(seedDir, '_includes', 'wiki_nav.html'), '<nav>custom nav</nav>\n', 'utf8');
    await git(['add', '.'], seedDir);
    await git(['commit', '-m', 'Seed custom nav include'], seedDir);
    await git(['push', 'origin', 'HEAD:gh-pages'], seedDir);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish without overwriting custom nav'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    assert.equal(
      await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8'),
      '<nav>custom nav</nav>\n'
    );
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki preserves markerless generated-like custom nav include', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const seedDir = path.join(tempDir, 'seed');
  const checkoutDir = path.join(tempDir, 'checkout');
  const customNav = [
    '<h4 class="nav-section">Custom</h4>',
    '<ul>',
    '<li><a href="Custom.md">Custom</a></li>',
    '<li><a href="https://example.com">External</a></li>',
    '</ul>',
    ''
  ].join('\n');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), '## Nav\n- [Home](Home)\n- [Architecture](Architecture)\n', 'utf8');
    await git(['init', '--bare', remoteDir]);
    await git(['clone', remoteDir, seedDir]);
    await git(['config', 'user.name', 'repo-wiki-test'], seedDir);
    await git(['config', 'user.email', 'repo-wiki-test@example.com'], seedDir);
    await fs.mkdir(path.join(seedDir, '_includes'), { recursive: true });
    await fs.writeFile(path.join(seedDir, '_includes', 'wiki_nav.html'), customNav, 'utf8');
    await git(['add', '.'], seedDir);
    await git(['commit', '-m', 'Seed generated-like custom nav include'], seedDir);
    await git(['push', 'origin', 'HEAD:gh-pages'], seedDir);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish without overwriting generated-like custom nav'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8'), customNav);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki layout contains navigation sidebar, breadcrumbs, and page metadata elements', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish for layout check'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const layout = await fs.readFile(path.join(checkoutDir, '_layouts', 'repo-wiki.html'), 'utf8');

    // Generated marker must be present
    assert.match(layout, /repo-wiki-generated/);

    assert.match(layout, /class="sidebar"/);
    assert.match(layout, /class="site-nav"/);
    assert.match(layout, /class="breadcrumb"/);
    assert.match(layout, /class="page-metadata"/);
    assert.match(layout, /Page metadata/);
    assert.match(layout, /page\.page_state/);
    assert.match(layout, /\{% if page\.source_dirty %\}<dt>Uncommitted changes<\/dt>/);
    assert.match(layout, /page\.kind/);
    assert.match(layout, /page\.confidence/);
    assert.match(layout, /page\.claim_status/);
    assert.match(layout, /page\.source_repo/);
    assert.match(layout, /page\.source_commit/);
    assert.match(layout, /page\.compiled_at/);
    assert.match(layout, /page\.source_paths/);
    assert.match(layout, /source_path in page\.source_paths/);
    assert.match(layout, /class="back-link"/);
    assert.match(layout, /\{% include wiki_nav\.html %\}/);
    assert.match(layout, /Home\.html/);
    assert.match(layout, /Index\.html/);
    assert.match(layout, /Architecture\.html/);
    assert.match(layout, /Agent-Context-Pack\.html/);
    assert.match(layout, /Build-Test-and-Run\.html/);
    assert.match(layout, /Documentation-Debt-Report\.html/);
    assert.match(layout, /_kind == 'module'/);
    assert.match(layout, /_kind != 'home'/);
    assert.match(layout, /Back to Index/);
    assert.match(layout, /mermaid@11/);
    assert.match(layout, /code\.language-mermaid/);
    // Breadcrumb labels must use | escape to prevent HTML injection
    assert.match(layout, /replace: '\.md', '' \| escape/);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki writes wiki_pages_dir to _config.yml when pagesPath is not root', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: 'smoke/pr-test',
      message: 'Publish under nested path'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const config = await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8');
    assert.match(config, /repo-wiki-generated/, 'config should contain the generated marker');
    assert.match(config, /layout: "repo-wiki"/);
    assert.match(config, /wiki_pages_dir: "smoke\/pr-test"/);
    assert.equal(await fileExists(path.join(checkoutDir, 'smoke', 'pr-test', 'Home.md')), true);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki does not add wiki_pages_dir to _config.yml when pagesPath is root', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: '.',
      message: 'Publish at root'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const config = await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8');
    assert.match(config, /repo-wiki-generated/, 'config should contain the generated marker');
    assert.match(config, /layout: "repo-wiki"/);
    assert.equal(config.includes('wiki_pages_dir'), false);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki rewrites internal wiki links to use .html extension for github-pages output', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), [
      '# Home',
      '',
      'See [Architecture](Architecture) for the design.',
      'Also see [Build steps](./Build-Test-and-Run.md).',
      'And [Index](Index.md#overview) for section links.',
      'External: [GitHub](https://github.com)',
      'Anchor only: [Top](#top)',
      'Image: ![Logo](assets/logo.png)',
      'Asset: [Download](guide.pdf)',
      ''
    ].join('\n'), 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish with link rewriting'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const published = await fs.readFile(path.join(checkoutDir, 'Home.md'), 'utf8');

    assert.match(published, /\[Architecture\]\(Architecture\.html\)/);
    assert.match(published, /\[Build steps\]\(Build-Test-and-Run\.html\)/);
    assert.match(published, /\[Index\]\(Index\.html#overview\)/);
    assert.match(published, /\[GitHub\]\(https:\/\/github\.com\)/);
    assert.match(published, /\[Top\]\(#top\)/);
    assert.match(published, /!\[Logo\]\(assets\/logo\.png\)/);
    assert.match(published, /\[Download\]\(guide\.pdf\)/);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki does not rewrite internal links for github-wiki target', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n\nSee [Architecture](Architecture).\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      branch: 'master',
      frontmatterPolicy: 'preserve',
      message: 'Publish wiki without link rewriting'
    });

    await git(['clone', '--branch', 'master', remoteDir, checkoutDir]);
    const published = await fs.readFile(path.join(checkoutDir, 'Home.md'), 'utf8');
    assert.match(published, /\[Architecture\]\(Architecture\)/);
    assert.equal(published.includes('Architecture.md'), false);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('rewriteInternalWikiLinks normalizes bare page names, strips leading ./, and preserves special links', () => {
  assert.equal(rewriteInternalWikiLinks('[Home](Home)'), '[Home](Home.html)');
  assert.equal(rewriteInternalWikiLinks('[Arch](Architecture)'), '[Arch](Architecture.html)');
  assert.equal(rewriteInternalWikiLinks('[Page](./Page.md)'), '[Page](Page.html)');
  assert.equal(rewriteInternalWikiLinks('[Page](./Page)'), '[Page](Page.html)');
  assert.equal(rewriteInternalWikiLinks('[Index](Index.md#section)'), '[Index](Index.html#section)');
  assert.equal(rewriteInternalWikiLinks('[Index](Index#section)'), '[Index](Index.html#section)');
  assert.equal(rewriteInternalWikiLinks('[GitHub](https://github.com)'), '[GitHub](https://github.com)');
  assert.equal(rewriteInternalWikiLinks('[GitHub](HTTPS://github.com)'), '[GitHub](HTTPS://github.com)');
  assert.equal(rewriteInternalWikiLinks('[Mail](mailto:test@example.com)'), '[Mail](mailto:test@example.com)');
  assert.equal(rewriteInternalWikiLinks('[Mail](MAILTO:test@example.com)'), '[Mail](MAILTO:test@example.com)');
  assert.equal(rewriteInternalWikiLinks('[FTP](ftp://example.com)'), '[FTP](ftp://example.com)');
  assert.equal(rewriteInternalWikiLinks('[FTP](FTP://example.com)'), '[FTP](FTP://example.com)');
  assert.equal(rewriteInternalWikiLinks('[Proto](//example.com)'), '[Proto](//example.com)');
  assert.equal(rewriteInternalWikiLinks('[Top](#top)'), '[Top](#top)');
  assert.equal(rewriteInternalWikiLinks('![Logo](logo.png)'), '![Logo](logo.png)');
  assert.equal(rewriteInternalWikiLinks('![Img](photo.jpg)'), '![Img](photo.jpg)');
  assert.equal(rewriteInternalWikiLinks('![Diagram](diagram.svg)'), '![Diagram](diagram.svg)');
  assert.equal(rewriteInternalWikiLinks('![Diagram](Architecture)'), '![Diagram](Architecture)');
  assert.equal(rewriteInternalWikiLinks('[PDF](guide.pdf)'), '[PDF](guide.pdf)');
  assert.equal(rewriteInternalWikiLinks('[JSON](data.json)'), '[JSON](data.json)');
  assert.equal(rewriteInternalWikiLinks('[YAML](config.yml)'), '[YAML](config.yml)');
  const result = rewriteInternalWikiLinks('[Home](Home) and [Arch](Architecture) and [GitHub](https://github.com)');
  assert.equal(result, '[Home](Home.html) and [Arch](Architecture.html) and [GitHub](https://github.com)');
});

test('rewriteInternalWikiLinks rejects unsafe URI schemes and preserves query strings', () => {
  // Unsafe scheme rejection — URLs without inner parens so the regex captures them cleanly
  assert.equal(rewriteInternalWikiLinks('[XSS-lower](javascript:void)'), '[XSS-lower](#)');
  assert.equal(rewriteInternalWikiLinks('[XSS-upper](JAVASCRIPT:void)'), '[XSS-upper](#)');
  assert.equal(rewriteInternalWikiLinks('[Data](data:text/html,evil)'), '[Data](#)');
  assert.equal(rewriteInternalWikiLinks('[VBS](vbscript:msgbox)'), '[VBS](#)');
  assert.equal(rewriteInternalWikiLinks('[Blob](blob:https://example.com/id)'), '[Blob](#)');
  assert.equal(rewriteInternalWikiLinks('[About](about:blank)'), '[About](#)');
  assert.equal(rewriteInternalWikiLinks('[XSS-space]( javascript:evil)'), '[XSS-space](#)');
  assert.equal(rewriteInternalWikiLinks('[XSS-tab](\tJAVASCRIPT:evil)'), '[XSS-tab](#)');
  assert.equal(rewriteInternalWikiLinks('[XSS-trailing]( JAVASCRIPT:evil )'), '[XSS-trailing](#)');

  // Query strings preserved
  assert.equal(rewriteInternalWikiLinks('[Raw](logo.png?raw=1)'), '[Raw](logo.png?raw=1)');
  assert.equal(rewriteInternalWikiLinks('[Page](Page?x=1)'), '[Page](Page.html?x=1)');
  assert.equal(rewriteInternalWikiLinks('[Page](Page?x=1#section)'), '[Page](Page.html?x=1#section)');
});

test('publishWiki regenerates repo-wiki-generated support files on subsequent publish', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), '---\nsource_commit: "abc123"\n---\n## Nav\n- [Home](Home)\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    // First publish
    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'First publish'
    });

    // Update sidebar
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), '---\nsource_commit: "abc123"\n---\n## Nav\n- [Home](Home)\n- [Architecture](Architecture)\n', 'utf8');

    // Second publish — generated nav should reflect the updated sidebar
    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Second publish with updated sidebar'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const navHtml = await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8');
    assert.match(navHtml, /repo-wiki-generated/, 'generated marker present after second publish');
    assert.ok(navHtml.includes('href="{{ _base }}Architecture.html"'), 'updated Architecture link present after second publish');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki upgrades markerless legacy generated pages layout and config', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const seedDir = path.join(tempDir, 'seed');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), '## Nav\n- [Home](Home)\n', 'utf8');
    await git(['init', '--bare', remoteDir]);
    await git(['clone', remoteDir, seedDir]);
    await git(['config', 'user.name', 'repo-wiki-test'], seedDir);
    await git(['config', 'user.email', 'repo-wiki-test@example.com'], seedDir);
    await fs.mkdir(path.join(seedDir, '_layouts'), { recursive: true });
    await fs.writeFile(path.join(seedDir, '_config.yml'), 'defaults:\n  - scope:\n      path: ""\n    values:\n      layout: "repo-wiki"\n', 'utf8');
    await fs.writeFile(path.join(seedDir, '_layouts', 'repo-wiki.html'), legacyGeneratedPagesLayout(), 'utf8');
    await git(['add', '.'], seedDir);
    await git(['commit', '-m', 'Seed legacy generated support files'], seedDir);
    await git(['push', 'origin', 'HEAD:gh-pages'], seedDir);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Upgrade legacy support files'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const config = await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8');
    const layout = await fs.readFile(path.join(checkoutDir, '_layouts', 'repo-wiki.html'), 'utf8');
    assert.match(config, /repo-wiki-generated/);
    assert.match(layout, /repo-wiki-generated/);
    assert.match(layout, /class="page-metadata"/);
    assert.match(layout, /\{% include wiki_nav\.html %\}/);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki preserves markerless custom pages layout and config', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const seedDir = path.join(tempDir, 'seed');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), '## Nav\n- [Home](Home)\n', 'utf8');
    await git(['init', '--bare', remoteDir]);
    await git(['clone', remoteDir, seedDir]);
    await git(['config', 'user.name', 'repo-wiki-test'], seedDir);
    await git(['config', 'user.email', 'repo-wiki-test@example.com'], seedDir);
    // Seed custom support files without the generated marker
    await fs.mkdir(path.join(seedDir, '_includes'), { recursive: true });
    await fs.mkdir(path.join(seedDir, '_layouts'), { recursive: true });
    await fs.writeFile(path.join(seedDir, '_includes', 'wiki_nav.html'), '<nav>custom nav</nav>\n', 'utf8');
    await fs.writeFile(path.join(seedDir, '_layouts', 'repo-wiki.html'), '<main>{{ content }}</main>\n', 'utf8');
    await fs.writeFile(path.join(seedDir, '_config.yml'), 'title: Custom site\nlayout: custom\n', 'utf8');
    await git(['add', '.'], seedDir);
    await git(['commit', '-m', 'Seed custom support files'], seedDir);
    await git(['push', 'origin', 'HEAD:gh-pages'], seedDir);

    // Publish — custom files should be preserved
    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish should not overwrite custom files'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    assert.equal(await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8'), '<nav>custom nav</nav>\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, '_layouts', 'repo-wiki.html'), 'utf8'), '<main>{{ content }}</main>\n');
    assert.equal(await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8'), 'title: Custom site\nlayout: custom\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki refreshes marked generated pages layout and config', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const seedDir = path.join(tempDir, 'seed');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);
    await git(['clone', remoteDir, seedDir]);
    await git(['config', 'user.name', 'repo-wiki-test'], seedDir);
    await git(['config', 'user.email', 'repo-wiki-test@example.com'], seedDir);
    await fs.mkdir(path.join(seedDir, '_layouts'), { recursive: true });
    await fs.writeFile(path.join(seedDir, '_config.yml'), '# repo-wiki-generated: regenerated on each publish\ndefaults: []\n', 'utf8');
    await fs.writeFile(path.join(seedDir, '_layouts', 'repo-wiki.html'), '<!-- repo-wiki-generated: regenerated on each publish -->\n<main>old</main>\n', 'utf8');
    await git(['add', '.'], seedDir);
    await git(['commit', '-m', 'Seed marked support files'], seedDir);
    await git(['push', 'origin', 'HEAD:gh-pages'], seedDir);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Refresh marked support files'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const config = await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8');
    const layout = await fs.readFile(path.join(checkoutDir, '_layouts', 'repo-wiki.html'), 'utf8');
    assert.match(config, /layout: "repo-wiki"/);
    assert.doesNotMatch(config, /defaults: \[\]/);
    assert.match(layout, /class="page-metadata"/);
    assert.doesNotMatch(layout, /<main>old<\/main>/);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki updates wiki_pages_dir when upgrading legacy generated config', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const seedDir = path.join(tempDir, 'seed');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);
    await git(['clone', remoteDir, seedDir]);
    await git(['config', 'user.name', 'repo-wiki-test'], seedDir);
    await git(['config', 'user.email', 'repo-wiki-test@example.com'], seedDir);
    await fs.writeFile(path.join(seedDir, '_config.yml'), 'defaults:\n  - scope:\n      path: ""\n    values:\n      layout: "repo-wiki"\n', 'utf8');
    await git(['add', '.'], seedDir);
    await git(['commit', '-m', 'Seed legacy generated config'], seedDir);
    await git(['push', 'origin', 'HEAD:gh-pages'], seedDir);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      pagesPath: 'nested/pages',
      message: 'Upgrade legacy config with nested path'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const config = await fs.readFile(path.join(checkoutDir, '_config.yml'), 'utf8');
    assert.match(config, /repo-wiki-generated/);
    assert.match(config, /wiki_pages_dir: "nested\/pages"/);
    assert.equal(await fileExists(path.join(checkoutDir, 'nested', 'pages', 'Home.md')), true);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki does not mutate source wiki files when publishing to github-pages', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    const sourceContent = [
      '---',
      'kind: module',
      '---',
      '# Module',
      '',
      'See [Architecture](Architecture) for context.',
      ''
    ].join('\n');
    await fs.writeFile(path.join(wikiDir, 'Module.md'), sourceContent, 'utf8');
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish should not touch source files'
    });

    // Source files must be byte-for-byte unchanged
    assert.equal(await fs.readFile(path.join(wikiDir, 'Module.md'), 'utf8'), sourceContent);
    assert.equal(await fs.readFile(path.join(wikiDir, 'Home.md'), 'utf8'), '# Home\n');
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

test('publishWiki unsafe sidebar href is sanitized to # in wiki_nav.html', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const checkoutDir = path.join(tempDir, 'checkout');

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await fs.writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await fs.writeFile(path.join(wikiDir, '_Sidebar.md'), [
      '## Nav',
      '- [Safe](Home)',
      '- [XSS](javascript:alert(1))',
      '- [Spaced XSS]( javascript:evil)',
      '- [Tabbed XSS](\tJAVASCRIPT:evil)',
      '- [Data](data:text/html,evil)',
    ].join('\n') + '\n', 'utf8');
    await git(['init', '--bare', remoteDir]);

    await publishWiki({
      wikiDir,
      remote: remoteDir,
      target: 'github-pages',
      branch: 'gh-pages',
      message: 'Publish with unsafe sidebar links'
    });

    await git(['clone', '--branch', 'gh-pages', remoteDir, checkoutDir]);
    const navHtml = await fs.readFile(path.join(checkoutDir, '_includes', 'wiki_nav.html'), 'utf8');
    // Safe link should be present with {{ _base }} prefix
    assert.ok(navHtml.includes('href="{{ _base }}Home.html"'), 'safe link present');
    // Unsafe schemes must be replaced with #
    assert.ok(!navHtml.includes('javascript:'), 'javascript: scheme must not appear in output');
    assert.ok(!navHtml.includes('JAVASCRIPT:'), 'uppercase javascript: scheme must not appear in output');
    assert.ok(!navHtml.includes('data:'), 'data: scheme must not appear in output');
    assert.match(navHtml, /<a href="#">Spaced XSS<\/a>/);
    assert.match(navHtml, /<a href="#">Tabbed XSS<\/a>/);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// Remote content that publish must keep
// ---------------------------------------------------------------------------

const MANIFEST = '.repo-wiki-manifest.json';
const EMPTY_NOTES = '<!-- HUMAN_NOTES_START -->\n<!-- HUMAN_NOTES_END -->';

function notesBlock(notes: string) {
  return `<!-- HUMAN_NOTES_START -->\n${notes}\n<!-- HUMAN_NOTES_END -->`;
}

function generatedPage(body: string, notes = EMPTY_NOTES) {
  return `---\nsource_repo: "owner/repo"\nsource_commit: "abc1234"\npage_state: "generated"\n---\n# Page\n\n${body}\n\n${notes}\n`;
}

type PublishResult = Awaited<ReturnType<typeof publishWiki>>;

/** Give `run` a local wiki folder and a local bare repository as the remote. */
async function withRemote(target: 'github-wiki' | 'github-pages', run: (wiki: {
  tempDir: string;
  wikiDir: string;
  remoteDir: string;
  writeLocal: (file: string, content: string) => Promise<void>;
  removeLocal: (file: string) => Promise<void>;
  publish: (options?: Parameters<typeof publishWiki>[0]) => Promise<PublishResult['summary']>;
  /** Commit a change from another clone, as a person who edits the wiki. */
  editRemote: (change: (cloneDir: string) => Promise<unknown>, message?: string, email?: string) => Promise<void>;
  replaceRemote: (file: string, from: string, to: string) => Promise<void>;
  readRemote: (file: string) => Promise<string>;
  remoteFiles: () => Promise<string[]>;
  remoteHead: () => Promise<string>;
}) => Promise<void>) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-publisher-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const branch = target === 'github-pages' ? 'gh-pages' : 'master';
  let clones = 0;

  const editRemote = async (change: (cloneDir: string) => Promise<unknown>, message = 'Edit the wiki by hand', email = 'person@example.com') => {
    const cloneDir = path.join(tempDir, `edit-${clones++}`);
    await git(['clone', remoteDir, cloneDir]);
    await change(cloneDir);
    await git(['add', '-A'], cloneDir);
    await git(['-c', 'user.name=person', '-c', `user.email=${email}`, 'commit', '-m', message], cloneDir);
    await git(['push', 'origin', `HEAD:${branch}`], cloneDir);
  };

  try {
    await fs.mkdir(wikiDir, { recursive: true });
    await git(['init', '--bare', `--initial-branch=${branch}`, remoteDir]);
    await run({
      tempDir,
      wikiDir,
      remoteDir,
      writeLocal: async (file, content) => {
        await fs.mkdir(path.dirname(path.join(wikiDir, file)), { recursive: true });
        await fs.writeFile(path.join(wikiDir, file), content, 'utf8');
      },
      removeLocal: (file) => fs.rm(path.join(wikiDir, file), { recursive: true }),
      publish: async (options = {}) => (await publishWiki({ wikiDir, remote: remoteDir, target, ...options })).summary,
      editRemote,
      replaceRemote: (file, from, to) => editRemote(async (cloneDir) => {
        const content = await fs.readFile(path.join(cloneDir, file), 'utf8');
        assert.ok(content.includes(from), `${file} contains the text to replace`);
        await fs.writeFile(path.join(cloneDir, file), content.replace(from, () => to), 'utf8');
      }),
      readRemote: async (file) => (await git(['show', `${branch}:${file}`], remoteDir)).stdout,
      remoteFiles: async () => (await git(['ls-tree', '-r', '--name-only', branch], remoteDir)).stdout.trim().split('\n'),
      remoteHead: async () => (await git(['rev-parse', branch], remoteDir)).stdout.trim()
    });
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

function keptPaths(summary: PublishResult['summary']) {
  return summary.kept!.map((entry) => entry.path);
}

for (const target of ['github-wiki', 'github-pages'] as const) {
  test(`publishWiki keeps a hand-written page and an image on a ${target} remote`, () => withRemote(target, async (wiki) => {
    const image = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0xff, 0x00]);
    await wiki.writeLocal('Home.md', generatedPage('One.'));
    await wiki.publish();
    await wiki.editRemote(async (cloneDir) => {
      await fs.writeFile(path.join(cloneDir, 'Hand-Written.md'), '# By hand\n');
      await fs.writeFile(path.join(cloneDir, 'photo.png'), image);
    });
    await wiki.writeLocal('Home.md', generatedPage('Two.'));

    const summary = await wiki.publish();

    assert.equal(summary.status, 'published');
    assert.equal(summary.manifest, 'found');
    assert.deepEqual(summary.deleted, []);
    assert.deepEqual(summary.kept, []);
    assert.match(await wiki.readRemote('Home.md'), /Two\./);
    assert.equal(await wiki.readRemote('Hand-Written.md'), '# By hand\n');
    const checkoutDir = path.join(wiki.tempDir, 'checkout');
    await git(['clone', wiki.remoteDir, checkoutDir]);
    assert.deepEqual(await fs.readFile(path.join(checkoutDir, 'photo.png')), image);
  }));

  test(`publishWiki keeps remote notes and publishes new generated text to ${target}`, () => withRemote(target, async (wiki) => {
    await wiki.writeLocal('Home.md', generatedPage('One.'));
    await wiki.writeLocal('No-Block.md', generatedPage('One.', ''));
    await wiki.publish();
    // `$&` and a bare wiki link must stay as the person wrote them.
    const notes = notesBlock('Call $& first, see [Runbook](Runbook).');
    await wiki.replaceRemote('Home.md', EMPTY_NOTES, notes);
    await wiki.editRemote((cloneDir) => fs.appendFile(path.join(cloneDir, 'No-Block.md'), `\n${notes}\n`));
    await wiki.writeLocal('Home.md', generatedPage('Two.'));
    await wiki.writeLocal('No-Block.md', generatedPage('Two.', ''));

    const summary = await wiki.publish();

    assert.deepEqual(summary.kept, []);
    for (const file of ['Home.md', 'No-Block.md']) {
      const published = await wiki.readRemote(file);
      assert.match(published, /Two\./);
      assert.doesNotMatch(published, /One\./);
      assert.ok(published.includes(notes));
    }
    assert.equal((await wiki.publish()).status, 'no-changes');
  }));
}

test('publishWiki keeps the remote notes and reports the page when local notes differ', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.', notesBlock('Local note.')));
  await wiki.publish();
  await wiki.replaceRemote('Home.md', 'Local note.', 'Remote note.');
  await wiki.writeLocal('Home.md', generatedPage('Two.', notesBlock('Local note.')));

  const summary = await wiki.publish();

  assert.deepEqual(summary.kept, [{ path: 'Home.md', reason: 'remote notes replaced different local notes' }]);
  const published = await wiki.readRemote('Home.md');
  assert.match(published, /Two\./);
  assert.match(published, /Remote note\./);
  assert.doesNotMatch(published, /Local note\./);
  const next = await wiki.publish();
  assert.equal(next.status, 'no-changes');
  assert.deepEqual(next.kept, summary.kept);
}));

test('publishWiki does not overwrite or delete a page with changed text, and reports it on each publish', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Bytes.md', generatedPage('One.', notesBlock('Note')));
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.writeLocal('Old.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.replaceRemote('Home.md', 'One.', 'One. A person wrote this.');
  await wiki.replaceRemote('Old.md', 'One.', 'One. A person wrote this.');
  // Notes that are not valid UTF-8 cannot be copied without damage.
  await wiki.editRemote(async (cloneDir) => {
    const file = path.join(cloneDir, 'Bytes.md');
    const content = await fs.readFile(file, 'utf8');
    await fs.writeFile(file, Buffer.from(content.replace('Note\n', 'Not\u00e9\n'), 'latin1'));
  });
  await wiki.writeLocal('Bytes.md', generatedPage('Two.'));
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  await wiki.removeLocal('Old.md');
  const manifest = await wiki.readRemote(MANIFEST);

  const summary = await wiki.publish();

  assert.deepEqual(summary.deleted, []);
  assert.deepEqual(summary.kept, ['Old.md', 'Bytes.md', 'Home.md'].map((file) => ({ path: file, reason: 'text changed on the remote' })));
  assert.match(await wiki.readRemote('Home.md'), /A person wrote this\./);
  assert.match(await wiki.readRemote('Old.md'), /A person wrote this\./);
  assert.equal(await wiki.readRemote(MANIFEST), manifest);
  assert.deepEqual((await wiki.publish()).kept, summary.kept);
}));

test('publishWiki writes a kept page again after a person deletes the remote page', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.writeLocal('Gone.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.replaceRemote('Home.md', 'One.', 'Changed.');
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  assert.deepEqual(keptPaths(await wiki.publish()), ['Home.md']);
  await wiki.editRemote((cloneDir) => Promise.all(['Home.md', 'Gone.md'].map((file) => fs.rm(path.join(cloneDir, file)))));
  await wiki.removeLocal('Gone.md');

  const summary = await wiki.publish();

  assert.deepEqual(summary.kept, []);
  assert.deepEqual(summary.deleted, []);
  assert.match(await wiki.readRemote('Home.md'), /Two\./);
  assert.deepEqual(Object.keys(JSON.parse(await wiki.readRemote(MANIFEST))), ['Home.md']);
  await wiki.writeLocal('Home.md', generatedPage('Three.'));
  assert.deepEqual((await wiki.publish()).kept, []);
  assert.match(await wiki.readRemote('Home.md'), /Three\./);
}));

test('publishWiki does not overwrite a remote page that a person marked human-owned', () => withRemote('github-pages', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.replaceRemote('Home.md', 'page_state: "generated"', 'page_state: "human-owned"');
  await wiki.writeLocal('Home.md', generatedPage('Two.'));

  assert.deepEqual(keptPaths(await wiki.publish()), ['Home.md']);
  assert.match(await wiki.readRemote('Home.md'), /human-owned[^]*One\./);
}));

for (const withManifest of [true, false]) {
  test(`publishWiki does not overwrite a hand-written page with the name of a generated page ${withManifest ? 'with' : 'without'} a manifest`, () => withRemote('github-wiki', async (wiki) => {
    if (withManifest) {
      await wiki.writeLocal('Other.md', generatedPage('One.'));
      await wiki.publish();
    }
    await wiki.editRemote((cloneDir) => fs.writeFile(path.join(cloneDir, 'Home.md'), '# By hand\n'));
    await wiki.writeLocal('Home.md', generatedPage('One.'));

    const summary = await wiki.publish();

    assert.equal(summary.manifest, withManifest ? 'found' : 'missing');
    assert.deepEqual(keptPaths(summary), ['Home.md']);
    assert.equal(await wiki.readRemote('Home.md'), '# By hand\n');
    assert.equal('Home.md' in JSON.parse(await wiki.readRemote(MANIFEST)), false);
    assert.deepEqual(keptPaths(await wiki.publish()), ['Home.md']);
  }));
}

test('publishWiki keeps and reports remote entries that are not regular files', () => withRemote('github-pages', async (wiki) => {
  const outsideDir = path.join(wiki.tempDir, 'outside');
  await fs.mkdir(outsideDir);
  await fs.writeFile(path.join(outsideDir, 'Target.md'), 'outside\n');
  for (const file of ['Folder.md', 'Link.md', 'Old-Link.md', 'file/Page.md', 'linked/Page.md', 'module/Page.md']) {
    await wiki.writeLocal(file, generatedPage('One.'));
  }
  await fs.symlink('Link.md', path.join(wiki.wikiDir, 'alias'));
  await wiki.publish();
  await wiki.editRemote(async (cloneDir) => {
    for (const entry of ['Folder.md', 'Link.md', 'Old-Link.md', 'file', 'linked', 'module']) {
      await fs.rm(path.join(cloneDir, entry), { recursive: true });
    }
    await fs.mkdir(path.join(cloneDir, 'Folder.md'));
    await fs.writeFile(path.join(cloneDir, 'Folder.md', 'keep.txt'), 'keep\n');
    await fs.symlink(path.join(outsideDir, 'Target.md'), path.join(cloneDir, 'Link.md'));
    await fs.symlink(path.join(outsideDir, 'Target.md'), path.join(cloneDir, 'Old-Link.md'));
    await fs.writeFile(path.join(cloneDir, 'file'), 'a file\n');
    await fs.symlink(outsideDir, path.join(cloneDir, 'linked'));
    // Git records the nested clone as a submodule only when no file below `module` is tracked.
    await git(['rm', '-r', '-q', '--cached', 'module'], cloneDir);
    await git(['clone', wiki.remoteDir, path.join(cloneDir, 'module')]);
  });
  await wiki.removeLocal('Old-Link.md');
  const files = await wiki.remoteFiles();

  const summary = await wiki.publish();

  // The `alias` link is identical on both sides, so the summary does not list it.
  assert.deepEqual(keptPaths(summary), ['Old-Link.md', 'Folder.md', 'Link.md', 'file/Page.md', 'linked/Page.md', 'module/Page.md']);
  assert.ok(summary.kept!.every((entry) => entry.reason.includes('not a regular file')));
  assert.deepEqual(summary.deleted, []);
  assert.deepEqual(await wiki.remoteFiles(), files);
  assert.deepEqual(await fs.readdir(outsideDir), ['Target.md']);
  assert.equal(await fs.readFile(path.join(outsideDir, 'Target.md'), 'utf8'), 'outside\n');
}));

test('publishWiki keeps the manifest entry of a removed page while another remote entry takes its path', () => withRemote('github-pages', async (wiki) => {
  const blocked = ['Old.md', 'file/Page.md', 'linked/Page.md', 'module/Page.md'];
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  for (const file of [...blocked, 'Gone.md']) {
    await wiki.writeLocal(file, generatedPage('One.'));
  }
  await wiki.publish({ pagesPath: 'docs' });
  const oldPage = await wiki.readRemote('docs/Old.md');
  await wiki.editRemote(async (cloneDir) => {
    const docsDir = path.join(cloneDir, 'docs');
    for (const entry of ['Old.md', 'file', 'linked', 'module', 'Gone.md']) {
      await fs.rm(path.join(docsDir, entry), { recursive: true });
    }
    await fs.mkdir(path.join(docsDir, 'Old.md'));
    await fs.writeFile(path.join(docsDir, 'Old.md', 'keep.txt'), 'keep\n');
    await fs.writeFile(path.join(docsDir, 'file'), 'a file\n');
    await fs.symlink('Old.md', path.join(docsDir, 'linked'));
    // Git records the nested clone as a submodule only when no file below `module` is tracked.
    await git(['rm', '-r', '-q', '--cached', 'docs/module'], cloneDir);
    await git(['clone', wiki.remoteDir, path.join(docsDir, 'module')]);
  });
  for (const file of [...blocked, 'Gone.md']) {
    await wiki.removeLocal(file);
  }
  const files = await wiki.remoteFiles();

  // The second publish proves that the entries stay in the manifest.
  for (let count = 0; count < 2; count++) {
    const summary = await wiki.publish({ pagesPath: 'docs' });
    assert.deepEqual(keptPaths(summary), blocked);
    assert.ok(summary.kept!.every((entry) => entry.reason.includes('not a regular file')));
    assert.deepEqual(summary.deleted, []);
    assert.deepEqual(await wiki.remoteFiles(), files);
    assert.deepEqual(Object.keys(JSON.parse(await wiki.readRemote(`docs/${MANIFEST}`))), ['Home.md', ...blocked]);
  }

  // The retained hash lets publish delete the page after a person restores it.
  await wiki.editRemote(async (cloneDir) => {
    await fs.rm(path.join(cloneDir, 'docs', 'Old.md'), { recursive: true });
    await fs.writeFile(path.join(cloneDir, 'docs', 'Old.md'), oldPage);
  });
  assert.deepEqual((await wiki.publish({ pagesPath: 'docs' })).deleted, ['Old.md']);
}));

test('publishWiki does not copy the target of a remote symlink into the Pages support files',() => withRemote('github-pages', async (wiki) => {
  const outsideFile = path.join(wiki.tempDir, 'outside.md');
  await fs.writeFile(outsideFile, '- [Secret](Secret)\n');
  await wiki.writeLocal('Other.md', generatedPage('One.'));

  // Navigation.md is the second source of the nav include, so it gets its own publish.
  for (const links of [['Home.md', '_Sidebar.md'], ['Navigation.md']]) {
    await wiki.editRemote((cloneDir) => Promise.all(links.map((file) => fs.symlink(outsideFile, path.join(cloneDir, file)))));
    const files = await wiki.remoteFiles();
    await wiki.publish();

    const added = (await wiki.remoteFiles()).filter((file) => !files.includes(file));
    assert.equal(added.includes('index.md') || added.includes('Navigation.md'), false);
    assert.doesNotMatch(await wiki.readRemote('_includes/wiki_nav.html'), /Secret/);
  }
}));

test('publishWiki writes no Pages support file through a remote symlink', () => withRemote('github-pages', async (wiki) => {
  const outsideDir = path.join(wiki.tempDir, 'outside');
  await fs.mkdir(outsideDir);
  await wiki.writeLocal('Other.md', generatedPage('One.'));
  const fileLinks = ['index.md', 'Navigation.md', '_config.yml', '_layouts/repo-wiki.html', '_includes/wiki_nav.html'];

  for (const links of [fileLinks, ['_layouts', '_includes']]) {
    await wiki.editRemote(async (cloneDir) => {
      await fs.writeFile(path.join(cloneDir, 'Home.md'), '# By hand\n');
      await fs.writeFile(path.join(cloneDir, '_Sidebar.md'), '- [Other](Other)\n');
      for (const link of links) {
        await fs.rm(path.join(cloneDir, link), { recursive: true, force: true });
        await fs.mkdir(path.dirname(path.join(cloneDir, link)), { recursive: true });
        await fs.symlink(links === fileLinks ? path.join(outsideDir, path.basename(link)) : outsideDir, path.join(cloneDir, link));
      }
    });

    for (const dryRun of [true, false]) {
      await wiki.publish({ dryRun });
      assert.deepEqual(await fs.readdir(outsideDir), []);
    }
    for (const link of links) {
      assert.match((await git(['ls-tree', 'gh-pages', link], wiki.remoteDir)).stdout, /^120000 /, link);
    }
  }
}));

test('publishWiki does not report an unchanged file when Git converts line endings', () => withEnv({
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: 'core.autocrlf',
  GIT_CONFIG_VALUE_0: 'true'
}, () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Lf.md', '# Team\n\nOne.\n');
  await wiki.writeLocal('Crlf.md', '# Team\r\n\r\nOne.\r\n');
  await wiki.publish();

  const unchanged = await wiki.publish();
  assert.equal(unchanged.status, 'no-changes');
  assert.deepEqual(unchanged.kept, []);

  await wiki.writeLocal('Lf.md', '# Team\n\nTwo.\n');
  assert.deepEqual(keptPaths(await wiki.publish()), ['Lf.md']);
})));

test('publishWiki commits an ignored generated page and no other ignored file', () => withRemote('github-pages', async (wiki) => {
  await wiki.editRemote((cloneDir) => fs.writeFile(path.join(cloneDir, '.gitignore'), 'Build*\n.*\n!.gitignore\n'));
  await wiki.writeLocal('Build-Test-and-Run.md', generatedPage('One.'));
  await wiki.writeLocal('.private', 'private\n');

  assert.equal((await wiki.publish()).status, 'published');

  assert.equal((await wiki.remoteFiles()).includes('.private'), false);
  assert.match(await wiki.readRemote('Build-Test-and-Run.md'), /One\./);
  assert.ok(JSON.parse(await wiki.readRemote(MANIFEST))['Build-Test-and-Run.md']);
  assert.equal((await wiki.publish()).status, 'no-changes');
}));

test('publishWiki without a manifest keeps a generated page with invalid UTF-8', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  await wiki.editRemote((cloneDir) => fs.writeFile(
    path.join(cloneDir, 'Home.md'),
    Buffer.concat([Buffer.from(generatedPage('One.')), Buffer.from([0xff, 0x0a])])
  ), 'Compile repository wiki 2026-01-01T00:00:00.000Z');

  const summary = await wiki.publish();

  assert.deepEqual(keptPaths(summary), ['Home.md']);
  assert.match(await wiki.readRemote('Home.md'), /One\./);
}));

for (const [name, folder, replace] of [
  ['is a symbolic link', 'site/docs', (entry: string) => fs.symlink('../other', entry)],
  ['is a file', 'site/docs', (entry: string) => fs.writeFile(entry, 'a file\n')],
  ['is a submodule', 'site/docs', async (entry: string) => {
    await git(['init', entry]);
    await git(['-c', 'user.name=person', '-c', 'user.email=person@example.com', 'commit', '--allow-empty', '-m', 'Module'], entry);
  }],
  ['is below a symbolic link', 'site',(entry: string) => fs.symlink('other', entry)]
] as const) {
  test(`publishWiki stops before a write when the publish folder ${name}`, () => withRemote('github-pages', async (wiki) => {
    await wiki.writeLocal('Home.md', generatedPage('One.'));
    await wiki.editRemote(async (cloneDir) => {
      await fs.mkdir(path.join(cloneDir, 'other/docs'), { recursive: true });
      await fs.writeFile(path.join(cloneDir, 'other/docs/keep.txt'), 'keep\n');
      await fs.mkdir(path.dirname(path.join(cloneDir, folder)), { recursive: true });
      await replace(path.join(cloneDir, folder));
    });
    const head = await wiki.remoteHead();

    for (const dryRun of [true, false]) {
      await assert.rejects(() => wiki.publish({ pagesPath: 'site/docs', dryRun }), (error: Error) => {
        assert.ok(error.message.includes(`"${folder}" on the remote is a symbolic link or is not a folder`), error.message);
        assert.doesNotMatch(error.message, /manifest/);
        return true;
      });
    }
    assert.equal(await wiki.remoteHead(), head);
  }));
}

test('publishWiki removes an unchanged page that is no longer produced and keeps one with a remote note',() => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.writeLocal('Noted.md', generatedPage('One.'));
  await wiki.writeLocal('docs/Old [1].md', generatedPage('One.'));
  await wiki.publish();
  await wiki.replaceRemote('Noted.md', EMPTY_NOTES, notesBlock('Keep this.'));
  await wiki.removeLocal('Noted.md');
  await wiki.removeLocal('docs');

  const summary = await wiki.publish();

  assert.deepEqual(summary.deleted, ['docs/Old [1].md']);
  assert.deepEqual(summary.kept, [{ path: 'Noted.md', reason: 'page has remote notes' }]);
  assert.deepEqual(await wiki.remoteFiles(), [MANIFEST, 'Home.md', 'Noted.md']);
  assert.match(await wiki.readRemote('Noted.md'), /Keep this\./);
  assert.deepEqual((await wiki.publish()).kept, summary.kept);
}));

// This test proves the behavior only on a case-insensitive file system.
test('publishWiki publishes a page whose name changes only in case',() => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Docs/Setup.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.removeLocal('Docs');
  await wiki.writeLocal('docs/setup.md', generatedPage('Two.'));

  assert.deepEqual((await wiki.publish()).deleted, ['Docs/Setup.md']);
  assert.deepEqual(await wiki.remoteFiles(), [MANIFEST, 'docs/setup.md']);
  assert.match(await wiki.readRemote('docs/setup.md'), /Two\./);
}));

/** Commit files to a wiki remote without a checkout, because the test file system can be case-insensitive. */
async function commitWithoutCheckout(wiki: { tempDir: string; remoteDir: string }, files: Record<string, string>) {
  const blobs: string[] = [];
  for (const [file, content] of Object.entries(files)) {
    const source = path.join(wiki.tempDir, 'blob');
    await fs.writeFile(source, content);
    const { stdout } = await git(['hash-object', '-w', source], wiki.remoteDir);
    blobs.push('--cacheinfo', `100644,${stdout.trim()},${file}`);
  }
  await git(['read-tree', 'master'], wiki.remoteDir);
  await git(['-c', 'core.ignorecase=false', 'update-index', '--add', ...blobs], wiki.remoteDir);
  const tree = (await git(['write-tree'], wiki.remoteDir)).stdout.trim();
  const commit = await git(['-c', 'user.name=person', '-c', 'user.email=person@example.com', 'commit-tree', tree, '-p', 'master', '-m', 'Add pages'], wiki.remoteDir);
  await git(['update-ref', 'refs/heads/master', commit.stdout.trim()], wiki.remoteDir);
}

// This test proves the behavior only on a case-insensitive file system.
test('publishWiki does not change a remote page when an identical page differs only in case', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Notes.md', generatedPage('One.'));
  await wiki.publish();
  const published = await wiki.readRemote('Notes.md');
  await commitWithoutCheckout(wiki, { 'notes.md': published });
  await wiki.writeLocal('Notes.md', generatedPage('Two.'));

  const keptFiles = keptPaths(await wiki.publish());
  assert.equal(await wiki.readRemote('notes.md'), published);
  // A case-insensitive checkout cannot hold both pages, so publish keeps and reports the page.
  if (await fileExists(import.meta.filename.toUpperCase())) {
    assert.deepEqual(keptFiles, ['Notes.md']);
    assert.equal(await wiki.readRemote('Notes.md'), published);
  } else {
    assert.deepEqual(keptFiles, []);
    assert.match(await wiki.readRemote('Notes.md'), /Two\./);
  }
}));

test('publishWiki does not delete or replace two managed pages that share one file in the checkout', async (t) => {
  if (!await fileExists(import.meta.filename.toUpperCase())) {
    t.skip('needs a case-insensitive file system');
    return;
  }
  const pages: Record<string, string> = { 'Index.md': generatedPage('Upper.'), 'index.md': generatedPage('Lower.') };
  for (const [local, removed] of [['Index.md', 'index.md'], ['index.md', 'Index.md']]) {
    await withRemote('github-wiki', async (wiki) => {
      await wiki.writeLocal('Home.md', generatedPage('One.'));
      await wiki.publish();
      const hashes = Object.fromEntries(Object.entries(pages).map(([file, content]) => [file, hashPageText(content)]));
      const manifest = { ...JSON.parse(await wiki.readRemote(MANIFEST)), ...hashes };
      await commitWithoutCheckout(wiki, { ...pages, [MANIFEST]: JSON.stringify(manifest) });
      await wiki.writeLocal(local, generatedPage('Two.'));

      const summary = await wiki.publish();
      assert.deepEqual(summary.deleted, []);
      assert.deepEqual(keptPaths(summary), [removed, local]);
      assert.equal(await wiki.readRemote('Index.md'), pages['Index.md']);
      assert.equal(await wiki.readRemote('index.md'), pages['index.md']);
    });
  }
});

test('publishWiki keeps a page that is absent from the checkout after it deletes the page in its place', async (t) => {
  if (!await fileExists(import.meta.filename.toUpperCase())) {
    t.skip('needs a case-insensitive file system');
    return;
  }
  // The checkout holds only one of these pages, because a file and a folder need the same name.
  const pages: Record<string, string> = { 'Docs.md/Page.md': generatedPage('Folder.'), 'docs.md': generatedPage('File.') };
  const results: string[] = [];
  for (const [local, removed] of [['Docs.md/Page.md', 'docs.md'], ['docs.md', 'Docs.md/Page.md']]) {
    await withRemote('github-wiki', async (wiki) => {
      await wiki.writeLocal('Home.md', generatedPage('One.'));
      await wiki.publish();
      const hashes = Object.fromEntries(Object.entries(pages).map(([file, content]) => [file, hashPageText(content)]));
      const manifest = { ...JSON.parse(await wiki.readRemote(MANIFEST)), ...hashes };
      await commitWithoutCheckout(wiki, { ...pages, [MANIFEST]: JSON.stringify(manifest) });
      await wiki.writeLocal(local, generatedPage('Two.'));

      const summary = await wiki.publish();
      if (summary.deleted!.includes(removed)) {
        assert.deepEqual(keptPaths(summary), [local]);
        assert.equal(await wiki.readRemote(local), pages[local]);
        results.push('deleted');
      } else {
        assert.ok(keptPaths(summary).includes(removed));
        assert.equal(await wiki.readRemote(removed), pages[removed]);
        results.push('kept');
      }
    });
  }
  assert.deepEqual(results.sort(), ['deleted', 'kept']);
});

// This test proves the behavior only on a case-insensitive file system.
test('publishWiki does not mix two remote pages whose names differ only in case',() => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.publish();
  await commitWithoutCheckout(wiki, { 'Index.md': '# Index.md\n', 'index.md': '# index.md\n' });
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  await wiki.writeLocal('Index.md', generatedPage('Two.'));

  assert.deepEqual(keptPaths(await wiki.publish()), ['Index.md']);
  assert.match(await wiki.readRemote('Home.md'), /Two\./);
  assert.equal(await wiki.readRemote('Index.md'), '# Index.md\n');
  assert.equal(await wiki.readRemote('index.md'), '# index.md\n');
}));

test('publishWiki never deletes or replaces an uploaded human-owned page or image', () => withRemote('github-wiki', async (wiki) => {
  const humanPage = '---\npage_state: "human-owned"\n---\n# Team\n';
  const options = { frontmatterPolicy: 'preserve' as const };
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.writeLocal('Team.md', humanPage);
  await wiki.writeLocal('photo.png', 'image');
  await wiki.publish(options);
  assert.deepEqual(Object.keys(JSON.parse(await wiki.readRemote(MANIFEST))), ['Home.md']);
  await wiki.removeLocal('photo.png');
  await wiki.writeLocal('Team.md', generatedPage('Generated team page.'));

  const summary = await wiki.publish(options);

  assert.deepEqual(summary.deleted, []);
  assert.deepEqual(summary.kept, [{ path: 'Team.md', reason: 'not a generated page in the manifest' }]);
  assert.equal(await wiki.readRemote('Team.md'), humanPage);
  assert.equal(await wiki.readRemote('photo.png'), 'image');
}));

test('publishWiki gives up a page that became human-owned without a change of its published text', () => withRemote('github-wiki', async (wiki) => {
  const options = { frontmatterPolicy: 'strip' as const };
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.publish(options);
  await wiki.writeLocal('Home.md', generatedPage('One.').replace('"generated"', '"human-owned"'));
  await wiki.publish(options);
  // The local page is generated again and has the same published text.
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.publish(options);
  await wiki.removeLocal('Home.md');

  assert.deepEqual((await wiki.publish(options)).deleted, []);
  assert.match(await wiki.readRemote('Home.md'), /One\./);
}));

for (const [name, damaged] of [
  ['a second notes block', `${EMPTY_NOTES}\n\n${notesBlock('Second note.')}`],
  ['a notes block without its end marker', '<!-- HUMAN_NOTES_START -->\nDamaged note.'],
  ['a notes block without its start marker', 'Damaged note.\n<!-- HUMAN_NOTES_END -->']
]) {
  test(`publishWiki keeps and reports a remote page with ${name}`, () => withRemote('github-wiki', async (wiki) => {
    await wiki.writeLocal('Home.md', generatedPage('One.'));
    await wiki.writeLocal('Old.md', generatedPage('One.'));
    await wiki.publish();
    await wiki.replaceRemote('Home.md', EMPTY_NOTES, damaged);
    await wiki.replaceRemote('Old.md', EMPTY_NOTES, damaged);
    await wiki.writeLocal('Home.md', generatedPage('Two.'));
    await wiki.removeLocal('Old.md');

    assert.deepEqual(keptPaths(await wiki.publish()), ['Old.md', 'Home.md']);
    assert.ok((await wiki.readRemote('Home.md')).includes(damaged));
    assert.ok((await wiki.readRemote('Old.md')).includes(damaged));
  }));
}

test('publishWiki keeps the remote page when the new page cannot hold the remote notes', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.replaceRemote('Home.md', EMPTY_NOTES, notesBlock('Keep this.'));
  await wiki.writeLocal('Home.md', generatedPage('Two.', '<!-- HUMAN_NOTES_START -->'));

  assert.deepEqual((await wiki.publish()).kept, [{ path: 'Home.md', reason: 'remote notes do not fit in the new page' }]);
  assert.match(await wiki.readRemote('Home.md'), /One\.[^]*Keep this\./);
}));

test('publishWiki follows the first-publish rules on a remote that version 0.2.6 published', () => withRemote('github-wiki', async (wiki) => {
  const publishEmail = 'repo-wiki-bot@users.noreply.github.com';
  const oldPage = (body: string) => applyFrontmatterPolicy(generatedPage(body), 'provenance');
  await wiki.editRemote(async (cloneDir) => {
    for (const file of ['Edited.md', 'Home.md', 'Same.md', 'Stale.md']) {
      await fs.writeFile(path.join(cloneDir, file), oldPage('One.'));
    }
    await fs.writeFile(path.join(cloneDir, 'Unmanaged.md'), '# Uploaded by publish\n');
  }, 'Compile repository wiki 2026-06-14T00:00:00.000Z', publishEmail);
  await wiki.editRemote((cloneDir) => fs.writeFile(path.join(cloneDir, 'Edited.md'), oldPage('Edited by a person.')), 'Update Edited', publishEmail);
  await wiki.writeLocal('Edited.md', generatedPage('Two.'));
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  await wiki.writeLocal('Same.md', generatedPage('One.'));
  await wiki.writeLocal('Unmanaged.md', generatedPage('Two.'));

  const summary = await wiki.publish();

  assert.equal(summary.manifest, 'missing');
  assert.deepEqual(summary.deleted, []);
  assert.deepEqual(keptPaths(summary), ['Edited.md', 'Unmanaged.md']);
  assert.match(await wiki.readRemote('Edited.md'), /Edited by a person\./);
  assert.match(await wiki.readRemote('Home.md'), /Two\./);
  assert.match(await wiki.readRemote('Stale.md'), /One\./);
  assert.equal(await wiki.readRemote('Unmanaged.md'), '# Uploaded by publish\n');
  // Same.md did not change, but publish wrote it last, so later publishes can update it.
  assert.deepEqual(Object.keys(JSON.parse(await wiki.readRemote(MANIFEST))), ['Home.md', 'Same.md']);
}));

for (const [name, content] of [
  ['invalid JSON', '{"Home.md": '],
  ['an array', '[]'],
  ['null', 'null'],
  ['a value that is not a hash', '{"Home.md": "abc"}'],
  ['a symbolic link', null]
]) {
  test(`publishWiki stops before a write when the manifest is or holds ${name}`, () => withRemote('github-wiki', async (wiki) => {
    await wiki.writeLocal('Home.md', generatedPage('One.'));
    await wiki.publish();
    await wiki.editRemote(async (cloneDir) => {
      const manifestFile = path.join(cloneDir, MANIFEST);
      await fs.rm(manifestFile);
      await (content === null ? fs.symlink('Home.md', manifestFile) : fs.writeFile(manifestFile, content));
    });
    await wiki.writeLocal('Home.md', generatedPage('Two.'));
    const head = await wiki.remoteHead();

    for (const dryRun of [true, false]) {
      await assert.rejects(() => wiki.publish({ dryRun }), /Restore the file from the wiki history, or delete it and publish again as a first publish/);
    }
    assert.equal(await wiki.remoteHead(), head);
  }));
}

test('publishWiki ignores manifest paths that are not tracked remote files', () => withRemote('github-wiki', async (wiki) => {
  const outsideFile = path.join(wiki.tempDir, 'outside.md');
  const hash = hashPageText('Outside.\n');
  await fs.writeFile(outsideFile, 'Outside.\n');
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.editRemote((cloneDir) => fs.writeFile(path.join(cloneDir, MANIFEST), JSON.stringify({
    '../../outside.md': hash,
    [outsideFile]: hash,
    '.git/config': hash
  })));

  assert.deepEqual((await wiki.publish()).deleted, []);
  assert.equal(await fs.readFile(outsideFile, 'utf8'), 'Outside.\n');
  assert.deepEqual(Object.keys(JSON.parse(await wiki.readRemote(MANIFEST))), ['Home.md']);
}));

test('publishWiki never deletes a file for a manifest path that is not normalized or leaves the publish folder', () => withRemote('github-pages', async (wiki) => {
  const text = '# By hand\n';
  const hash = hashPageText(text);
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.editRemote(async (cloneDir) => {
    await fs.mkdir(path.join(cloneDir, 'docs'));
    for (const file of ['README.md', 'docs/Absolute.md', 'docs/Dot.md']) {
      await fs.writeFile(path.join(cloneDir, file), text);
    }
    await fs.writeFile(path.join(cloneDir, 'docs', MANIFEST), JSON.stringify({ '': hash, '../README.md': hash, '/Absolute.md': hash, './Dot.md': hash }));
  });

  assert.deepEqual((await wiki.publish({ pagesPath: 'docs' })).deleted, []);
  for (const file of ['README.md', 'docs/Absolute.md', 'docs/Dot.md']) {
    assert.equal(await wiki.readRemote(file), text);
  }
  assert.deepEqual(Object.keys(JSON.parse(await wiki.readRemote(`docs/${MANIFEST}`))), ['Home.md']);
}));

test('publishWiki leaves the remote unchanged after a rejected push and completes on the next publish', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  const head = await wiki.remoteHead();
  const hook = path.join(wiki.remoteDir, 'hooks', 'pre-receive');
  await fs.mkdir(path.dirname(hook), { recursive: true });
  await fs.writeFile(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 });

  await assert.rejects(() => wiki.publish(), /Push to branch master failed/);
  assert.equal(await wiki.remoteHead(), head);

  await fs.rm(hook);
  const summary = await wiki.publish();
  assert.equal(summary.status, 'published');
  assert.deepEqual(summary.kept, []);
  assert.match(await wiki.readRemote('Home.md'), /Two\./);
}));

test('publishWiki keeps a commit that arrives between clone and push and asks to publish again', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  const otherClone = path.join(wiki.tempDir, 'other');
  await git(['clone', wiki.remoteDir, otherClone]);
  await fs.writeFile(path.join(otherClone, 'Late.md'), '# Late\n');
  await git(['add', '.'], otherClone);
  await git(['-c', 'user.name=person', '-c', 'user.email=person@example.com', 'commit', '-m', 'Late page'], otherClone);
  // post-commit runs after the clone and before publish starts its push.
  const templateDir = path.join(wiki.tempDir, 'template');
  await fs.mkdir(path.join(templateDir, 'hooks'), { recursive: true });
  await fs.writeFile(
    path.join(templateDir, 'hooks', 'post-commit'),
    `#!/bin/sh\nunset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE\ngit -C '${otherClone}' push origin HEAD:master\n`,
    { mode: 0o755 }
  );

  await withEnv({ GIT_TEMPLATE_DIR: templateDir }, () => assert.rejects(() => wiki.publish(), /publish again/));
  assert.equal(await wiki.readRemote('Late.md'), '# Late\n');
  assert.match(await wiki.readRemote('Home.md'), /One\./);

  await wiki.publish();
  assert.equal(await wiki.readRemote('Late.md'), '# Late\n');
  assert.match(await wiki.readRemote('Home.md'), /Two\./);
}));

test('publishWiki makes no commit on a second publish of the same folder', () => withRemote('github-pages', async (wiki) => {
  await wiki.writeLocal('Home.md', generatedPage('See [Setup](Setup).'));
  await wiki.writeLocal('_Sidebar.md', generatedPage('- [Home](Home)'));
  await wiki.writeLocal('photo.png', 'image');
  await wiki.writeLocal(MANIFEST, 'a local copy that publish must ignore');
  // The manifest must be committed although this file matches it.
  await wiki.editRemote((cloneDir) => fs.writeFile(path.join(cloneDir, '.gitignore'), '.*\n!.gitignore\n'));
  await wiki.publish({ pagesPath: 'docs' });
  const head = await wiki.remoteHead();

  const summary = await wiki.publish({ pagesPath: 'docs' });

  assert.equal(summary.status, 'no-changes');
  assert.equal(summary.manifest, 'found');
  assert.deepEqual(summary.deleted, []);
  assert.deepEqual(summary.kept, []);
  assert.equal(await wiki.remoteHead(), head);
  assert.deepEqual(Object.keys(JSON.parse(await wiki.readRemote(`docs/${MANIFEST}`))), ['Home.md', '_Sidebar.md']);
}));

test('publishWiki follows the first-publish rules again after a commit removed the manifest', () => withRemote('github-wiki', async (wiki) => {
  await wiki.writeLocal('Edited.md', generatedPage('One.'));
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.writeLocal('Old.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.replaceRemote('Edited.md', 'One.', 'Edited.');
  await wiki.editRemote((cloneDir) => fs.rm(path.join(cloneDir, MANIFEST)));
  await wiki.writeLocal('Edited.md', generatedPage('Two.'));
  await wiki.writeLocal('Home.md', generatedPage('Two.'));
  await wiki.removeLocal('Old.md');

  const summary = await wiki.publish();

  assert.equal(summary.manifest, 'missing');
  assert.deepEqual(summary.deleted, []);
  assert.deepEqual(keptPaths(summary), ['Edited.md']);
  assert.match(await wiki.readRemote('Home.md'), /Two\./);
  assert.match(await wiki.readRemote('Old.md'), /One\./);
}));

test('publishWiki dry run returns the lists of the publish and does not change the remote', () => withRemote('github-pages', async (wiki) => {
  assert.equal((await wiki.publish({ dryRun: true })).cloned, false);
  await wiki.writeLocal('Edited.md', generatedPage('One.'));
  await wiki.writeLocal('Home.md', generatedPage('One.'));
  await wiki.writeLocal('Old.md', generatedPage('One.'));
  await wiki.publish();
  await wiki.replaceRemote('Edited.md', 'One.', 'Edited.');
  await wiki.writeLocal('Edited.md', generatedPage('Two.'));
  await wiki.removeLocal('Old.md');
  const head = await wiki.remoteHead();

  const dryRun = await wiki.publish({ dryRun: true });

  assert.equal(await wiki.remoteHead(), head);
  assert.equal(dryRun.cloned, true);
  assert.deepEqual(dryRun.deleted, ['Old.md']);
  assert.deepEqual(keptPaths(dryRun), ['Edited.md']);
  assert.deepEqual({ ...(await wiki.publish()), status: 'dry-run' }, dryRun);
}));

/** Each entry maps inherited Git variables to paths in another repository. */
const INHERITED_GIT_PATHS: Record<string, string>[] = [
  { GIT_DIR: '.git', GIT_INDEX_FILE: '.git/index' },
  { GIT_WORK_TREE: '.' },
  { GIT_COMMON_DIR: '.git' },
  { GIT_OBJECT_DIRECTORY: '.git/objects' },
  { GIT_CONFIG: '.git/config' }
];

for (const dryRun of [true, false]) {
  for (const gitPaths of INHERITED_GIT_PATHS) {
    test(`publishWiki ${dryRun ? 'dry run ' : ''}does not change a repository that inherited ${Object.keys(gitPaths).join(' and ')} names`, () => withRemote('github-wiki', async (wiki) => {
      const otherDir = path.join(wiki.tempDir, 'other');
      const gitDir = path.join(otherDir, '.git');
      await git(['init', otherDir]);
      await fs.writeFile(path.join(otherDir, 'source.txt'), 'source\n');
      await git(['add', '.'], otherDir);
      const readState = async () => ({
        index: await fs.readFile(path.join(gitDir, 'index')),
        config: await fs.readFile(path.join(gitDir, 'config'), 'utf8'),
        objects: (await fs.readdir(path.join(gitDir, 'objects'), { recursive: true })).sort()
      });
      const before = await readState();
      await wiki.writeLocal('Home.md', generatedPage('One.'));
      await wiki.publish();
      await wiki.writeLocal('Home.md', generatedPage('Two.'));

      let summary: PublishResult['summary'];
      const env = Object.fromEntries(Object.entries(gitPaths).map(([name, file]) => [name, path.join(otherDir, file)]));
      await withEnv(env, async () => {
        summary = await wiki.publish({ dryRun });
      });

      assert.deepEqual(await readState(), before);
      assert.equal(summary!.status, dryRun ? 'dry-run' : 'published');
      assert.match(await wiki.readRemote('Home.md'), dryRun ? /One\./ : /Two\./);
    }));
  }
}
