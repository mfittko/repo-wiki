---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "33298a7e571b71ac8760422f6a42380b6c00b68f"
compiled_at: "2026-12-26T07:44:07.424Z"
kind: "security"
claim_status: "grounded"
source_paths: [".env.example",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml","scripts/attach-review-context.mjs","src/compiler.ts","src/llm-provider.ts","src/publisher.ts","src/utils/git.ts","test/accuracy.test.ts","test/compiler.test.ts","test/docs-linter.test.ts","test/extension.test.ts","test/extractors-utils.test.ts","test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js","test/llm-provider.test.ts","test/publisher.test.ts","test/review-context.test.ts","test/scanner.test.ts","test/search-questions.test.ts","test/update-changelog.test.ts"]
confidence: "medium"
page_state: "generated"
---
# Security and Secrets

## Security-sensitive source areas

- [.env.example](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.env.example) - configuration, source
- [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml) - ci, configuration
- [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml) - ci, configuration
- [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/review-context.yml) - ci, configuration
- [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml) - ci, configuration
- [scripts/attach-review-context.mjs](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/scripts/attach-review-context.mjs) - configuration, source
- [src/compiler.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/compiler.ts) - configuration, source
- [src/llm-provider.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/llm-provider.ts) - configuration, source
- [src/publisher.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/publisher.ts) - configuration, source
- [src/utils/git.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/utils/git.ts) - configuration, source
- [test/accuracy.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/accuracy.test.ts) - configuration, test
- [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/compiler.test.ts) - configuration, test
- [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/docs-linter.test.ts) - configuration, test
- [test/extension.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/extension.test.ts) - configuration, test
- [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/extractors-utils.test.ts) - configuration, data-model, orm-model, test
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js) - configuration, test
- [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/llm-provider.test.ts) - configuration, test
- [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/publisher.test.ts) - configuration, test
- [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/review-context.test.ts) - configuration, test
- [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/scanner.test.ts) - configuration, data-model, orm-model, test
- [test/search-questions.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/search-questions.test.ts) - configuration, test
- [test/update-changelog.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/update-changelog.test.ts) - configuration, test
