---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "33298a7e571b71ac8760422f6a42380b6c00b68f"
compiled_at: "2026-12-26T07:44:07.424Z"
kind: "configuration"
claim_status: "grounded"
confidence: "high"
source_paths: [".env.example",".github/ISSUE_TEMPLATE/config.yml",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml","scripts/attach-review-context.mjs","src/compiler.ts","src/config.ts","src/llm-provider.ts","src/publisher.ts","src/utils/git.ts","test/accuracy.test.ts","test/compiler.test.ts","test/docs-linter.test.ts","test/extension.test.ts","test/extractors-utils.test.ts","test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js","test/llm-provider.test.ts","test/publisher.test.ts","test/review-context.test.ts","test/scanner.test.ts","test/search-questions.test.ts","test/update-changelog.test.ts"]
page_state: "generated"
---
# Configuration and Environment

## Detected configuration-related files

- [.env.example](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.env.example)
- [.github/ISSUE_TEMPLATE/config.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/ISSUE_TEMPLATE/config.yml)
- [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml)
- [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml)
- [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/review-context.yml)
- [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml)
- [scripts/attach-review-context.mjs](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/scripts/attach-review-context.mjs)
- [src/compiler.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/compiler.ts)
- [src/config.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/config.ts)
- [src/llm-provider.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/llm-provider.ts)
- [src/publisher.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/publisher.ts)
- [src/utils/git.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/utils/git.ts)
- [test/accuracy.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/accuracy.test.ts)
- [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/compiler.test.ts)
- [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/docs-linter.test.ts)
- [test/extension.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/extension.test.ts)
- [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/extractors-utils.test.ts)
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js)
- [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/llm-provider.test.ts)
- [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/publisher.test.ts)
- [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/review-context.test.ts)
- [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/scanner.test.ts)
- [test/search-questions.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/search-questions.test.ts)
- [test/update-changelog.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/update-changelog.test.ts)

## Explicit environment variables

- Unique variable names detected: 43
- Variable names: `API_KEY`, `API_TOKEN`, `APP_MODE`, `GH_TOKEN`, `GIT_COMMON_DIR`, `GIT_CONFIG`, `GIT_DIR`, `GIT_INDEX_FILE`, `GIT_OBJECT_DIRECTORY`, `GIT_WORK_TREE`, `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `GITHUB_WIKI_REMOTE`, `INPUT_VERSION`, `LLMWIKI_COMPILER_MODE`, `LLMWIKI_GIT_USER_EMAIL`, `LLMWIKI_GIT_USER_NAME`, `LLMWIKI_LLM_API_KEY`, `LLMWIKI_LLM_ARCHITECTURE_MAX_OUTPUT_TOKENS`, `LLMWIKI_LLM_ARCHITECTURE_MODEL`, `LLMWIKI_LLM_ARCHITECTURE_REASONING_EFFORT`, `LLMWIKI_LLM_ARCHITECTURE_TIMEOUT_MS`, `LLMWIKI_LLM_BASE_URL`, `LLMWIKI_LLM_MAX_OUTPUT_TOKENS`, `LLMWIKI_LLM_MODEL`, `LLMWIKI_LLM_PROVIDER`, `LLMWIKI_LLM_REASONING_EFFORT`, `LLMWIKI_LLM_RETRIES`, `LLMWIKI_LLM_SYSTEM_PROMPT`, `LLMWIKI_LLM_SYSTEM_PROMPT_FILE`, `LLMWIKI_LLM_TEMPERATURE`, `LLMWIKI_LLM_TIMEOUT_MS`, `LLMWIKI_LLM_VALIDATION_RETRIES`, `LLMWIKI_PUBLISH_REMOTE`, `MODE`, `ORDER_LIMIT`, `PATH`, `PORT`, `PR_NUMBER`, `REPO_PATH`, `REPO_WIKI_MISSING_TEST_KEY`, `VERSION`, `VITE_HOST`

| Source file | Variables |
| --- | --- |
| [.env.example](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.env.example) | `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, `LLMWIKI_LLM_API_KEY` |
| [.github/workflows/changelog-on-merge.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-on-merge.yml) | `GH_TOKEN`, `PR_NUMBER` |
| [.github/workflows/changelog-release.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/changelog-release.yml) | `INPUT_VERSION`, `VERSION` |
| [.github/workflows/review-context.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/review-context.yml) | `GH_TOKEN` |
| [.github/workflows/wiki.yml](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/.github/workflows/wiki.yml) | `LLMWIKI_COMPILER_MODE`, `LLMWIKI_PUBLISH_REMOTE`, `MODE` |
| [scripts/attach-review-context.mjs](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/scripts/attach-review-context.mjs) | `GITHUB_REPOSITORY` |
| [src/compiler.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/compiler.ts) | `LLMWIKI_COMPILER_MODE` |
| [src/llm-provider.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/llm-provider.ts) | `LLMWIKI_COMPILER_MODE`, `LLMWIKI_LLM_API_KEY`, `LLMWIKI_LLM_ARCHITECTURE_MAX_OUTPUT_TOKENS`, `LLMWIKI_LLM_ARCHITECTURE_MODEL`, `LLMWIKI_LLM_ARCHITECTURE_REASONING_EFFORT`, `LLMWIKI_LLM_ARCHITECTURE_TIMEOUT_MS`, `LLMWIKI_LLM_BASE_URL`, `LLMWIKI_LLM_MAX_OUTPUT_TOKENS`, `LLMWIKI_LLM_MODEL`, `LLMWIKI_LLM_PROVIDER`, `LLMWIKI_LLM_REASONING_EFFORT`, `LLMWIKI_LLM_RETRIES`, `LLMWIKI_LLM_SYSTEM_PROMPT`, `LLMWIKI_LLM_SYSTEM_PROMPT_FILE`, `LLMWIKI_LLM_TEMPERATURE`, `LLMWIKI_LLM_TIMEOUT_MS`, `LLMWIKI_LLM_VALIDATION_RETRIES` |
| [src/publisher.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/publisher.ts) | `GITHUB_WIKI_REMOTE`, `LLMWIKI_GIT_USER_EMAIL`, `LLMWIKI_GIT_USER_NAME`, `LLMWIKI_PUBLISH_REMOTE` |
| [src/utils/git.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/src/utils/git.ts) | `GIT_COMMON_DIR`, `GIT_CONFIG`, `GIT_DIR`, `GIT_INDEX_FILE`, `GIT_OBJECT_DIRECTORY`, `GIT_WORK_TREE` |
| [test/accuracy.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/accuracy.test.ts) | `LLMWIKI_COMPILER_MODE` |
| [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/compiler.test.ts) | `LLMWIKI_COMPILER_MODE`, `LLMWIKI_LLM_API_KEY`, `LLMWIKI_LLM_PROVIDER`, `ORDER_LIMIT`, `REPO_WIKI_MISSING_TEST_KEY` |
| [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/docs-linter.test.ts) | `APP_MODE`, `LLMWIKI_LLM_BASE_URL`, `PORT` |
| [test/extension.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/extension.test.ts) | `GITHUB_WIKI_REMOTE`, `LLMWIKI_PUBLISH_REMOTE` |
| [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/extractors-utils.test.ts) | `API_KEY`, `API_TOKEN`, `LLMWIKI_LLM_BASE_URL`, `PORT`, `VITE_HOST` |
| [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js) | `APP_MODE`, `PORT` |
| [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/llm-provider.test.ts) | `LLMWIKI_LLM_MODEL` |
| [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/publisher.test.ts) | `GITHUB_WIKI_REMOTE`, `LLMWIKI_PUBLISH_REMOTE` |
| [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/review-context.test.ts) | `REPO_PATH` |
| [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/scanner.test.ts) | `APP_MODE`, `PATH`, `PORT` |
| [test/search-questions.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/search-questions.test.ts) | `LLMWIKI_COMPILER_MODE` |
| [test/update-changelog.test.ts](https://github.com/mfittko/repo-wiki/blob/33298a7e571b71ac8760422f6a42380b6c00b68f/test/update-changelog.test.ts) | `PATH` |
