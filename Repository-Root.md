---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "7736e2a71834e339d7efc53944c277e4b571a02c"
page_state: "generated"
source_paths: [".devloops",".env.example",".gitignore",".llmwiki/schema.md",".pi/AGENTS.md",".tsbuildinfo","AGENTS.md","CHANGELOG.md","LICENSE","README.md","bin/repo-wiki.ts","package-lock.json","package.json","prompts/compiler.md","prompts/lint.md","prompts/page-templates.md","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","skills/repo-wiki-cli/SKILL.md","test/cli.test.ts"]
compiled_at: "2024-06-10T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Repository Root Module

## Purpose

The Repository Root module represents the top-level directory structure and core configuration of the repository. It encompasses a diverse set of files and directories that collectively define the repository's source code, documentation, package manifests, testing suites, continuous integration (CI) workflows, and infrastructure scripts.

This module serves multiple roles including:

- **Source code and CLI entry points:** Contains executable scripts such as `bin/repo-wiki.ts` and JavaScript modules under `scripts/` that implement repository tooling and automation.
- **Configuration and environment setup:** Includes environment variable templates (`.env.example`), ignore rules (`.gitignore`), and build metadata (`.tsbuildinfo`).
- **Documentation:** Hosts markdown files like `README.md`, `CHANGELOG.md`, `AGENTS.md`, and prompt templates that provide user guidance, changelog history, and agent descriptions.
- **Package management:** Contains `package.json` and `package-lock.json` files that define dependencies and package metadata.
- **Testing:** Provides a comprehensive suite of tests in TypeScript under the `test/` directory, covering CLI, compiler, linter, context assembly, and other components.
- **CI and infrastructure:** Includes CI workflow definitions and deployment scripts within test fixtures, supporting automated testing and deployment pipelines.

The module is foundational for repository operations, development workflows, and documentation, making it critical for both developers and automation systems interacting with the repository.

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

- **bin/repo-wiki.ts**: CLI entry point script importing core CLI logic from `../src/cli.js`.
- **scripts/attach-review-context.mjs**: Script for attaching review context in CI environments; exports symbols like `MARKER`, `execFileAsync`, `execGh`, `findExistingCommentId`, and `main`.
- **scripts/update-changelog.mjs**: Automates changelog updates; exports functions such as `appendEntry`, `classifyPrimaryCategory`, and `deriveChangelogEntries`.
- **test/cli.test.ts**: Provides CLI testing utilities and test cases, including `captureCli` and `captureCliResult`.
- **test/compiler.test.ts**: Tests compiler API surface and configuration with symbols like `assertNoWallClockFields`, `buildArchManifest`, and `createPlan`.
- **test/compiler-eval.test.ts**: Contains evaluation tests for compiler and related modules.
- **test/context-assembler.test.ts**: Tests context assembly logic with `createFixture`.
- **test/docs-linter.test.ts**: Tests documentation linting and validation.
- Various other test files covering extractors, linter, publisher, repository analysis, and more.

## Dependencies and Imports

- **Node.js built-in modules**: `child_process`, `fs`, `fs/promises`, `path`, `url`, `util`, `assert/strict`, `os`, `test`.
- **Internal imports**:
  - `../src/cli.js` (used by `bin/repo-wiki.ts`)
  - `../src/compiler.js`, `../src/linter.js`, `../src/llm-provider.js`, `../src/page-ownership.js`, `../src/context-assembler.js`, `../src/docs-ingestor.js`, `../src/docs-linter.js`, `../src/docs-validation.js`, `../src/planner.js`, `../src/scanner.js`, `../src/utils/git.js` (used in various test files)
- **Environment variables**:
  - `.env.example` references `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, `LLMWIKI_LLM_API_KEY`.
  - Scripts and tests rely on environment variables for configuration and runtime behavior.

## Related Tests

The module includes extensive test coverage under the `test/` directory, validating:

- CLI functionality (`cli.test.ts`)
- Compiler behavior and evaluation (`compiler.test.ts`, `compiler-eval.test.ts`)
- Context assembly (`context-assembler.test.ts`)
- Documentation linting and validation (`docs-linter.test.ts`)
- Extractors for Go, Rust, and utilities (`extractors-go.test.ts`, `extractors-rust.test.ts`, `extractors-utils.test.ts`)
- Frontmatter parsing (`frontmatter.test.ts`)
- Initialization planning (`init-planner.test.ts`)
- Linter rules (`linter.test.ts`)
- LLM provider integration (`llm-provider.test.ts`)
- Page ownership logic (`page-ownership.test.ts`)
- Publishing workflows (`publisher.test.ts`)
- Repository analysis (`repository-analysis.test.ts`)
- Review context attachment (`review-context.test.ts`)
- Scanner and search functionality (`scanner.test.ts`, `search.test.ts`)
- End-to-end fixture tests simulating real repository structures and CI workflows.

These tests ensure the robustness of the repository root's tooling, configuration, and integration points.

## Known Gaps or Open Questions

- The exact repository remote URL and commit SHA are unknown, limiting traceability to a specific source version.
- Some source files
