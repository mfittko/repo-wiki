---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "8f96d19f82ff87803decbae183efb02b27d87496"
compiled_at: "2026-12-26T01:03:14.954Z"
kind: "security"
claim_status: "grounded"
source_paths: [".env.example",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml","scripts/attach-review-context.mjs","src/compiler.ts","src/llm-provider.ts","src/publisher.ts","test/accuracy.test.ts","test/compiler.test.ts","test/docs-linter.test.ts","test/extension.test.ts","test/extractors-utils.test.ts","test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js","test/llm-provider.test.ts","test/publisher.test.ts","test/review-context.test.ts","test/scanner.test.ts","test/update-changelog.test.ts"]
confidence: "medium"
page_state: "generated"
---
# Security and Secrets

## Security-sensitive source areas

- [.env.example](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/.env.example) - configuration, source
- [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/.github/workflows/changelog-on-merge.yml) - ci, configuration
- [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/.github/workflows/changelog-release.yml) - ci, configuration
- [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/.github/workflows/review-context.yml) - ci, configuration
- [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/.github/workflows/wiki.yml) - ci, configuration
- [scripts/attach-review-context.mjs](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/scripts/attach-review-context.mjs) - configuration, source
- [src/compiler.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/src/compiler.ts) - configuration, source
- [src/llm-provider.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/src/llm-provider.ts) - configuration, source
- [src/publisher.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/src/publisher.ts) - configuration, source
- [test/accuracy.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/accuracy.test.ts) - configuration, test
- [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/compiler.test.ts) - configuration, test
- [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/docs-linter.test.ts) - configuration, test
- [test/extension.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/extension.test.ts) - configuration, test
- [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/extractors-utils.test.ts) - configuration, data-model, orm-model, test
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js) - configuration, test
- [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/llm-provider.test.ts) - configuration, test
- [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/publisher.test.ts) - configuration, test
- [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/review-context.test.ts) - configuration, test
- [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/scanner.test.ts) - configuration, data-model, orm-model, test
- [test/update-changelog.test.ts](https://github.com/mfittko/repo-wiki/blob/8f96d19f82ff87803decbae183efb02b27d87496/test/update-changelog.test.ts) - configuration, test

## Policy

- Do not copy secrets or private tokens into wiki pages.
- Cite source paths instead of embedding sensitive source content.
- Require human review before publishing changes to authentication, authorization, billing, or deployment documentation.
