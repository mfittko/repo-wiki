---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "a7d0a546adac5131f20e942593125f6c459b9736"
page_state: "generated"
source_paths: [".devloops",".env.example",".gitignore",".llmwiki/schema.md",".pi/AGENTS.md",".tsbuildinfo","AGENTS.md","CHANGELOG.md","LICENSE","README.md","bin/repo-wiki.ts","package-lock.json","package.json","prompts/compiler.md","prompts/lint.md","prompts/page-templates.md","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","skills/repo-wiki-cli/SKILL.md","test/cli.test.ts"]
compiled_at: "2024-06-15T12:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Repository Root Module

## Purpose

The Repository Root module encompasses the foundational files and configurations that define the structure, behavior, and metadata of the entire repository. It includes source code entry points, configuration files, documentation, package manifests, scripts for CI and changelog management, and extensive test suites. This module serves as the central hub for orchestrating repository-wide operations such as compilation, testing, continuous integration, and documentation generation.

Key purposes derived from source cards include:

- **Source and Configuration Management:** Core source files like `bin/repo-wiki.ts` and scripts under `scripts/` provide CLI entry points and automation for changelog updates and review context attachment. Configuration files such as `.env.example` and `.gitignore` manage environment variables and repository ignore rules.

- **Documentation and Data Modeling:** Markdown files including `README.md`, `CHANGELOG.md`, `AGENTS.md`, and schema definitions under `.llmwiki/schema.md` document the repository's data models, agents, and usage instructions.

- **Package and Dependency Management:** `package.json` and `package-lock.json` define the package manifest and lock dependencies, supporting package management and build processes.

- **Testing and Validation:** A comprehensive suite of TypeScript test files under `test/` ensures correctness of CLI, compiler, linter, context assembly, and other components, validating the repository's API surface and configurations.

- **Continuous Integration and Infrastructure:** CI workflows and infrastructure scripts located in test fixtures and scripts support automated testing and deployment pipelines.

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
- `test/dotenv.test.ts`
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

## Key Symbols and Entry Points

- **bin/repo-wiki.ts:** CLI entry point importing core CLI logic from `../src/cli.js`.
- **scripts/attach-review-context.mjs:** Script to attach review context in CI environments, exporting symbols like `MARKER`, `execFileAsync`, `execGh`, and `main`.
- **scripts/update-changelog.mjs:** Automates changelog updates with functions such as `appendEntry`, `classifyPrimaryCategory`, and `deriveChangelogEntries`.
- **test/cli.test.ts:** Provides CLI testing utilities including `captureCli` and `captureCliResult`.
- **test/compiler.test.ts:** Tests compiler API surface and configuration with symbols like `assertNoWallClockFields`, `buildArchManifest`, and `createPlan`.
- **test/compiler-eval.test.ts:** Contains evaluation helpers such as `assertAllPathsGrounded` and `runFixturePipeline`.
- **test/context-assembler.test.ts:** Exposes `createFixture` for context assembly testing.

## Dependencies and Imports

- **Node.js built-in modules:** `child_process`, `fs`, `fs/promises`, `path`, `url`, `util`, `assert/strict`, `os`, `test`.
- **Internal imports:** Core source files under `../src/` such as `cli.js`, `compiler.js`, `llm-provider.js`, `planner.js`, `scanner.js`, `linter.js`, `page-ownership.js`, `docs-ingestor.js`, `docs-linter.js`, `docs-validation.js`, `context-assembler.js`, and `utils/git.js`.
- **Scripts import Node.js modules** for process execution, file system operations, and path resolution.
- **Test files** import assertion libraries and internal modules to validate functionality.

## Related Tests

The module includes extensive tests covering:

- CLI functionality (`test/cli.test.ts`)
- Compiler behavior and API surface (`test/compiler.test.ts`, `test/compiler-eval.test.ts`)
- Context assembly (`test/context-assembler.test.ts`)
- Documentation linting and validation (`test/docs-linter.test.ts`)
- Environment variable handling (`test/dotenv.test.ts`)
- Extension and extractor utilities (`test/extension.test.ts`, `test/extractors-go.test.ts`, `test/extractors-rust.test.ts`, `test/extractors-utils.test.ts`)
- Frontmatter parsing (`test/frontmatter.test.ts`)
- Initialization planning (`test/init-planner.test.ts`)
- Linter tests (`test/linter.test.ts`)
- LLM provider integration (`test/llm-provider.test.ts`)
- Page ownership logic (`test/page-ownership.test.ts`)
- Publishing workflows (`test/publisher.test.ts`)
- Repository analysis (`test/repository-analysis.test.ts`)
- Review context attachment (`test/review-context.test.ts`)
- Scanner functionality (`test/scanner.test.ts`)
- End-to-end fixture tests under `test/fixtures/compiler-e2e/`

## Known Gaps or Open Questions

- **Source repository and commit information** are not specified, limiting traceability.
- **Runtime environment details** for some scripts and tests are implied but not fully documented.
- **Internal source files under `src/`** referenced by imports are not included in this module listing, so full API surface details are incomplete.
- **Documentation cards** are absent, suggesting potential for richer module-level documentation.
- **Explicit dependency versions** and package ecosystem details are not elaborated beyond package manifests.
- **Operational context for CI and
