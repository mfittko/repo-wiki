---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "3f31dbf0c428db0fdc5dc9d19f699ecdab9fdaf8"
page_state: "generated"
source_paths: [".devloops",".env.example",".gitignore",".llmwiki/schema.md",".pi/AGENTS.md",".tsbuildinfo","AGENTS.md","CHANGELOG.md","LICENSE","README.md","bin/repo-wiki.ts","package-lock.json","package.json","prompts/compiler.md","prompts/lint.md","prompts/page-templates.md","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","skills/repo-wiki-cli/SKILL.md","test/cli.test.ts"]
compiled_at: "2024-06-15T12:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Repository Root Module

## Purpose

This module represents the root of the repository and contains the foundational files and configurations essential for the project. It includes source code, configuration files, documentation, package manifests, and test suites. The module serves multiple roles such as defining the API surface, configuring the environment, modeling data and ORM entities, providing documentation and readme content, and supporting testing infrastructure.

Key purposes include:

- **Source and Configuration Management:** Core source files and environment configurations (`.env.example`, `.gitignore`, `.devloops`, `.tsbuildinfo`) that govern build and runtime behavior.
- **Documentation:** Comprehensive documentation files (`README.md`, `CHANGELOG.md`, `AGENTS.md`, `.llmwiki/schema.md`, prompt templates) that describe project usage, changelogs, agents, and data models.
- **Package Management:** Package manifests (`package.json`, `package-lock.json`) that define dependencies and package metadata.
- **Scripts and CLI Tools:** Executable scripts and CLI entry points (`bin/repo-wiki.ts`, `scripts/*.mjs`) for automation tasks such as changelog updates and review context attachment.
- **Testing:** Extensive test coverage across multiple aspects of the project (`test/*.test.ts` and fixture repositories) ensuring reliability and correctness.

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

- **bin/repo-wiki.ts**: CLI entry point importing core CLI logic from `../src/cli.js`.
- **scripts/attach-review-context.mjs**: Script for attaching review context in GitHub workflows, exports symbols like `MARKER`, `execFileAsync`, `execGh`, `findExistingCommentId`, and `main`.
- **scripts/update-changelog.mjs**: Script managing changelog updates with symbols such as `appendEntry`, `classifyPrimaryCategory`, and `deriveChangelogEntries`.
- **test/compiler.test.ts**: Contains test symbols like `assertNoWallClockFields`, `buildArchManifest`, `createPlan`, and exposes HTTP routes for testing page states.
- **test/compiler-eval.test.ts**: Provides test utilities and fixtures for compiler evaluation, including `assertAllPathsGrounded` and `runFixturePipeline`.
- **test/cli.test.ts**: CLI testing utilities including `captureCli` and `captureCliResult`.

## Dependencies and Imports

- **Node.js built-in modules**: `child_process`, `fs`, `fs/promises`, `path`, `url`, `util`, `assert/strict`, `os`, `test`.
- **Internal imports**: `../src/cli.js`, `../src/compiler.js`, `../src/linter.js`, `../src/llm-provider.js`, `../src/page-ownership.js`, `../src/context-assembler.js`, `../src/docs-ingestor.js`, `../src/docs-linter.js`, `../src/docs-validation.js`, `../src/planner.js`, `../src/scanner.js`, `../src/utils/git.js`.
- **Environment variables**: Used extensively for configuration and runtime behavior, including `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, `LLMWIKI_LLM_API_KEY`, `APP_MODE`, `LLMWIKI_LLM_BASE_URL`, `PORT`, `REPO_WIKI_MISSING_TEST_KEY`, and `LLMWIKI_LLM_PROVIDER`.

## Related Tests

- CLI tests: `test/cli.test.ts`
- Compiler tests: `test/compiler.test.ts`, `test/compiler-eval.test.ts`
- Context assembler tests: `test/context-assembler.test.ts`
- Documentation linter tests: `test/docs-linter.test.ts`
- Extension tests: `test/extension.test.ts`
- Extractors tests: `test/extractors-go.test.ts`, `test/extractors-rust.test.ts`, `test/extractors-utils.test.ts`
- Frontmatter tests: `test/frontmatter.test.ts`
- Initialization planner tests: `test/init-planner.test.ts`
- Linter tests: `test/linter.test.ts`
- LLM provider tests: `test/llm-provider.test.ts`
- Page ownership tests: `test/page-ownership.test.ts`
- Publisher tests: `test/publisher.test.ts`
- Repository analysis tests: `test/repository-analysis.test.ts`
- Review context tests: `test/review-context.test.ts`
- Scanner tests: `test/scanner.test.ts`
- Search tests: `test/search.test.ts`
- Fixture-based end-to-end tests under `test/fixtures/compiler-e2e/`

## Known Gaps or Open Questions

- The exact repository remote URL and commit SHA are unknown, limiting traceability.
- Source files reference imports from `../src/` directory which is outside this module scope; the full implementation details of core logic are not included here.
- Some scripts and tests rely on environment variables and HTTP routes whose configurations and runtime contexts are not fully documented within this module.
- No explicit documentation cards or detailed API references are present in this module
