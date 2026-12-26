import test from 'node:test';
import assert from 'node:assert/strict';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const execFileAsync = promisify(execFile);
const cliPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../bin/repo-wiki.js');

async function captureCli(argv: string[], cwd: string, env: NodeJS.ProcessEnv = {}) {
  // Empty remote variables keep a remote in the environment of the developer out of the tests.
  const result = await execFileAsync(process.execPath, [cliPath, ...argv], {
    cwd,
    env: { ...process.env, LLMWIKI_PUBLISH_REMOTE: '', GITHUB_WIKI_REMOTE: '', ...env }
  });
  return { stdout: result.stdout.trim(), stderr: result.stderr.trim() };
}

async function captureCliResult(argv: string[], cwd: string) {
  try {
    const result = await execFileAsync(process.execPath, [cliPath, ...argv], { cwd });
    return { stdout: result.stdout.trim(), stderr: result.stderr.trim(), exitCode: 0 };
  } catch (error: any) {
    const exitCode = typeof error?.code === 'number' ? error.code : 1;
    return {
      stdout: String(error.stdout || '').trim(),
      stderr: String(error.stderr || '').trim(),
      exitCode
    };
  }
}

async function writeRequiredPages(wikiDir: string) {
  for (const name of ['Home', '_Sidebar', 'Index', 'Log', 'Agent-Context-Pack', 'Repository-Overview', 'Architecture', 'Build-Test-and-Run', 'Open-Questions']) {
    await writeFile(path.join(wikiDir, `${name}.md`), `---\nsource_commit: "abc123"\npage_state: "generated"\n---\n\n# ${name}`, 'utf8');
  }
}

test('CLI help describes GitHub Wiki and GitHub Pages publish targets', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));

  try {
    const { stdout } = await captureCli(['--help'], tempDir);
    assert.match(stdout, /publish\s+Push local wiki pages to GitHub Wiki or GitHub Pages\./);
    assert.match(stdout, /run\s+Run scan -> plan -> lint-docs -> compile -> lint, optionally followed by publish\./);
    assert.match(stdout, /--target <github-wiki\|github-pages>/);
    assert.match(stdout, /search\s+Search local wiki pages through the built-in offline index\./);
    assert.doesNotMatch(stdout, /local-artifact/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI --version prints only the version of repo-wiki, and the help names --version', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));

  try {
    const { version } = JSON.parse(await readFile(path.resolve(path.dirname(cliPath), '../../package.json'), 'utf8'));
    await writeFile(path.join(tempDir, 'package.json'), JSON.stringify({ version: `${version}-other` }), 'utf8');

    // execFileAsync rejects on a nonzero exit code. The helpers trim the output, so they cannot show extra whitespace.
    const { stdout, stderr } = await execFileAsync(process.execPath, [cliPath, '--version'], { cwd: tempDir });
    assert.equal(stdout, `${version}\n`);
    assert.equal(stderr, '');

    const help = await captureCli(['--help'], tempDir);
    assert.match(help.stdout, /^  --version\s+Print the version of repo-wiki\.$/m);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish wires github-pages target, pages path, and target-specific defaults', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);

    const { stdout } = await captureCli([
      'publish',
      '--wiki', wikiDir,
      '--target', 'github-pages',
      '--pages-path', 'docs',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.status, 'dry-run');
    assert.equal(summary.target, 'github-pages');
    assert.equal(summary.branch, 'gh-pages');
    assert.equal(summary.path, 'docs');
    assert.equal(summary.frontmatterPolicy, 'preserve');
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish --dry-run reads the remote and prints what a publish keeps and deletes', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const publishArgs = ['publish', '--wiki', wikiDir, '--remote', remoteDir];

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);
    await writeFile(path.join(wikiDir, 'Home.md'), '# Home\n', 'utf8');
    await writeFile(path.join(wikiDir, 'Old.md'), '---\nsource_commit: "abc123"\n---\n# Old\n', 'utf8');
    await execFileAsync('git', ['init', '--bare', remoteDir]);
    await captureCli(publishArgs, tempDir);
    await writeFile(path.join(wikiDir, 'Home.md'), '# New home\n', 'utf8');
    await rm(path.join(wikiDir, 'Old.md'));

    const { stdout } = await captureCli([...publishArgs, '--dry-run'], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.status, 'dry-run');
    assert.equal(summary.cloned, true);
    assert.equal(summary.manifest, 'found');
    assert.deepEqual(summary.deleted, ['Old.md']);
    assert.deepEqual(summary.kept, [{ path: 'Home.md', reason: 'not a generated page in the manifest' }]);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish reads target-specific defaults from config', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const configDir = path.join(tempDir, '.llmwiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await mkdir(configDir, { recursive: true });
    await writeRequiredPages(wikiDir);
    await writeFile(path.join(configDir, 'config.json'), JSON.stringify({
      publish: {
        target: 'github-pages',
        pages: {
          branch: 'site',
          path: 'docs',
          frontmatter: 'preserve'
        },
        wiki: {
          branch: 'master',
          frontmatter: 'strip'
        }
      }
    }), 'utf8');

    const { stdout } = await captureCli(['publish', '--wiki', wikiDir, '--dry-run'], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.target, 'github-pages');
    assert.equal(summary.branch, 'site');
    assert.equal(summary.path, 'docs');
    assert.equal(summary.frontmatterPolicy, 'preserve');

    for (const config of [{}, { publish: {} }]) {
      await writeFile(path.join(configDir, 'config.json'), JSON.stringify(config), 'utf8');
      const { stdout } = await captureCli(['publish', '--wiki', wikiDir, '--dry-run'], tempDir);
      assert.equal(JSON.parse(stdout).target, 'github-wiki');
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish and run --publish stop on an unknown target before a write', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const scanDir = path.join(tempDir, 'scan');
  const remoteDir = path.join(tempDir, 'remote.git');
  const commands = [
    ['publish', '--wiki', wikiDir, '--remote', remoteDir],
    ['run', '--publish', '--wiki', wikiDir, '--scan', scanDir, '--remote', remoteDir]
  ];
  const assertStops = async (argv: string[], message: RegExp) => {
    const { stderr, exitCode } = await captureCliResult(argv, tempDir);
    assert.equal(exitCode, 1);
    assert.match(stderr, message);
    await assert.rejects(access(scanDir));
    assert.equal((await execFileAsync('git', ['--git-dir', remoteDir, 'for-each-ref'])).stdout, '');
  };

  try {
    await mkdir(wikiDir, { recursive: true });
    await mkdir(path.join(tempDir, '.llmwiki'));
    await writeRequiredPages(wikiDir);
    await execFileAsync('git', ['init', '--bare', remoteDir]);

    for (const command of commands) {
      for (const target of ['github-page', '']) {
        await assertStops([...command, '--target', target], new RegExp(`Unknown --target: ${target}\\. Expected one of: github-wiki, github-pages\\.`));
      }
    }
    const configs: [publish: unknown, target: string][] = [
      [{ target: 'pages' }, 'pages'],
      [{ target: false }, 'false'],
      [{ target: null }, 'null'],
      ['github-pages', 'undefined'],
      [null, 'undefined']
    ];
    for (const [publish, target] of configs) {
      await writeFile(path.join(tempDir, '.llmwiki', 'config.json'), JSON.stringify({ publish }), 'utf8');
      for (const command of commands) {
        await assertStops(command, new RegExp(`Unknown publish\\.target in \\.llmwiki/config\\.json: ${target}\\. Expected one of: github-wiki, github-pages\\.`));
      }
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI scan and run stop on an unknown mode before a write', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));

  try {
    for (const command of ['scan', 'run']) {
      const { stderr, exitCode } = await captureCliResult([command, '--mode', 'full'], tempDir);
      assert.equal(exitCode, 1);
      assert.match(stderr, /Unknown scan mode: full\. Expected one of: bootstrap, incremental\./);
      await assert.rejects(access(path.join(tempDir, '.llmwiki')));
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

async function makeSourceRepo(repoDir: string) {
  const git = async (...args: string[]) => (await execFileAsync('git', [
    '-c', 'user.name=Test User', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args
  ], { cwd: repoDir })).stdout.trim();
  await mkdir(path.join(repoDir, 'src'), { recursive: true });
  await writeFile(path.join(repoDir, 'src', 'auth.ts'), 'export function login() { return true; }\n', 'utf8');
  await git('init', '--quiet');
  await git('add', '--all');
  await git('commit', '--quiet', '--message', 'Add source');
  return git;
}

test('CLI scan and run stop on an unknown head, a head that is not checked out and any head without Git before a write', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const repoDir = path.join(tempDir, 'repo');
  const plainDir = path.join(tempDir, 'plain');

  try {
    const git = await makeSourceRepo(repoDir);
    await git('commit', '--quiet', '--allow-empty', '--message', 'Second commit');
    await mkdir(plainDir);
    await writeFile(path.join(plainDir, 'a.ts'), 'export {};\n', 'utf8');

    const checkOutOrOmit = /Check out the commit that you want to scan, or omit --head\./;
    const cases: Array<[string, string, RegExp, RegExp]> = [
      [repoDir, 'nonsense', /Unknown --head "nonsense"/, checkOutOrOmit],
      [repoDir, '', /Unknown --head ""/, checkOutOrOmit],
      [repoDir, '--all', /Unknown --head "--all"/, checkOutOrOmit],
      [repoDir, 'HEAD~1', /--head "HEAD~1" is not the checked-out commit/, checkOutOrOmit],
      [plainDir, 'HEAD', /Git cannot verify --head "HEAD"/, /Omit --head\./]
    ];
    for (const command of ['scan', 'run']) {
      for (const [cwd, head, problem, recovery] of cases) {
        const { stderr, exitCode } = await captureCliResult([command, `--head=${head}`], cwd);
        assert.equal(exitCode, 1);
        assert.match(stderr, problem);
        assert.match(stderr, recovery);
        await assert.rejects(access(path.join(cwd, '.llmwiki')));
      }
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI run scans the same files twice in the default folders, with and without Git', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const repoDir = path.join(tempDir, 'repo');
  const plainDir = path.join(tempDir, 'plain');

  try {
    await makeSourceRepo(repoDir);
    await mkdir(plainDir);
    await writeFile(path.join(plainDir, 'auth.ts'), 'export function login() { return true; }\n', 'utf8');

    for (const [cwd, expected] of [[repoDir, ['src/auth.ts']], [plainDir, ['auth.ts']]] as const) {
      for (const mode of ['bootstrap', 'incremental', 'bootstrap']) {
        await captureCli(['run', '--mode', mode], cwd);
        const manifest = JSON.parse(await readFile(path.join(cwd, '.llmwiki', 'run', 'manifest.json'), 'utf8'));
        assert.deepEqual(manifest.files.map((file: any) => file.path), expected);
      }
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish works without a scan folder and stops on wiki lint errors, also with --dry-run', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const remoteDir = path.join(tempDir, 'remote.git');
  const publishArgs = ['publish', '--target', 'github-wiki', '--wiki', wikiDir, '--remote', remoteDir];
  const remoteHead = async () => (await execFileAsync('git', ['--git-dir', remoteDir, 'rev-parse', 'refs/heads/master'])).stdout;

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);
    await execFileAsync('git', ['init', '--bare', remoteDir]);
    await assert.rejects(access(path.join(tempDir, '.llmwiki', 'run')));
    assert.equal(JSON.parse((await captureCli(publishArgs, tempDir)).stdout).status, 'published');

    const published = await remoteHead();
    await writeFile(path.join(wikiDir, 'Bad.md'), 'token=12345678\n', 'utf8');
    await writeFile(path.join(wikiDir, 'notes.txt'), 'token=12345678\n', 'utf8');
    await rm(path.join(wikiDir, 'Log.md'));

    for (const argv of [publishArgs, [...publishArgs, '--dry-run']]) {
      const { stdout, stderr, exitCode } = await captureCliResult(argv, tempDir);
      assert.equal(exitCode, 1);
      assert.equal(stdout, '');
      assert.match(stderr, /ERROR missing-required-page Log\.md is missing\./);
      assert.match(stderr, /ERROR secret-like-content Bad\.md contains secret-like content\./);
      assert.match(stderr, /ERROR secret-like-content notes\.txt contains secret-like content\./);
      assert.doesNotMatch(stderr, /missing-source-commit/);
      assert.equal(await remoteHead(), published);
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish names the missing wiki folder', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));

  try {
    const wikiDir = path.join(tempDir, 'missing');
    const { stderr, exitCode } = await captureCliResult(['publish', '--wiki', wikiDir], tempDir);
    assert.equal(exitCode, 1);
    assert.ok(stderr.includes(`Wiki directory does not exist: ${wikiDir}`));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish warns and falls back for an unknown frontmatter policy', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);

    const { stdout, stderr } = await captureCli([
      'publish',
      '--wiki', wikiDir,
      '--frontmatter-policy', 'unknown-policy',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.target, 'github-wiki');
    assert.equal(summary.branch, 'master');
    assert.equal(summary.frontmatterPolicy, 'provenance');
    assert.match(stderr, /unknown --frontmatter-policy/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish falls back to target default for unknown frontmatter policy', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);

    const { stdout, stderr } = await captureCli([
      'publish',
      '--wiki', wikiDir,
      '--target', 'github-pages',
      '--frontmatter-policy', 'unknown-policy',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.target, 'github-pages');
    assert.equal(summary.frontmatterPolicy, 'preserve');
    assert.match(stderr, /falling back to "preserve"/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish accepts html-comment frontmatter policy with warning', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);

    const { stdout, stderr } = await captureCli([
      'publish',
      '--wiki', wikiDir,
      '--frontmatter-policy', 'html-comment',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.frontmatterPolicy, 'html-comment');
    assert.match(stderr, /reserved for future metadata comments/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish accepts provenance frontmatter policy for github-pages', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);

    const { stdout } = await captureCli([
      'publish',
      '--wiki', wikiDir,
      '--target', 'github-pages',
      '--frontmatter-policy', 'provenance',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.target, 'github-pages');
    assert.equal(summary.frontmatterPolicy, 'provenance');
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI publish accepts --frontmatter as an alias for --frontmatter-policy', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeRequiredPages(wikiDir);

    const { stdout } = await captureCli([
      'publish',
      '--wiki', wikiDir,
      '--frontmatter', 'strip',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.target, 'github-wiki');
    assert.equal(summary.frontmatterPolicy, 'strip');
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI stops with an error on an unknown option', async () => {
  const result = await captureCliResult(['lint', '--no-such-option'], os.tmpdir());
  assert.equal(result.exitCode, 1);
  assert.match(result.stderr, /Unknown option '--no-such-option'/);
});

test('CLI compile --repo loads that repository .env and keeps existing environment variables', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const repoDir = path.join(tempDir, 'repo');
  const scanDir = path.join(tempDir, 'scan');
  const planFile = path.join(tempDir, 'plan.json');
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(path.join(repoDir, 'src'), { recursive: true });
    await writeFile(path.join(repoDir, 'src', 'auth.ts'), 'export function login() { return true; }\n', 'utf8');
    await writeFile(path.join(repoDir, '.env'), 'LLMWIKI_COMPILER_MODE=llm\nLLMWIKI_LLM_PROVIDER=mock\n', 'utf8');

    await captureCli(['scan', '--repo', repoDir, '--out', scanDir], tempDir);
    await captureCli(['plan', '--scan', scanDir, '--out', planFile], tempDir);
    const { stdout } = await captureCli(['compile', '--repo', repoDir, '--scan', scanDir, '--plan', planFile, '--wiki', wikiDir], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.pages > 0, true);
    const moduleFile = await import('node:fs/promises').then(({ readdir }) => readdir(wikiDir)).then((files) => files.find((file) => file.startsWith('Module-'))!);
    const modulePage = await import('node:fs/promises').then(({ readFile }) => readFile(path.join(wikiDir, moduleFile), 'utf8'));
    assert.match(modulePage, /Generated by the mock LLM provider/);

    const deterministicWikiDir = path.join(tempDir, 'wiki-deterministic');
    await captureCli(['compile', '--repo', repoDir, '--scan', scanDir, '--plan', planFile, '--wiki', deterministicWikiDir], tempDir, { LLMWIKI_COMPILER_MODE: 'deterministic' });
    const deterministicPage = await readFile(path.join(deterministicWikiDir, moduleFile), 'utf8');
    assert.doesNotMatch(deterministicPage, /Generated by the mock LLM provider/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI run executes scan-plan-lint-compile and dry-run publish with pages target', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const repoDir = path.join(tempDir, 'repo');
  const scanDir = path.join(tempDir, 'scan');
  const planFile = path.join(tempDir, 'plan.json');
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(path.join(repoDir, 'src'), { recursive: true });
    await mkdir(path.join(repoDir, '.llmwiki'), { recursive: true });
    await writeFile(path.join(repoDir, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { test: 'node --test' } }), 'utf8');
    await writeFile(path.join(repoDir, 'src', 'index.ts'), 'export const value = 1;\n', 'utf8');
    await writeFile(path.join(repoDir, '.llmwiki', 'config.json'), JSON.stringify({
      publish: {
        target: 'github-pages',
        pages: { branch: 'site', path: 'docs', frontmatter: 'preserve' }
      }
    }), 'utf8');

    const { stdout } = await captureCli([
      'run',
      '--repo', repoDir,
      '--scan', scanDir,
      '--plan', planFile,
      '--wiki', wikiDir,
      '--publish',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.mode, 'bootstrap');
    assert.equal(summary.repoPath, repoDir);
    assert.equal(summary.scan.files > 0, true);
    assert.equal(summary.plan.pages > 0, true);
    assert.equal(summary.compile.pages > 0, true);
    assert.equal(summary.publish.status, 'dry-run');
    assert.equal(summary.publish.target, 'github-pages');
    assert.equal(summary.publish.branch, 'site');
    assert.equal(summary.publish.path, 'docs');
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI run blocks before compile when docs lint reports errors', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const repoDir = path.join(tempDir, 'repo');
  const scanDir = path.join(tempDir, 'scan');
  const planFile = path.join(tempDir, 'plan.json');
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(path.join(repoDir, 'src'), { recursive: true });
    await mkdir(path.join(repoDir, '.llmwiki'), { recursive: true });
    await writeFile(path.join(repoDir, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { test: 'node --test' } }), 'utf8');
    await writeFile(path.join(repoDir, 'README.md'), '# Docs\n\nSee [missing](docs/missing.md).\n', 'utf8');
    await writeFile(path.join(repoDir, 'src', 'index.ts'), 'export const value = 1;\n', 'utf8');
    await writeFile(path.join(repoDir, '.llmwiki', 'config.json'), JSON.stringify({
      lint: {
        broken_file_references: 'error'
      }
    }), 'utf8');

    const { stdout, exitCode } = await captureCliResult([
      'run',
      '--repo', repoDir,
      '--scan', scanDir,
      '--plan', planFile,
      '--wiki', wikiDir,
      '--publish',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(exitCode, 1);
    assert.equal(summary.status, 'blocked');
    assert.equal(summary.blockedStage, 'lint-docs');
    assert.ok(summary.docsLint.errors > 0);
    assert.deepEqual(summary.compile, { status: 'skipped', reason: 'docs-lint-errors' });
    assert.deepEqual(summary.lint, { status: 'skipped', reason: 'docs-lint-errors' });
    assert.deepEqual(summary.publish, { status: 'blocked', reason: 'docs-lint-errors' });
    await assert.rejects(access(wikiDir));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI run continues to compile when docs lint is warning-only', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const repoDir = path.join(tempDir, 'repo');
  const scanDir = path.join(tempDir, 'scan');
  const planFile = path.join(tempDir, 'plan.json');
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(path.join(repoDir, 'src'), { recursive: true });
    await mkdir(path.join(repoDir, '.llmwiki'), { recursive: true });
    await writeFile(path.join(repoDir, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { test: 'node --test' } }), 'utf8');
    await writeFile(path.join(repoDir, 'README.md'), '# Docs\n\nSee [missing](docs/missing.md).\n', 'utf8');
    await writeFile(path.join(repoDir, 'src', 'index.ts'), 'export const value = 1;\n', 'utf8');
    await writeFile(path.join(repoDir, '.llmwiki', 'config.json'), JSON.stringify({
      lint: {
        broken_file_references: 'warning'
      }
    }), 'utf8');

    const { stdout } = await captureCli([
      'run',
      '--repo', repoDir,
      '--scan', scanDir,
      '--plan', planFile,
      '--wiki', wikiDir
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.status, 'ok');
    assert.equal(summary.blockedStage, null);
    assert.equal(summary.docsLint.errors, 0);
    assert.ok(summary.docsLint.warnings > 0);
    assert.equal(summary.compile.pages > 0, true);
    assert.equal(summary.lint.errors, 0);
    assert.equal(summary.publish, null);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI run --publish blocks publish when wiki lint reports errors', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const repoDir = path.join(tempDir, 'repo');
  const scanDir = path.join(tempDir, 'scan');
  const planFile = path.join(tempDir, 'plan.json');
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(path.join(repoDir, 'src'), { recursive: true });
    await mkdir(path.join(repoDir, '.llmwiki'), { recursive: true });
    await mkdir(wikiDir, { recursive: true });
    await writeFile(path.join(repoDir, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { test: 'node --test' } }), 'utf8');
    await writeFile(path.join(repoDir, 'README.md'), '# Docs\n', 'utf8');
    await writeFile(path.join(repoDir, 'src', 'index.ts'), 'export const value = 1;\n', 'utf8');
    await writeFile(path.join(wikiDir, 'Bad.md'), 'token=12345678\n', 'utf8');

    const { stdout, exitCode } = await captureCliResult([
      'run',
      '--repo', repoDir,
      '--scan', scanDir,
      '--plan', planFile,
      '--wiki', wikiDir,
      '--publish',
      '--dry-run'
    ], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(exitCode, 1);
    assert.equal(summary.status, 'blocked');
    assert.equal(summary.blockedStage, 'lint');
    assert.ok(summary.lint.errors > 0);
    assert.deepEqual(summary.publish, { status: 'blocked', reason: 'wiki-lint-errors' });
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI lint prints graph-health findings to stderr and returns machine-readable JSON', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const scanDir = path.join(tempDir, 'scan');
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(scanDir, { recursive: true });
    await mkdir(wikiDir, { recursive: true });
    await writeFile(path.join(scanDir, 'manifest.json'), JSON.stringify({ commit: 'abc123', files: [] }), 'utf8');
    await writeRequiredPages(wikiDir);
    await writeFile(path.join(tempDir, 'graph.json'), JSON.stringify({
      schema_version: 1,
      nodes: [
        { id: 'page:Home.md', kind: 'page', path: 'Home.md', page_state: 'generated' },
        { id: 'page:Repository-Overview.md', kind: 'page', path: 'Repository-Overview.md', page_state: 'generated' },
        { id: 'source:src/index.ts', kind: 'source', path: 'src/index.ts' }
      ],
      edges: [
        { type: 'provenance', from: 'page:Repository-Overview.md', to: 'source:src/index.ts' }
      ]
    }), 'utf8');

    const { stdout, stderr } = await captureCli(['lint', '--wiki', wikiDir, '--scan', scanDir], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(Array.isArray(summary.graph_health.findings), true);
    assert.equal(summary.graph_health.findings.length, 1);
    assert.equal(summary.graph_health.findings[0].code, 'GRAPH001');
    assert.match(summary.graph_health.findings[0].message, /graph\.json/);
    assert.doesNotMatch(summary.graph_health.findings[0].message, /\.llmwiki\/graph\.json/);
    assert.match(stderr, /GRAPH001/);
    assert.match(stderr, /graph\.json/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('CLI search returns stable JSON results for local wiki pages', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-test-'));
  const wikiDir = path.join(tempDir, 'wiki');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeFile(path.join(wikiDir, 'Architecture.md'), `---
kind: "foundation"
page_state: "generated"
source_paths:
  - "src/compiler.ts"
---
# Architecture

Architecture covers compile and search flow.
`, 'utf8');
    await writeFile(path.join(wikiDir, 'Module-scanner-ts.md'), `---
kind: "module"
page_state: "generated"
source_paths:
  - "src/scanner.ts"
---
# Module scanner ts

Scanner builds repository manifests.
`, 'utf8');

    const { stdout } = await captureCli(['search', 'scanner', '--wiki', wikiDir, '--json'], tempDir);
    const summary = JSON.parse(stdout);

    assert.equal(summary.query, 'scanner');
    assert.equal(summary.results[0].pagePath, 'Module-scanner-ts.md');
    assert.deepEqual(summary.results[0].sourcePaths, ['src/scanner.ts']);
    assert.equal(summary.index.pages, 2);

    const flagFirst = await captureCli(['search', '--json', 'scanner', '--wiki', wikiDir], tempDir);
    assert.deepEqual(JSON.parse(flagFirst.stdout), summary);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});


test('CLI query, path, and explain expose stable JSON over local wiki artifacts', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'repo-wiki-cli-query-test-'));
  const wikiDir = path.join(tempDir, 'wiki');
  const graphPath = path.join(tempDir, 'graph.json');

  try {
    await mkdir(wikiDir, { recursive: true });
    await writeFile(path.join(wikiDir, 'Architecture.md'), `---
kind: "foundation"
page_state: "generated"
source_paths:
  - "src/compiler.ts"
---
# Architecture

Architecture covers compile and query flow.
`, 'utf8');
    await writeFile(path.join(wikiDir, 'Module-compiler-ts.md'), `---
kind: "module"
page_state: "generated"
source_paths:
  - "src/compiler.ts"
---
# Module compiler ts

Compiler writes generated wiki pages from source cards.
`, 'utf8');
    await writeFile(graphPath, JSON.stringify({
      schema_version: 1,
      nodes: [
        { id: 'page:Architecture.md', kind: 'page', path: 'Architecture.md', page_state: 'generated' },
        { id: 'page:Module-compiler-ts.md', kind: 'page', path: 'Module-compiler-ts.md', page_state: 'generated' },
        { id: 'source:src/compiler.ts', kind: 'source', path: 'src/compiler.ts' }
      ],
      edges: [
        { type: 'wiki_link', from: 'page:Architecture.md', to: 'page:Module-compiler-ts.md' },
        { type: 'provenance', from: 'page:Module-compiler-ts.md', to: 'source:src/compiler.ts' }
      ]
    }), 'utf8');

    const query = JSON.parse((await captureCli(['query', 'compiler pages', '--wiki', wikiDir, '--graph', graphPath, '--json'], tempDir)).stdout);
    assert.equal(query.question, 'compiler pages');
    assert.equal(query.evidence.some((item: any) => item.ref === 'src/compiler.ts'), true);

    const traversal = JSON.parse((await captureCli(['path', 'Architecture.md', 'src/compiler.ts', '--wiki', wikiDir, '--graph', graphPath, '--json'], tempDir)).stdout);
    assert.equal(traversal.found, true);
    assert.deepEqual(traversal.edges.map((edge: any) => edge.type), ['wiki_link', 'provenance']);

    const explain = JSON.parse((await captureCli(['explain', 'Module-compiler-ts.md', '--wiki', wikiDir, '--graph', graphPath, '--json'], tempDir)).stdout);
    assert.equal(explain.found, true);
    assert.equal(explain.page.pagePath, 'Module-compiler-ts.md');
    assert.deepEqual(explain.evidence.map((item: any) => item.ref), ['src/compiler.ts']);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
