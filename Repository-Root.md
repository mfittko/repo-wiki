---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "15a87785620ac6ef4fc70bcefd962ceb20f48eb1"
page_state: "generated"
source_paths: [".devloops",".env.example",".gitignore",".llmwiki/schema.md",".pi/AGENTS.md",".tsbuildinfo","AGENTS.md","CHANGELOG.md","LICENSE","README.md","bin/repo-wiki.ts","package-lock.json","package.json","prompts/compiler.md","prompts/lint.md","prompts/page-templates.md","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","skills/repo-wiki-cli/SKILL.md","test/cli.test.ts"]
compiled_at: "2024-06-15T12:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Repository Root Module

## Purpose

The Repository Root module represents the foundational structure and configuration of the entire project repository. It encompasses a diverse set of files including source code, documentation, configuration manifests, and tests that collectively define the repository's API surface, data models, ORM models, package metadata, and documentation. This module serves as the entry point for tooling, build processes, and testing frameworks, providing essential scripts, environment configurations, and documentation to support development and maintenance workflows.

Key aspects include:

- **Source code and scripts**: Core CLI entry points (`bin/repo-wiki.ts`), utility scripts (`scripts/attach-review-context.mjs`, `scripts/update-changelog.mjs`), and configuration files (`.env.example`, `.gitignore`, `.devloops`).
- **Documentation**: Multiple Markdown files documenting agents, changelogs, prompts, skills, and schema definitions (`AGENTS.md`, `CHANGELOG.md`, `README.md`, `.llmwiki/schema.md`, `prompts/*.md`, `skills/repo-wiki-cli/SKILL.md`).
- **Package management**: `package.json` and `package-lock.json` define dependencies and package metadata.
- **Testing**: A comprehensive suite of tests covering CLI, compiler, context assembly, linting, extraction utilities, and integration fixtures under the `test/` directory.

This module is critical for orchestrating the repository's build, test, and deployment lifecycle, as well as for providing a structured and documented foundation for contributors.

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

- **bin/repo-wiki.ts**: CLI entry point importing `../src/cli.js`, likely the main executable script for repository wiki operations.
- **scripts/attach-review-context.mjs**: Provides functions such as `execFileAsync`, `execGh`, and `findExistingCommentId` to attach review context, relying on environment variables like `GITHUB_REPOSITORY`.
- **scripts/update-changelog.mjs**: Implements changelog update logic with symbols like `appendEntry`, `classifyPrimaryCategory`, and `deriveChangelogEntries`.
- **test/cli.test.ts**: Contains CLI test helpers such as `captureCli` and `captureCliResult`.
- **test/compiler.test.ts**: Tests compiler functionality with symbols like `assertNoWallClockFields`, `buildArchManifest`, and `createPlan`.
- **test/compiler-eval.test.ts**: Provides evaluation tests for compiler and related modules.
- **test/context-assembler.test.ts**: Tests context assembly with `createFixture`.
- **test/docs-linter.test.ts**: Tests documentation linting and validation.
- Various test files under `test/` and `test/fixtures/` provide extensive coverage of repository features.

## Dependencies and Imports

- **bin/repo-wiki.ts** imports `../src/cli.js`.
- **scripts/attach-review-context.mjs** imports Node.js core modules: `child_process`, `fs`, `path`, `url`, `util`.
- **scripts/update-changelog.mjs** imports Node.js core modules: `child_process`, `fs/promises`, `path`, `util`.
- Test files import various internal modules such as `../src/compiler.js`, `../src/llm-provider.js`, `../src/planner.js`, `../src/scanner.js`, `../src/linter.js`, `../src/page-ownership.js`, and Node.js core modules like `assert/strict`, `fs/promises`, `os`, `path`, `test`, `url`, `util`.
- Package manifests (`package.json`, `package-lock.json`) define external dependencies (not detailed here).

## Related Tests

The module includes a comprehensive test suite covering:

- CLI functionality (`test/cli.test.ts`)
- Compiler behavior and evaluation (`test/compiler.test.ts`, `test/compiler-eval.test.ts`)
- Context assembly (`test/context-assembler.test.ts`)
- Documentation linting and validation (`test/docs-linter.test.ts`)
- Extension and extractor utilities (`test/extension.test.ts`, `test/extractors-go.test.ts`, `test/extractors-rust.test.ts`, `test/extractors-utils.test.ts`)
- Frontmatter parsing (`test/frontmatter.test.ts`)
- Initialization planning (`test/init-planner.test.ts`)
- Linter tests (`test/linter.test.ts`)
- LLM provider integration (`test/llm-provider.test.ts`)
- Page ownership and publishing (`test/page-ownership.test.ts`, `test/publisher.test.ts`)
- Repository analysis and review context (`test/repository-analysis.test.ts`, `test/review-context.test.ts`)
- Scanner and search functionality (`test/scanner.test.ts`, `test/search.test.ts`)
- Integration fixtures simulating real repository scenarios (`test/fixtures/compiler-e2e/`)

## Known Gaps or Open Questions

- The exact repository remote URL and commit SHA are unknown, limiting traceability.
- Source files reference imports from `../src/` directory, which is not included in this
