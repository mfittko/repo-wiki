---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
compiled_at: "2026-12-25T08:54:12.393Z"
kind: "testing_strategy"
claim_status: "grounded"
source_paths: ["src/cli.ts","src/compiler.ts","src/context-assembler.ts","src/docs-linter.ts","src/extension.ts","src/frontmatter.ts","src/linter.ts","src/llm-provider.ts","src/page-ownership.ts","src/publisher.ts","src/repository-analysis.ts","src/review-context.ts","src/scanner.ts","src/search.ts","src/wiki-graph.ts","src/wiki-patch.ts","src/wiki-query.ts","test/cli.test.ts","test/compiler-eval.test.ts","test/compiler.test.ts","test/context-assembler.test.ts","test/docs-linter.test.ts","test/extension.test.ts","test/extractors-go.test.ts","test/extractors-rust.test.ts","test/extractors-utils.test.ts","test/fixtures/compiler-e2e/basic-node-service/repo/.github/workflows/ci.yml","test/fixtures/compiler-e2e/basic-node-service/repo/infra/deploy.js","test/fixtures/compiler-e2e/basic-node-service/repo/package-lock.json","test/fixtures/compiler-e2e/basic-node-service/repo/package.json","test/fixtures/compiler-e2e/basic-node-service/repo/packages/core/health.js","test/fixtures/compiler-e2e/basic-node-service/repo/services/api/routes.js","test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js","test/fixtures/compiler-e2e/basic-node-service/repo/test/api/server.test.js","test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/docs/operations.md","test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json","test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/README.md","test/frontmatter.test.ts","test/init-planner.test.ts","test/linter.test.ts","test/llm-provider.test.ts","test/page-ownership.test.ts","test/publisher.test.ts","test/repository-analysis.test.ts","test/review-context.test.ts","test/run-compiled-tests.ts","test/scanner.test.ts","test/search.test.ts","test/update-changelog.test.ts","test/wiki-graph.test.ts"]
confidence: "high"
page_state: "generated"
---
# Testing Strategy

## Detected test files

- [test/cli.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/cli.test.ts)
- [test/compiler-eval.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/compiler-eval.test.ts)
- [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/compiler.test.ts)
- [test/context-assembler.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/context-assembler.test.ts)
- [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/docs-linter.test.ts)
- [test/extension.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/extension.test.ts)
- [test/extractors-go.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/extractors-go.test.ts)
- [test/extractors-rust.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/extractors-rust.test.ts)
- [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/extractors-utils.test.ts)
- [test/fixtures/compiler-e2e/basic-node-service/repo/.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/.github/workflows/ci.yml)
- [test/fixtures/compiler-e2e/basic-node-service/repo/infra/deploy.js](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/infra/deploy.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/package-lock.json](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/package-lock.json)
- [test/fixtures/compiler-e2e/basic-node-service/repo/package.json](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/package.json)
- [test/fixtures/compiler-e2e/basic-node-service/repo/packages/core/health.js](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/packages/core/health.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/routes.js](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/routes.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/test/api/server.test.js](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/basic-node-service/repo/test/api/server.test.js)
- [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/docs/operations.md](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/docs/operations.md)
- [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json)
- [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/README.md](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/README.md)
- [test/frontmatter.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/frontmatter.test.ts)
- [test/init-planner.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/init-planner.test.ts)
- [test/linter.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/linter.test.ts)
- [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/llm-provider.test.ts)
- [test/page-ownership.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/page-ownership.test.ts)
- [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/publisher.test.ts)
- [test/repository-analysis.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/repository-analysis.test.ts)
- [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/review-context.test.ts)
- [test/run-compiled-tests.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/run-compiled-tests.ts)
- [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/scanner.test.ts)
- [test/search.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/search.test.ts)
- [test/update-changelog.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/update-changelog.test.ts)
- [test/wiki-graph.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/wiki-graph.test.ts)
- [test/wiki-patch.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/wiki-patch.test.ts)
- [test/wiki-query.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/wiki-query.test.ts)

## Test-to-source mappings

- Mapped tests: 17
- Source files covered: 17

| Test | Source files | Heuristics |
| --- | --- | --- |
| [test/cli.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/cli.test.ts) | [src/cli.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/cli.ts) | filename_affinity |
| [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/compiler.test.ts) | [src/compiler.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/compiler.ts) | filename_affinity |
| [test/context-assembler.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/context-assembler.test.ts) | [src/context-assembler.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/context-assembler.ts) | filename_affinity |
| [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/docs-linter.test.ts) | [src/docs-linter.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/docs-linter.ts) | filename_affinity |
| [test/extension.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/extension.test.ts) | [src/extension.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/extension.ts) | filename_affinity |
| [test/frontmatter.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/frontmatter.test.ts) | [src/frontmatter.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/frontmatter.ts) | filename_affinity |
| [test/linter.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/linter.test.ts) | [src/linter.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/linter.ts) | filename_affinity |
| [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/llm-provider.test.ts) | [src/llm-provider.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/llm-provider.ts) | filename_affinity |
| [test/page-ownership.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/page-ownership.test.ts) | [src/page-ownership.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/page-ownership.ts) | filename_affinity |
| [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/publisher.test.ts) | [src/publisher.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/publisher.ts) | filename_affinity |
| [test/repository-analysis.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/repository-analysis.test.ts) | [src/repository-analysis.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/repository-analysis.ts) | filename_affinity |
| [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/review-context.test.ts) | [src/review-context.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/review-context.ts) | filename_affinity |
| [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/scanner.test.ts) | [src/scanner.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/scanner.ts) | filename_affinity |
| [test/search.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/search.test.ts) | [src/search.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/search.ts) | filename_affinity |
| [test/wiki-graph.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/wiki-graph.test.ts) | [src/wiki-graph.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/wiki-graph.ts) | filename_affinity |
| [test/wiki-patch.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/wiki-patch.test.ts) | [src/wiki-patch.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/wiki-patch.ts) | filename_affinity |
| [test/wiki-query.test.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/test/wiki-query.test.ts) | [src/wiki-query.ts](https://github.com/mfittko/repo-wiki/blob/66a869071b9dedc658ecc057e34a10e956024450/src/wiki-query.ts) | filename_affinity |
