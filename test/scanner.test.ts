import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { scanRepository } from '../src/scanner.js';
import { selectFiles, walkFiles } from '../src/utils/fs.js';
import { createBootstrapPlan } from '../src/planner.js';
import { compileWiki } from '../src/compiler.js';
import { applyFrontmatterPolicy } from '../src/frontmatter.js';

const execFileAsync = promisify(execFile);

async function git(cwd: string, ...args: string[]) {
  const config = ['user.name=Test User', 'user.email=test@example.com', 'commit.gpgsign=false', 'protocol.file.allow=always'];
  const { stdout } = await execFileAsync('git', [...config.flatMap((entry) => ['-c', entry]), ...args], { cwd });
  return stdout.trim();
}

async function writeFiles(dir: string, files: Record<string, string>) {
  for (const [file, content] of Object.entries(files)) {
    await fs.mkdir(path.dirname(path.join(dir, file)), { recursive: true });
    await fs.writeFile(path.join(dir, file), content, 'utf8');
  }
}

async function commitAll(repo: string) {
  await git(repo, 'add', '--all', '--force');
  await git(repo, 'commit', '--quiet', '--message', 'Change files');
}

/** Creates a parent folder with a committed repository in `repo` and a scan folder outside of it. */
async function makeGitRepo(files: Record<string, string>) {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-git-scan-test-'));
  const repo = path.join(parent, 'repo');
  await writeFiles(repo, files);
  await git(repo, 'init', '--quiet');
  await commitAll(repo);
  const scan = async (options: { headRef?: string; repoPath?: string } = {}) => (await scanRepository({
    mode: 'bootstrap',
    repoPath: repo,
    outDir: path.join(parent, 'scan'),
    ...options
  })).manifest;
  return { parent, repo, scan };
}

const scannedPaths = (manifest: { files: Array<{ path: string }> }) => manifest.files.map((file) => file.path);

async function makeTempRepo() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-test-'));
  await fs.mkdir(path.join(dir, 'src'), { recursive: true });
  await fs.mkdir(path.join(dir, 'src', '__tests__'), { recursive: true });
  await fs.mkdir(path.join(dir, 'test'), { recursive: true });
  await fs.mkdir(path.join(dir, 'tests'), { recursive: true });
  await fs.writeFile(path.join(dir, 'package.json'), JSON.stringify({ name: 'fixture-repo', scripts: { build: 'node build.js', test: 'node --test' } }, null, 2));
  await fs.writeFile(path.join(dir, '.env.example'), 'EXAMPLE_MODE=on\n');
  await fs.writeFile(path.join(dir, 'Dockerfile'), 'ARG DOCKER_MODE\nENV DOCKER_HOST=localhost DOCKER_PORT=8080 DOCKER_PATH=/app\n');
  await fs.writeFile(path.join(dir, 'config.yml'), 'env_var: CONFIG_MODE\nHTTP_PORT: 3000\n');
  await fs.writeFile(path.join(dir, 'src', 'utils.js'), 'export function value() { return 42; }\n');
  await fs.writeFile(path.join(dir, 'src', 'index.js'), "import express from 'express';\nimport fs from 'node:fs';\nimport { value } from './utils.js';\n\nconst app = express();\nexport const router = express.Router();\n\napp.get('/health', healthCheck);\nrouter.post('/users', createUser);\n\nexport function hello() {\n  return fs.existsSync('.') && value() === 42 && Boolean(process.env.PORT) && process.env['APP_MODE'] !== 'off';\n}\n\nfunction healthCheck(_req, res) {\n  return res.json({ ok: true, mode: process.env.APP_MODE });\n}\n\nconst createUser = (_req, res) => {\n  return res.json({ created: true });\n};\n");
  await fs.writeFile(path.join(dir, 'src', 'math.js'), 'export function add(left, right) { return left + right; }\n');
  await fs.writeFile(path.join(dir, 'src', 'math.test.js'), "import test from 'node:test';\nimport assert from 'node:assert/strict';\n\ntest('add', () => {\n  assert.equal(1 + 1, 2);\n});\n");
  await fs.writeFile(path.join(dir, 'src', '__tests__', 'utils.test.js'), "import test from 'node:test';\nimport assert from 'node:assert/strict';\n\ntest('value', () => {\n  assert.ok(true);\n});\n");
  await fs.writeFile(path.join(dir, 'test', 'index.test.js'), "import test from 'node:test';\nimport { hello } from '../src/index.js';\n\ntest('ok', () => {\n  hello();\n});\n");
  await fs.writeFile(path.join(dir, 'tests', 'math.spec.js'), "import test from 'node:test';\nimport assert from 'node:assert/strict';\n\ntest('spec', () => {\n  assert.ok(true);\n});\n");
  return dir;
}

test('scanRepository creates a manifest and source cards', async () => {
  const repo = await makeTempRepo();

  try {
    const out = path.join(repo, '.llmwiki', 'run');

    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: out
    });

    assert.equal(result.summary.files, 11);
    assert.equal(result.manifest.totals.languages.JavaScript, 7);
    assert.equal(result.manifest.totals.languages.JSON, 1);
    assert.ok(result.manifest.files.some((file) => file.path === 'src/index.js'));

    assert.deepEqual(result.manifest.analysis.package_scripts, [
      {
        path: 'package.json',
        name: 'fixture-repo',
        scripts: {
          build: 'node build.js',
          test: 'node --test'
        },
        script_sources: [
          { name: 'build', line: 4 },
          { name: 'test', line: 5 }
        ]
      }
    ]);

    assert.deepEqual(result.manifest.analysis.dependency_graph.edges, [
      { from: 'src/index.js', to: 'package:express', specifier: 'express' },
      { from: 'src/index.js', to: 'src/utils.js', specifier: './utils.js' },
      { from: 'test/index.test.js', to: 'src/index.js', specifier: '../src/index.js' }
    ]);
    assert.deepEqual(result.manifest.analysis.dependency_graph.summary, {
      edges: 3,
      importers: 2,
      imported_files: 2,
      imported_packages: 1
    });

    assert.deepEqual(result.manifest.analysis.test_to_source.mappings, [
      {
        test: 'src/__tests__/utils.test.js',
        sources: ['src/utils.js'],
        heuristics: ['filename_affinity']
      },
      {
        test: 'src/math.test.js',
        sources: ['src/math.js'],
        heuristics: ['filename_affinity']
      },
      {
        test: 'test/index.test.js',
        sources: ['src/index.js'],
        heuristics: ['filename_affinity', 'imports']
      },
      {
        test: 'tests/math.spec.js',
        sources: ['src/math.js'],
        heuristics: ['filename_affinity']
      }
    ]);

    const indexCard = result.manifest.files.find((file) => file.path === 'src/index.js');
    assert.ok(indexCard);
    assert.deepEqual(indexCard.exported_symbols, [
      { name: 'hello', kind: 'function' },
      { name: 'router', kind: 'const' }
    ]);
    assert.deepEqual(indexCard.environment_variables, ['APP_MODE', 'PORT']);
    const envExampleCard = result.manifest.files.find((file) => file.path === '.env.example');
    assert.ok(envExampleCard);
    assert.deepEqual(envExampleCard.environment_variables, ['EXAMPLE_MODE']);
    const dockerfileCard = result.manifest.files.find((file) => file.path === 'Dockerfile');
    assert.ok(dockerfileCard);
    assert.deepEqual(dockerfileCard.environment_variables, ['DOCKER_HOST', 'DOCKER_MODE', 'DOCKER_PATH', 'DOCKER_PORT']);
    const configCard = result.manifest.files.find((file) => file.path === 'config.yml');
    assert.ok(configCard);
    assert.deepEqual(configCard.environment_variables, ['CONFIG_MODE']);
    assert.deepEqual(indexCard.route_surfaces, [
      {
        kind: 'http-route',
        framework: 'express',
        target: 'app',
        methods: ['GET'],
        path: '/health',
        handler: 'healthCheck'
      },
      {
        kind: 'http-route',
        framework: 'express',
        target: 'router',
        methods: ['POST'],
        path: '/users',
        handler: 'createUser'
      }
    ]);
    assert.ok(indexCard.runtime_hints.includes('environment-variable'));
    assert.ok(indexCard.runtime_hints.includes('http-route'));
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository keeps routes from test files out of the scan result and the API page', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-test-routes-'));

  try {
    await fs.mkdir(path.join(repo, 'src'), { recursive: true });
    await fs.mkdir(path.join(repo, 'test'), { recursive: true });
    await fs.writeFile(path.join(repo, 'src', 'index.js'), "app.get('/from-source', handler);\n");
    await fs.writeFile(path.join(repo, 'test', 'index.test.js'), "app.get('/from-test', handler);\n");

    const out = path.join(repo, '.llmwiki', 'run');
    const planFile = path.join(repo, '.llmwiki', 'plan.json');
    const wikiDir = path.join(repo, '.llmwiki', 'wiki');
    const { manifest } = await scanRepository({ mode: 'bootstrap', repoPath: repo, outDir: out });
    assert.deepEqual(manifest.files.flatMap((file) => file.route_surfaces.map((route) => route.path)), ['/from-source']);
    const testCard = manifest.files.find((file) => file.path === 'test/index.test.js');
    assert.ok(testCard);
    assert.equal(testCard.runtime_hints.includes('http-route'), false);
    assert.equal(testCard.reasons.includes('api-surface'), false);

    await createBootstrapPlan({ scanDir: out, outFile: planFile });
    await compileWiki({ scanDir: out, planFile, wikiDir });
    const apiPage = await fs.readFile(path.join(wikiDir, 'API-HTTP-Routes.md'), 'utf8');
    assert.ok(apiPage.includes('/from-source'));
    assert.equal(apiPage.includes('/from-test'), false);
    assert.equal(apiPage.includes('test/index.test.js'), false);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository hashes files even when content is skipped', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-large-hash-test-'));

  try {
    await fs.mkdir(path.join(repo, 'fixtures'), { recursive: true });
    const largeContent = `${'x'.repeat(512_001)}\n`;
    const binaryContent = Buffer.from([0, 1, 2, 3, 4, 5]);
    await fs.writeFile(path.join(repo, 'fixtures', 'empty.txt'), '', 'utf8');
    await fs.writeFile(path.join(repo, 'fixtures', 'large.txt'), largeContent, 'utf8');
    await fs.writeFile(path.join(repo, 'fixtures', 'image.png'), binaryContent);

    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: path.join(repo, '.llmwiki', 'run')
    });

    const emptyCard = result.manifest.files.find((file) => file.path === 'fixtures/empty.txt');
    assert.ok(emptyCard);
    assert.equal(emptyCard.skipped_content, false);
    assert.equal(emptyCard.lines, 0);
    assert.equal(emptyCard.sha256, crypto.createHash('sha256').update('').digest('hex'));

    const largeCard = result.manifest.files.find((file) => file.path === 'fixtures/large.txt');
    assert.ok(largeCard);
    assert.equal(largeCard.skipped_content, true);
    assert.equal(largeCard.sha256, crypto.createHash('sha256').update(largeContent).digest('hex'));

    const binaryCard = result.manifest.files.find((file) => file.path === 'fixtures/image.png');
    assert.ok(binaryCard);
    assert.equal(binaryCard.skipped_content, true);
    assert.equal(binaryCard.sha256, crypto.createHash('sha256').update(binaryContent).digest('hex'));
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository records optional source ranges for package scripts and CI workflow commands', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-source-ranges-test-'));

  try {
    await fs.mkdir(path.join(repo, '.github', 'workflows'), { recursive: true });
    await fs.writeFile(path.join(repo, 'package.json'), `{
  "name": "fixture-repo",
  "scripts": {
    "build": "node build.js",
    "test": "node --test"
  }
}
`, 'utf8');
    await fs.writeFile(path.join(repo, '.github', 'workflows', 'ci.yml'), `name: CI
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: npm ci
      - run: |-
          npm run test \\
            -- --watch=false
`, 'utf8');

    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: path.join(repo, '.llmwiki', 'run')
    });

    const packageCard = result.manifest.files.find((file) => file.path === 'package.json');
    assert.ok(packageCard);
    assert.deepEqual(packageCard.package_script_sources, [
      { name: 'build', line: 4 },
      { name: 'test', line: 5 }
    ]);

    const ciCard = result.manifest.files.find((file) => file.path === '.github/workflows/ci.yml');
    assert.ok(ciCard);
    assert.deepEqual(ciCard.ci_workflow_command_sources, [
      { command: 'npm ci', line: 6 },
      { command: 'npm run test -- --watch=false', line: 8, end_line: 9 }
    ]);

    assert.deepEqual(result.manifest.analysis.package_scripts, [
      {
        path: 'package.json',
        name: 'fixture-repo',
        scripts: {
          build: 'node build.js',
          test: 'node --test'
        },
        script_sources: [
          { name: 'build', line: 4 },
          { name: 'test', line: 5 }
        ]
      }
    ]);
    assert.deepEqual(result.manifest.analysis.ci_workflow_command_sources, [
      { path: '.github/workflows/ci.yml', command: 'npm ci', line: 6 },
      { path: '.github/workflows/ci.yml', command: 'npm run test -- --watch=false', line: 8, end_line: 9 }
    ]);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository extracts migration and ORM model metadata without leaking file bodies', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-data-model-test-'));

  try {
    await fs.mkdir(path.join(repo, 'prisma', 'migrations', '20240101120000_init'), { recursive: true });
    await fs.mkdir(path.join(repo, 'src', 'models'), { recursive: true });
    await fs.writeFile(path.join(repo, 'package.json'), JSON.stringify({ name: 'fixture-repo' }, null, 2));
    await fs.writeFile(path.join(repo, 'prisma', 'schema.prisma'), `
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id Int @id
}

model AuditLog {
  id Int @id
}
`, 'utf8');
    await fs.writeFile(path.join(repo, 'prisma', 'migrations', '20240101120000_init', 'migration.sql'), 'CREATE TABLE users(id int);\n', 'utf8');
    await fs.writeFile(path.join(repo, 'src', 'models', 'account.ts'), `
import { Entity } from 'typeorm';
import { Model } from 'sequelize';
@Entity()
export class AccountEntity {}
export class Session extends Model {}
`, 'utf8');

    const out = path.join(repo, '.llmwiki', 'run');
    const result = await scanRepository({ mode: 'bootstrap', repoPath: repo, outDir: out });

    const migrationCard = result.manifest.files.find((file) => file.path === 'prisma/migrations/20240101120000_init/migration.sql');
    assert.ok(migrationCard);
    assert.deepEqual(migrationCard.migration_surfaces, [
      { kind: 'prisma-migration', id: '20240101120000', name: 'init' }
    ]);
    assert.ok(migrationCard.runtime_hints.includes('database-migration'));
    assert.ok(migrationCard.runtime_hints.includes('data-model'));

    const schemaCard = result.manifest.files.find((file) => file.path === 'prisma/schema.prisma');
    assert.ok(schemaCard);
    assert.deepEqual(schemaCard.model_surfaces, [
      { name: 'AuditLog', kind: 'model', framework: 'prisma' },
      { name: 'User', kind: 'model', framework: 'prisma' }
    ]);
    assert.ok(schemaCard.runtime_hints.includes('orm-model'));

    const modelCard = result.manifest.files.find((file) => file.path === 'src/models/account.ts');
    assert.ok(modelCard);
    assert.ok(modelCard.model_surfaces.some((entry) => entry.name === 'AccountEntity' && entry.framework === 'typeorm'));
    assert.ok(modelCard.model_surfaces.some((entry) => entry.name === 'Session' && entry.framework === 'sequelize'));
    assert.ok(modelCard.reasons.includes('data-model'));

    assert.equal(JSON.stringify(result.manifest).includes('DATABASE_URL'), false);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository adds dependency edges for imports in .mts and .cts files', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-mts-cts-test-'));

  try {
    await fs.mkdir(path.join(repo, 'src'), { recursive: true });
    await fs.writeFile(path.join(repo, 'src', 'a.mts'), "import { b } from './b.mjs';\nexport const a = b;\n");
    await fs.writeFile(path.join(repo, 'src', 'b.mts'), 'export const b = 1;\n');
    await fs.writeFile(path.join(repo, 'src', 'c.cts'), "import { d } from './d.cjs';\nexport const c = d;\n");
    await fs.writeFile(path.join(repo, 'src', 'd.cts'), 'export const d = 1;\n');

    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: path.join(repo, '.llmwiki', 'run')
    });

    assert.deepEqual(result.manifest.analysis.dependency_graph.edges, [
      { from: 'src/a.mts', to: 'src/b.mts', specifier: './b.mjs' },
      { from: 'src/c.cts', to: 'src/d.cts', specifier: './d.cjs' }
    ]);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository extracts deterministic Python imports and symbols', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-python-test-'));

  try {
    await fs.mkdir(path.join(repo, 'src'), { recursive: true });
    await fs.writeFile(path.join(repo, 'src', 'app.py'), `import os
from collections import defaultdict

SETTING = "prod"

class Service:
    pass

def helper():
    return True

async def run_job():
    return None
`, 'utf8');

    const out = path.join(repo, '.llmwiki', 'run');
    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: out
    });

    assert.equal(result.manifest.totals.languages.Python, 1);
    const pythonCard = result.manifest.files.find((file) => file.path === 'src/app.py');
    assert.ok(pythonCard);
    assert.deepEqual(pythonCard.imports, ['collections', 'os']);
    assert.deepEqual(pythonCard.symbols, ['SETTING', 'Service', 'helper', 'run_job']);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository extracts deterministic Ruby imports and symbols', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-ruby-test-'));

  try {
    await fs.mkdir(path.join(repo, 'lib'), { recursive: true });
    await fs.writeFile(path.join(repo, 'lib', 'scanner.rb'), `require 'json'
require_relative './support/helpers'

module RepoWiki
  VERSION = "1.0.0"

  class Scanner
    def run
      true
    end

    def self.build
      new
    end
  end
end
`, 'utf8');

    const out = path.join(repo, '.llmwiki', 'run');
    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: out
    });

    assert.equal(result.manifest.totals.languages.Ruby, 1);
    const rubyCard = result.manifest.files.find((file) => file.path === 'lib/scanner.rb');
    assert.ok(rubyCard);
    assert.deepEqual(rubyCard.imports, ['./support/helpers', 'json']);
    assert.deepEqual(rubyCard.symbols, [
      'RepoWiki',
      'RepoWiki::Scanner',
      'RepoWiki::Scanner#run',
      'RepoWiki::Scanner.build',
      'RepoWiki::VERSION'
    ]);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository redacts secret-bearing compiler config fields from manifest', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-secret-config-'));
  try {
    await fs.mkdir(path.join(repo, '.llmwiki'), { recursive: true });
    await fs.writeFile(path.join(repo, '.llmwiki', 'config.json'), JSON.stringify({
      compiler: {
        mode: 'llm',
        llm: {
          apiKey: 'plain-secret-key',
          api_key: 'snake-secret-key',
          provider_token: 'provider-secret-token',
          secret_key: 'provider-secret-key',
          tokenizer: 'safe-tokenizer-name',
          credential_type: 'bearer',
          secret_sauce: 'documentation-only-label',
          api_key_env: 'SAFE_ENV_NAME',
          apiKeyEnv: 'SAFE_CAMEL_ENV_NAME',
          model: 'safe-model-name'
        }
      }
    }), 'utf8');
    await fs.writeFile(path.join(repo, 'README.md'), '# Demo\n', 'utf8');

    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: path.join(repo, '.llmwiki', 'run')
    });

    assert.equal(result.manifest.config.compiler.llm.apiKey, '[REDACTED]');
    assert.equal(result.manifest.config.compiler.llm.api_key, '[REDACTED]');
    assert.equal(result.manifest.config.compiler.llm.provider_token, '[REDACTED]');
    assert.equal(result.manifest.config.compiler.llm.secret_key, '[REDACTED]');
    assert.equal(result.manifest.config.compiler.llm.tokenizer, 'safe-tokenizer-name');
    assert.equal(result.manifest.config.compiler.llm.credential_type, 'bearer');
    assert.equal(result.manifest.config.compiler.llm.secret_sauce, 'documentation-only-label');
    assert.equal(result.manifest.config.compiler.llm.api_key_env, 'SAFE_ENV_NAME');
    assert.equal(result.manifest.config.compiler.llm.apiKeyEnv, 'SAFE_CAMEL_ENV_NAME');
    assert.equal(result.manifest.config.compiler.llm.model, 'safe-model-name');
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository honors config source excludes when walking files', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-source-exclude-test-'));

  try {
    await fs.mkdir(path.join(repo, '.llmwiki'), { recursive: true });
    await fs.mkdir(path.join(repo, 'src'), { recursive: true });
    await fs.mkdir(path.join(repo, 'tmp', 'scratch'), { recursive: true });
    await fs.writeFile(path.join(repo, '.llmwiki', 'config.json'), JSON.stringify({
      source: {
        exclude: ['tmp/**']
      }
    }, null, 2), 'utf8');
    await fs.writeFile(path.join(repo, 'src', 'index.js'), 'export const ok = true;\n', 'utf8');
    await fs.writeFile(path.join(repo, 'tmp', 'scratch', 'package.json'), JSON.stringify({ name: 'nested' }, null, 2), 'utf8');
    await fs.writeFile(path.join(repo, 'tmpfile.js'), 'export const sibling = true;\n', 'utf8');

    const out = path.join(repo, '.llmwiki', 'run');
    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: out
    });

    assert.ok(result.manifest.files.some((file) => file.path === 'src/index.js'));
    assert.ok(result.manifest.files.some((file) => file.path === 'tmpfile.js'));
    assert.equal(result.manifest.files.some((file) => file.path === 'tmp/scratch/package.json'), false);
    assert.deepEqual(result.manifest.config.source.exclude, ['tmp/**']);
    assert.ok(result.manifest.config.source.effective_exclude.includes('node_modules'));
    assert.ok(result.manifest.config.source.effective_exclude.includes('tmp/**'));
    assert.deepEqual(result.manifest.config.source.suppressed_nested_repositories, []);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository excludes top-level tmp scratch files by default without dropping nested tmp paths', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-default-tmp-exclude-test-'));

  try {
    await fs.mkdir(path.join(repo, 'src'), { recursive: true });
    await fs.mkdir(path.join(repo, 'tmp', 'scratch'), { recursive: true });
    await fs.mkdir(path.join(repo, 'packages', 'worker', 'tmp'), { recursive: true });
    await fs.writeFile(path.join(repo, 'src', 'index.js'), 'export const ok = true;\n', 'utf8');
    await fs.writeFile(path.join(repo, 'tmp', 'scratch', 'notes.md'), '# local review notes\n', 'utf8');
    await fs.writeFile(path.join(repo, 'tmpfile.js'), 'export const sibling = true;\n', 'utf8');
    await fs.writeFile(path.join(repo, 'packages', 'worker', 'tmp', 'fixture.js'), 'export const fixture = true;\n', 'utf8');

    const out = path.join(repo, '.llmwiki', 'run');
    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: out
    });

    assert.ok(result.manifest.files.some((file) => file.path === 'src/index.js'));
    assert.ok(result.manifest.files.some((file) => file.path === 'tmpfile.js'));
    assert.ok(result.manifest.files.some((file) => file.path === 'packages/worker/tmp/fixture.js'));
    assert.equal(result.manifest.files.some((file) => file.path === 'tmp/scratch/notes.md'), false);
    assert.ok(result.manifest.config.source.effective_exclude.includes('tmp/**'));
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('walkFiles preserves explicit exclude override semantics', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-walk-override-test-'));

  try {
    await fs.mkdir(path.join(repo, 'node_modules', 'kept'), { recursive: true });
    await fs.mkdir(path.join(repo, 'tmp'), { recursive: true });
    await fs.writeFile(path.join(repo, 'node_modules', 'kept', 'index.js'), 'module.exports = 1;\n', 'utf8');
    await fs.writeFile(path.join(repo, 'tmp', 'ignored.js'), 'export const ignored = true;\n', 'utf8');

    const files = await walkFiles(repo, { exclude: ['tmp/**'] });

    assert.ok(files.some((file) => file.relative === 'node_modules/kept/index.js'));
    assert.equal(files.some((file) => file.relative === 'tmp/ignored.js'), false);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository suppresses nested repository worktree noise', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-nested-repo-test-'));

  try {
    await fs.mkdir(path.join(repo, 'src'), { recursive: true });
    await fs.mkdir(path.join(repo, 'worktrees', 'nested', '.github', 'workflows'), { recursive: true });
    await fs.writeFile(path.join(repo, 'src', 'index.js'), 'export const app = 1;\n', 'utf8');
    await fs.writeFile(path.join(repo, 'worktrees', 'nested', '.git'), 'gitdir: /tmp/worktrees/nested\n', 'utf8');
    await fs.writeFile(path.join(repo, 'worktrees', 'nested', 'package.json'), JSON.stringify({ name: 'nested-worktree' }, null, 2), 'utf8');
    await fs.writeFile(path.join(repo, 'worktrees', 'nested', '.github', 'workflows', 'ci.yml'), 'name: nested-ci\n', 'utf8');

    const out = path.join(repo, '.llmwiki', 'run');
    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: out
    });

    assert.ok(result.manifest.files.some((file) => file.path === 'src/index.js'));
    assert.equal(result.manifest.files.some((file) => file.path.startsWith('worktrees/nested/')), false);
    assert.equal((result.manifest.analysis.package_scripts || []).some((entry) => entry.path.startsWith('worktrees/nested/')), false);
    assert.equal((result.manifest.analysis.ci_workflow_commands || []).length, 0);
    assert.deepEqual(result.manifest.config.source.suppressed_nested_repositories, ['worktrees/nested']);

    const planFile = path.join(repo, '.llmwiki', 'plan.json');
    const wikiDir = path.join(repo, '.llmwiki', 'wiki');
    await createBootstrapPlan({ scanDir: out, outFile: planFile });
    await compileWiki({ scanDir: out, planFile, wikiDir });

    const buildTestAndRun = await fs.readFile(path.join(wikiDir, 'Build-Test-and-Run.md'), 'utf8');
    assert.equal(buildTestAndRun.includes('worktrees/nested/package.json'), false);
    assert.equal(buildTestAndRun.includes('worktrees/nested/.github/workflows/ci.yml'), false);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('walkFiles suppresses nested repositories marked by .git symlinks', async (t) => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-nested-repo-symlink-test-'));

  try {
    await fs.mkdir(path.join(repo, 'vendor', 'submodule'), { recursive: true });
    await fs.writeFile(path.join(repo, 'vendor', 'submodule', 'package.json'), JSON.stringify({ name: 'submodule' }, null, 2), 'utf8');

    try {
      await fs.symlink('../.git/modules/submodule', path.join(repo, 'vendor', 'submodule', '.git'));
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'EPERM') {
        t.skip('symlink creation is not permitted on this platform');
        return;
      }
      throw error;
    }

    const files = await walkFiles(repo, { suppressNestedRepositories: true });

    assert.equal(files.some((file) => file.relative === 'vendor/submodule/package.json'), false);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository can include nested repository content when configured', async () => {
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-nested-repo-optout-test-'));

  try {
    await fs.mkdir(path.join(repo, '.llmwiki'), { recursive: true });
    await fs.mkdir(path.join(repo, 'vendor', 'submodule'), { recursive: true });
    await fs.writeFile(path.join(repo, '.llmwiki', 'config.json'), JSON.stringify({
      source: {
        suppress_nested_repositories: false
      }
    }, null, 2), 'utf8');
    await fs.writeFile(path.join(repo, 'vendor', 'submodule', '.git'), 'gitdir: ../.git/modules/submodule\n', 'utf8');
    await fs.writeFile(path.join(repo, 'vendor', 'submodule', 'package.json'), JSON.stringify({ name: 'submodule' }, null, 2), 'utf8');

    const result = await scanRepository({
      mode: 'bootstrap',
      repoPath: repo,
      outDir: path.join(repo, '.llmwiki', 'run')
    });

    assert.ok(result.manifest.files.some((file) => file.path === 'vendor/submodule/package.json'));
    assert.equal(result.manifest.config.source.suppress_nested_repositories, false);
    assert.deepEqual(result.manifest.config.source.suppressed_nested_repositories, []);
  } finally {
    await fs.rm(repo, { recursive: true, force: true });
  }
});

test('scanRepository does not scan ignored and untracked files in a Git repository', async () => {
  const { parent, repo, scan } = await makeGitRepo({ '.gitignore': 'ignored.ts\n', ' first.ts': 'export {};\n', 'src/a.ts': 'export {};\n' });

  try {
    await writeFiles(repo, { HEAD: 'text\n', 'ignored.ts': 'export {};\n', 'untracked.ts': 'export {};\n', 'nested/.git': 'gitdir: elsewhere\n', 'nested/b.ts': 'export {};\n' });

    const manifest = await scan();

    assert.deepEqual(scannedPaths(manifest).sort(), [' first.ts', '.gitignore', 'src/a.ts']);
    assert.equal('dirty' in manifest, false);
    assert.deepEqual(manifest.config.source.suppressed_nested_repositories, []);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository skips tracked files that are excluded, linked or deleted', async () => {
  const { parent, repo, scan } = await makeGitRepo({
    'src/a.ts': 'export {};\n',
    'dist/out.js': 'export {};\n',
    'packages/app/node_modules/dep/index.js': 'export {};\n',
    'custom/b.ts': 'export {};\n',
    '.llmwiki/config.json': JSON.stringify({ source: { exclude: ['.llmwiki/config.json', 'custom/**'] } }),
    'deleted.ts': 'export {};\n',
    'linked-folder/sub/c.ts': 'export {};\n',
    'now-a-file/d.ts': 'export {};\n'
  });

  try {
    await fs.symlink('src/a.ts', path.join(repo, 'link.ts'));
    await commitAll(repo);
    await fs.rm(path.join(repo, 'deleted.ts'));
    await fs.rename(path.join(repo, 'linked-folder'), path.join(parent, 'outside'));
    await fs.symlink(path.join(parent, 'outside'), path.join(repo, 'linked-folder'));
    await fs.rm(path.join(repo, 'now-a-file'), { recursive: true });
    await fs.writeFile(path.join(repo, 'now-a-file'), 'text\n');

    assert.deepEqual(scannedPaths(await scan()), ['src/a.ts']);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('selectFiles reports a path that it cannot check', async () => {
  await assert.rejects(selectFiles(os.tmpdir(), ['a'.repeat(5000)], []), { code: 'ENAMETOOLONG' });
});

test('scanRepository scans a file with a merge conflict once and marks the output as dirty', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export const a = 0;\n' });

  try {
    await git(repo, 'checkout', '--quiet', '-b', 'other');
    await writeFiles(repo, { 'src/a.ts': 'export const a = 1;\n' });
    await commitAll(repo);
    await git(repo, 'checkout', '--quiet', '-');
    await writeFiles(repo, { 'src/a.ts': 'export const a = 2;\n' });
    await commitAll(repo);
    await assert.rejects(git(repo, 'merge', 'other'));

    const manifest = await scan();

    assert.deepEqual(scannedPaths(manifest), ['src/a.ts']);
    assert.equal(manifest.dirty, true);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository marks a tracked file with uncommitted changes in the manifest, the pages and the provenance block', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export const a = 1;\n' });
  const scanDir = path.join(parent, 'scan');
  const planFile = path.join(parent, 'plan.json');
  const wikiDir = path.join(parent, 'wiki');
  const compilePages = async () => {
    await createBootstrapPlan({ scanDir, outFile: planFile });
    await compileWiki({ scanDir, planFile, wikiDir });
    return Promise.all(['Home.md', 'Architecture.md'].map((page) => fs.readFile(path.join(wikiDir, page), 'utf8')));
  };

  try {
    await writeFiles(repo, { 'src/a.ts': 'export const a = 2;\n' });
    assert.equal((await scan()).dirty, true);
    for (const page of await compilePages()) {
      assert.match(page, /^source_dirty: true$/m);
      assert.match(applyFrontmatterPolicy(page, 'provenance'), /^> \*\*Uncommitted changes:\*\* /m);
    }

    await git(repo, 'checkout', '--quiet', '--', 'src/a.ts');
    assert.equal('dirty' in await scan(), false);
    for (const page of await compilePages()) {
      assert.doesNotMatch(page, /source_dirty/);
      assert.doesNotMatch(applyFrontmatterPolicy(page, 'provenance'), /Uncommitted changes/);
    }
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository does not mark a clean checkout or a change in an excluded tracked file as dirty', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n', 'dist/out.js': 'export {};\n', 'packages/app/b.ts': 'export {};\n' });

  try {
    assert.equal('dirty' in await scan(), false);

    await writeFiles(repo, { 'dist/out.js': 'export const changed = 1;\n' });
    assert.equal('dirty' in await scan(), false);

    await writeFiles(repo, { 'src/a.ts': 'export const changed = 1;\n' });
    assert.equal('dirty' in await scan({ repoPath: path.join(repo, 'packages', 'app') }), false);
    assert.equal((await scan()).dirty, true);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository marks a change, a new commit or a restored change during the scan as dirty', async () => {
  const originalPath = process.env.PATH;
  const realGit = (await execFileAsync('which', ['git'])).stdout.trim();
  const early = 'export const early = 1;\n';
  const change = 'echo "export const late = 1;" >> src/a.ts';
  // The scan reads the remote after the first check for changes and before the files.
  const beforeRead = '[ "$1" = config ]';
  const afterRead = 'ls ../scan/cards/*.json >/dev/null 2>&1';
  const commitChange = `${change}; "${realGit}" -c user.name=Test -c user.email=test@example.com -c commit.gpgsign=false commit --quiet --all --message Late`;

  for (const { content, when, action } of [
    { content: early, when: beforeRead, action: change },
    { content: early, when: beforeRead, action: commitChange },
    { content: early, when: '[ "$1" = ls-files ]', action: `"${realGit}" "$@"; ${commitChange}; exit 0` },
    { content: `${early}export const late = 1;\n`, when: afterRead, action: `"${realGit}" checkout --quiet -- src/a.ts` }
  ]) {
    const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': early });
    try {
      const commit = await git(repo, 'rev-parse', 'HEAD');
      await writeFiles(repo, { 'src/a.ts': content });
      await writeFiles(parent, { 'bin/git': `#!/bin/sh\nif ${when}; then ${action}; fi\nexec "${realGit}" "$@"\n` });
      await fs.chmod(path.join(parent, 'bin', 'git'), 0o755);
      process.env.PATH = `${path.join(parent, 'bin')}${path.delimiter}${originalPath}`;
      const manifest = await scan();
      assert.deepEqual(manifest.files[0].exported_symbols.map((symbol: { name: string }) => symbol.name), ['early', 'late']);
      assert.equal(manifest.commit, commit);
      assert.equal(manifest.dirty, true);
    } finally {
      process.env.PATH = originalPath;
      await fs.rm(parent, { recursive: true, force: true });
    }
  }
});

test('scanRepository applies the excludes of the commit that the manifest names', async () => {
  const originalPath = process.env.PATH;
  const realGit = (await execFileAsync('which', ['git'])).stdout.trim();
  const configWithExclude = (exclude: string[]) => JSON.stringify({ source: { exclude } });
  const { parent, repo, scan } = await makeGitRepo({
    '.llmwiki/config.json': configWithExclude([]),
    'src/a.ts': 'export {};\n',
    'src/b.ts': 'export {};\n'
  });

  try {
    const commitConfig = `mv -f ../config.json .llmwiki/config.json; "${realGit}" -c user.name=Test -c user.email=test@example.com -c commit.gpgsign=false commit --quiet --all --message Exclude`;
    await writeFiles(parent, {
      'config.json': configWithExclude(['src/b.ts']),
      'bin/git': `#!/bin/sh\nif [ "$1" = rev-parse ] && [ -e ../config.json ]; then ${commitConfig}; fi\nexec "${realGit}" "$@"\n`
    });
    await fs.chmod(path.join(parent, 'bin', 'git'), 0o755);
    const oldCommit = await git(repo, 'rev-parse', 'HEAD');
    process.env.PATH = `${path.join(parent, 'bin')}${path.delimiter}${originalPath}`;
    const manifest = await scan();
    process.env.PATH = originalPath;

    assert.notEqual(manifest.commit, oldCommit);
    assert.equal(manifest.commit, await git(repo, 'rev-parse', 'HEAD'));
    assert.deepEqual(scannedPaths(manifest), ['.llmwiki/config.json', 'src/a.ts']);
    assert.equal('dirty' in manifest, false);
  } finally {
    process.env.PATH = originalPath;
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository marks a staged move into an excluded folder as dirty', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n', 'dist/out.js': 'export const out = 1;\n' });

  try {
    await git(repo, 'mv', 'src/a.ts', 'dist/a.ts');

    assert.equal((await scan()).dirty, true);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository scans and dirty-checks a submodule only with suppress_nested_repositories=false', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n' });
  const library = path.join(parent, 'library');
  const submoduleFile = path.join(repo, 'vendor', 'library', 'lib.ts');

  try {
    await writeFiles(library, { 'lib.ts': 'export {};\n' });
    await git(library, 'init', '--quiet');
    await commitAll(library);
    await git(repo, 'submodule', '--quiet', 'add', library, 'vendor/library');
    await commitAll(repo);

    await fs.writeFile(submoduleFile, 'export const changed = 1;\n');
    const suppressed = await scan();
    assert.deepEqual(scannedPaths(suppressed), ['.gitmodules', 'src/a.ts']);
    assert.equal('dirty' in suppressed, false);

    await git(path.dirname(submoduleFile), 'checkout', '--quiet', '--', 'lib.ts');
    await writeFiles(repo, { '.llmwiki/config.json': JSON.stringify({ source: { suppress_nested_repositories: false } }) });
    await commitAll(repo);
    await fs.writeFile(path.join(path.dirname(submoduleFile), 'untracked.ts'), 'export {};\n');
    const included = await scan();
    assert.deepEqual(scannedPaths(included), ['.gitmodules', '.llmwiki/config.json', 'src/a.ts', 'vendor/library/lib.ts']);
    assert.equal('dirty' in included, false);

    await fs.writeFile(submoduleFile, 'export const changed = 1;\n');
    assert.equal((await scan()).dirty, true);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository stores the full commit hash for a head that names the checked-out commit', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n' });

  try {
    await git(repo, 'tag', '--annotate', '--message', 'Release', 'v1');
    const commit = await git(repo, 'rev-parse', 'HEAD');
    assert.match(commit, /^[0-9a-f]{40,}$/);

    for (const headRef of ['HEAD', commit.slice(0, 10), 'v1']) {
      const manifest = await scan({ headRef });
      assert.equal(manifest.commit, commit);
      assert.equal(manifest.head_ref, commit);
    }
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository records the commit unknown and no dirty mark for a repository without a commit', async () => {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-wiki-git-scan-test-'));
  const repo = path.join(parent, 'repo');
  const options = { mode: 'bootstrap', repoPath: repo, outDir: path.join(parent, 'scan') };

  try {
    await writeFiles(repo, { 'staged.ts': 'export {};\n', 'untracked.ts': 'export {};\n' });
    await git(repo, 'init', '--quiet');
    await git(repo, 'add', 'staged.ts');

    const { manifest } = await scanRepository(options);

    assert.deepEqual(scannedPaths(manifest), ['staged.ts']);
    assert.equal(manifest.commit, 'unknown');
    assert.equal('dirty' in manifest, false);
    await assert.rejects(scanRepository({ ...options, headRef: 'HEAD' }), /Unknown --head "HEAD"/);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository stops before a write if Git cannot read the checked-out commit', async () => {
  for (const damaged of ['broken\n', `${'1'.repeat(40)}\n`]) {
    const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n' });
    try {
      await writeFiles(path.join(repo, '.git'), { [await git(repo, 'symbolic-ref', 'HEAD')]: damaged });
      await assert.rejects(scan(), /Git cannot read the checked-out commit of .*Repair the repository/);
      await assert.rejects(fs.access(path.join(parent, 'scan')), { code: 'ENOENT' });
    } finally {
      await fs.rm(parent, { recursive: true, force: true });
    }
  }
});

test('scanRepository writes a card for a long path and skips a file below a folder link that points to itself', async () => {
  const longPath = `${'a'.repeat(150)}/${'b'.repeat(150)}.ts`;
  const { parent, repo, scan } = await makeGitRepo({ [longPath]: 'export {};\n', 'loop/a.ts': 'export {};\n' });
  try {
    await fs.rm(path.join(repo, 'loop'), { recursive: true });
    await fs.symlink('loop', path.join(repo, 'loop'));
    assert.deepEqual(scannedPaths(await scan()), [longPath]);
    assert.equal((await fs.readdir(path.join(parent, 'scan', 'cards'))).length, 1);
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository walks a folder without Git and an untracked folder inside another repository', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n' });
  const untracked = path.join(repo, 'untracked');
  const withoutGit = path.join(parent, 'without-git');

  try {
    await git(repo, 'remote', 'add', 'origin', 'https://github.com/owner/other.git');
    for (const folder of [untracked, withoutGit]) {
      await writeFiles(folder, { 'b.ts': 'export {};\n', 'dist/out.js': 'export {};\n' });

      const manifest = await scan({ repoPath: folder });

      assert.deepEqual(scannedPaths(manifest), ['b.ts']);
      assert.equal(manifest.commit, 'unknown');
      assert.equal(manifest.remote, 'unknown');
      assert.equal('dirty' in manifest, false);
    }
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository stops when Git cannot read the repository', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n' });

  try {
    await fs.writeFile(path.join(repo, '.git', 'index'), 'not an index');

    await assert.rejects(scan(), /index file/);

    await fs.rm(path.join(repo, '.git'), { recursive: true });
    await fs.writeFile(path.join(repo, '.git'), 'gitdir: missing\n');
    // The message for the missing folder differs between Git versions.
    await assert.rejects(scan(), /Command failed: git ls-files/);

    await assert.rejects(fs.access(path.join(parent, 'scan')));
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository stops when the .git folder of the repository or of a parent folder has no HEAD', async () => {
  const { parent, repo, scan } = await makeGitRepo({ '.gitignore': 'ignored.ts\n', 'src/a.ts': 'export {};\n' });
  const link = path.join(parent, 'link');

  try {
    await writeFiles(repo, { 'ignored.ts': 'export {};\n' });
    await fs.symlink(path.join(repo, 'src'), link);
    await fs.rm(path.join(repo, '.git', 'HEAD'));

    for (const repoPath of [repo, path.join(repo, 'src'), link]) {
      await assert.rejects(scan({ repoPath }), /not a git repository/);
    }
    await assert.rejects(fs.access(path.join(parent, 'scan')));
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository uses the repository of the scanned folder when Git variables name another repository', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'README.md': '# Text\n', 'src/a.ts': 'export {};\n' });
  const other = path.join(parent, 'other');
  const variables = { GIT_DIR: path.join(other, '.git'), GIT_INDEX_FILE: path.join(other, '.git', 'index') };
  const original = Object.keys(variables).map((name) => [name, process.env[name]] as const);

  try {
    await git(repo, 'remote', 'add', 'origin', 'https://github.com/owner/scanned.git');
    await writeFiles(other, { 'other.ts': 'export {};\n' });
    await git(other, 'init', '--quiet');
    await commitAll(other);
    const commit = await git(repo, 'rev-parse', 'HEAD');
    const commitTime = Number(await git(repo, 'log', '-1', '--format=%ct')) * 1000;
    await fs.utimes(path.join(repo, 'README.md'), 0, 0);

    Object.assign(process.env, variables);
    const manifest = await scan();

    assert.deepEqual(scannedPaths(manifest).sort(), ['README.md', 'src/a.ts']);
    assert.equal(manifest.commit, commit);
    assert.equal(manifest.remote, 'https://github.com/owner/scanned.git');
    assert.equal('dirty' in manifest, false);
    assert.equal(manifest.documentation.files[0].modified_at, new Date(commitTime).toISOString());
  } finally {
    for (const [name, value] of original) {
      if (value === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = value;
      }
    }
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository without the git program stops in a repository and walks a folder without Git', async () => {
  const { parent, repo, scan } = await makeGitRepo({ 'src/a.ts': 'export {};\n' });
  const withoutGit = path.join(parent, 'without-git');
  const originalPath = process.env.PATH;

  try {
    await writeFiles(withoutGit, { 'b.ts': 'export {};\n' });
    process.env.PATH = parent;

    for (const repoPath of [repo, path.join(repo, 'src')]) {
      await assert.rejects(scan({ repoPath }), /the git program is missing\. Install Git/);
    }
    await assert.rejects(fs.access(path.join(parent, 'scan')));

    const manifest = await scan({ repoPath: withoutGit });
    assert.deepEqual(scannedPaths(manifest), ['b.ts']);
    assert.equal(manifest.commit, 'unknown');
  } finally {
    process.env.PATH = originalPath;
    await fs.rm(parent, { recursive: true, force: true });
  }
});

test('scanRepository writes separate card files for paths that differ only in replaced characters', async () => {
  const { parent, scan } = await makeGitRepo({ 'docs/a.md': '# A\n', 'docs__a.md': '# B\n', 'src/a.ts': 'export {};\n', 'src__a.ts': 'export {};\n' });

  try {
    await scan();

    const cardsDir = path.join(parent, 'scan', 'cards');
    const cards = await Promise.all((await fs.readdir(cardsDir)).map(async (file) => JSON.parse(await fs.readFile(path.join(cardsDir, file), 'utf8'))));
    assert.deepEqual(cards.map((card) => card.path).sort(), ['docs/a.md', 'docs__a.md', 'src/a.ts', 'src__a.ts']);
    const hash = crypto.createHash('sha256').update('src/a.ts').digest('hex').slice(0, 8);
    await fs.access(path.join(cardsDir, `src__a.ts-${hash}.json`));
  } finally {
    await fs.rm(parent, { recursive: true, force: true });
  }
});
