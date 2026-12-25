---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: [".devloops",".env.example",".gitignore",".llmwiki/schema.md",".pi/AGENTS.md",".tsbuildinfo","AGENTS.md","CHANGELOG.md","LICENSE","README.md","bin/repo-wiki.ts","package-lock.json","package.json","prompts/compiler.md","prompts/lint.md","prompts/page-templates.md","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","skills/repo-wiki-cli/SKILL.md","test/cli.test.ts"]
compiled_at: "2024-06-15T12:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Repository Root Module

## Purpose

The Repository Root module represents the top-level structure and configuration of the entire repository. It encompasses a diverse set of files including source code, documentation, configuration, package manifests, and tests. This module serves as the foundational layer that organizes and integrates the repository's components such as API surface definitions, ORM models, documentation, package metadata, and testing infrastructure.

Key purposes grounded in the source files and cards include:

- **Source and Configuration Management:** Files like `.env.example`, `.gitignore`, `.devloops`, `.tsbuildinfo`, and scripts under `scripts/` provide environment configuration, build metadata, and automation utilities.
- **Documentation and Data Models:** Markdown files such as `README.md`, `CHANGELOG.md`, `AGENTS.md`, `.llmwiki/schema.md`, and prompt templates under `prompts/` document the repository's design, agents, changelog, and data schemas.
- **Package and Dependency Management:** `package.json` and `package-lock.json` define the package manifest and dependency lockfile, essential for package management and reproducible builds.
- **Source Code Entry Points:** The `bin/repo-wiki.ts` script acts as a CLI entry point, importing core functionality from the source.
- **Testing and Validation:** A comprehensive suite of tests under `test/` validates compiler behavior, CLI functionality, documentation linting, context assembly, and more, ensuring code quality and correctness.

This module is critical for orchestrating the repository's lifecycle from development, documentation, packaging, to testing.

## Source File List

- `.devloops`
- `.env.example`
- `.gitignore`
- `.llmwiki/schema.md`
- `.pi/AGENTS.md`
- `.tsbuildinfo`
- `AGENTS.md`
- `CHANGELOG.md`
- `LICENSE`
- `README.md`
- `bin/repo-wiki.ts`
- `package-lock.json`
- `package.json`
- `prompts/compiler.md`
- `prompts/lint.md`
- `prompts/page-templates.md`
- `scripts/attach-review-context.mjs`
- `scripts/update-changelog.mjs`
- `skills/repo-wiki-cli/SKILL.md`
- `test/cli.test.ts`
- `test/compiler-eval.test.ts`
- `test/compiler.test.ts`
- `test/context-assembler.test.ts`
- `test/docs-linter.test.ts`
- `test/extension.test.ts`
- `test/extractors-go.test.ts`
- `test/extractors-rust.test.ts`
- `test/extractors-utils.test.ts`
- `test/fixtures/compiler-e2e/basic-node-service/repo/.github/workflows/ci.yml`
- `test/fixtures/compiler-e2e/basic-node-service/repo/infra/deploy.js`
- `test/fixtures/compiler-e2e/basic-node-service/repo/package-lock.json`
- `test/fixtures/compiler-e2e/basic-node-service/repo/package.json`
- `test/fixtures/compiler-e2e/basic-node-service/repo/packages/core/health.js`
- `test/fixtures/compiler-e2e/basic-node-service/repo/services/api/routes.js`
- `test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js`
- `test/fixtures/compiler-e2e/basic-node-service/repo/test/api/server.test.js`
- `test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/README.md`
- `test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/docs/operations.md`
- `test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json`
- `test/frontmatter.test.ts`
- `test/init-planner.test.ts`
- `test/linter.test.ts`
- `test/llm-provider.test.ts`
- `test/page-ownership.test.ts`
- `test/publisher.test.ts`
- `test/repository-analysis.test.ts`
- `test/review-context.test.ts`
- `test/run-compiled-tests.ts`
- `test/scanner.test.ts`
- `test/search.test.ts`

## Key Symbols and Entry Points

- **bin/repo-wiki.ts**  
  CLI entry point script importing core CLI logic from `../src/cli.js`.

- **scripts/attach-review-context.mjs**  
  Provides functions such as `execFileAsync`, `execGh`, `findExistingCommentId`, and `main` to attach review context in CI environments.

- **scripts/update-changelog.mjs**  
  Contains changelog management utilities including `appendEntry`, `classifyPrimaryCategory`, and `deriveChangelogEntries`.

- **test/cli.test.ts**  
  Defines CLI test helpers like `captureCli`, `captureCliResult`, and `execFileAsync`.

- **test/compiler.test.ts**  
  Exposes test utilities and assertions such as `assertNoWallClockFields`, `buildArchManifest`, and `createPlan` for compiler validation.

- **test/compiler-eval.test.ts**  
  Includes fixtures and functions like `assertAllPathsGrounded`, `initializeGitRepository`, and `runFixturePipeline` for end-to-end compiler evaluation.

- **Other test files**  
  Provide targeted tests for context assembly, docs linting, extractors, frontmatter parsing, repository analysis, and more.

## Dependencies and Imports

- **Node.js built-in modules:**  
  `child_process`, `fs`, `fs/promises`, `path`, `url`, `util`, `assert/strict`, `os`, `test`

- **Internal imports:**  
  - `bin/repo-wiki.ts` imports `../src/cli.js`  
  - Various test files import source modules such as `../src/compiler.js`, `../src/linter.js`, `../src/llm-provider.js`, `../src/page-ownership.js`, `../src/context-assembler.js`, `../src/docs-ingestor.js`, `../src/docs-linter.js`, `../src/docs-validation.js`, `../src/scanner.js`, and utility modules like `../src/utils/git.js`.

- **Environment variables:**  
  `.env.example` and scripts rely on environment variables such as `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, `LLMWIKI_LLM_API_KEY`, `APP_MODE`, `LLMWIKI_LLM_BASE_URL`, `PORT`, and `REPO_WIKI_MISSING_TEST_KEY`.

## Related Tests

The module includes an extensive test suite covering:

- CLI functionality (`test/cli.test.ts`)
- Compiler correctness and evaluation (`test/compiler.test.ts`, `test/compiler-eval.test.ts`)
- Context assembly (`test/context-assembler.test.ts`)
- Documentation linting and validation (`test/docs-linter.test.ts`)
- Extractors for Go, Rust, and utilities (`test/extractors-go.test.ts`, `test/extractors-rust.test.ts`, `test/extractors-utils.test.ts`)
- Frontmatter parsing (`test/frontmatter.test.ts`)
- Initialization planning (`test/init-planner.test.ts`)
- Linter tests (`test/linter.test.ts`)
- LLM provider integration (`test/llm-provider.test.ts`)
- Page ownership logic (`test/page-ownership.test.ts`)
- Publishing workflows (`test/publisher.test.ts`)
- Repository analysis (`test/repository-analysis.test.ts`)
- Review context attachment (`test/review-context.test.ts`)
- Scanner and search functionality (`test/scanner.test.ts`, `test/search.test.ts`)
- Running compiled tests (`test/run-
