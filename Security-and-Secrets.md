---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "1aba241b3853458ea96d0bc8c8735017f07e3b4b"
compiled_at: "2026-12-25T10:11:26.862Z"
kind: "security"
claim_status: "grounded"
source_paths: [".env.example",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml","scripts/attach-review-context.mjs","src/compiler.ts","src/llm-provider.ts","src/publisher.ts","test/compiler.test.ts","test/docs-linter.test.ts","test/extractors-utils.test.ts","test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js","test/llm-provider.test.ts","test/publisher.test.ts","test/review-context.test.ts","test/scanner.test.ts","test/update-changelog.test.ts"]
confidence: "medium"
page_state: "generated"
---
# Security and Secrets

## Security-sensitive source areas

- [.env.example](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/.env.example) - configuration, source
- [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/.github/workflows/changelog-on-merge.yml) - ci, configuration
- [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/.github/workflows/changelog-release.yml) - ci, configuration
- [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/.github/workflows/review-context.yml) - ci, configuration
- [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/.github/workflows/wiki.yml) - ci, configuration
- [scripts/attach-review-context.mjs](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/scripts/attach-review-context.mjs) - configuration, source
- [src/compiler.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/src/compiler.ts) - api-surface, configuration, source
- [src/llm-provider.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/src/llm-provider.ts) - configuration, source
- [src/publisher.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/src/publisher.ts) - configuration, source
- [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/compiler.test.ts) - api-surface, configuration, test
- [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/docs-linter.test.ts) - api-surface, configuration, test
- [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/extractors-utils.test.ts) - api-surface, configuration, data-model, orm-model, test
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js) - api-surface, configuration, test
- [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/llm-provider.test.ts) - configuration, test
- [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/publisher.test.ts) - configuration, test
- [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/review-context.test.ts) - configuration, test
- [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/scanner.test.ts) - api-surface, configuration, data-model, orm-model, test
- [test/update-changelog.test.ts](https://github.com/mfittko/repo-wiki/blob/1aba241b3853458ea96d0bc8c8735017f07e3b4b/test/update-changelog.test.ts) - configuration, test

## Policy

- Do not copy secrets or private tokens into wiki pages.
- Cite source paths instead of embedding sensitive source content.
- Require human review before publishing changes to authentication, authorization, billing, or deployment documentation.
