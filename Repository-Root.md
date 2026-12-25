---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "e5eae6b73201d4191832a92b849e92a06fa53d1b"
compiled_at: "2026-12-25T10:21:02.125Z"
kind: "module"
module: "Repository Root"
claim_status: "grounded"
confidence: "high"
source_paths: [".devloops",".env.example",".gitignore",".llmwiki/schema.md",".pi/AGENTS.md",".tsbuildinfo","AGENTS.md","CHANGELOG.md","LICENSE","README.md","bin/repo-wiki.ts","package-lock.json","package.json","prompts/compiler.md","prompts/lint.md","prompts/page-templates.md","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","skills/repo-wiki-cli/SKILL.md","test/cli.test.ts"]
page_state: "generated"
---
# Repository Root

## Purpose

Generated first-pass page for files grouped under Repository Root. This should be refined by the LLM compiler using source cards and targeted source excerpts.

## Signals

- Files: 55
- Categories: source, docs, package, test
- Languages: Text, Markdown, TypeScript, JSON, JavaScript, YAML
- Runtime hints: background-work, environment-variable, data-model, orm-model, deployment
- Reasons: api-surface, configuration, data-model, docs, orm-model, package, package-manifest, readme, source, test

## Source files

- [.devloops](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/.devloops)
- [.env.example](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/.env.example)
- [.gitignore](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/.gitignore)
- [.llmwiki/schema.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/.llmwiki/schema.md)
- [.pi/AGENTS.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/.pi/AGENTS.md)
- [.tsbuildinfo](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/.tsbuildinfo)
- [AGENTS.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/AGENTS.md)
- [CHANGELOG.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/CHANGELOG.md)
- [LICENSE](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/LICENSE)
- [README.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/README.md)
- [bin/repo-wiki.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/bin/repo-wiki.ts)
- [package-lock.json](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/package-lock.json)
- [package.json](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/package.json)
- [prompts/compiler.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/prompts/compiler.md)
- [prompts/lint.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/prompts/lint.md)
- [prompts/page-templates.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/prompts/page-templates.md)
- [scripts/attach-review-context.mjs](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/scripts/attach-review-context.mjs)
- [scripts/update-changelog.mjs](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/scripts/update-changelog.mjs)
- [skills/repo-wiki-cli/SKILL.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/skills/repo-wiki-cli/SKILL.md)
- [test/cli.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/cli.test.ts)
- [test/compiler-eval.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/compiler-eval.test.ts)
- [test/compiler.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/compiler.test.ts)
- [test/context-assembler.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/context-assembler.test.ts)
- [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/docs-linter.test.ts)
- [test/extension.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/extension.test.ts)
- [test/extractors-go.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/extractors-go.test.ts)
- [test/extractors-rust.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/extractors-rust.test.ts)
- [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/extractors-utils.test.ts)
- [test/fixtures/compiler-e2e/basic-node-service/repo/.github/workflows/ci.yml](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/.github/workflows/ci.yml)
- [test/fixtures/compiler-e2e/basic-node-service/repo/infra/deploy.js](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/infra/deploy.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/package-lock.json](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/package-lock.json)
- [test/fixtures/compiler-e2e/basic-node-service/repo/package.json](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/package.json)
- [test/fixtures/compiler-e2e/basic-node-service/repo/packages/core/health.js](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/packages/core/health.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/routes.js](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/routes.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/services/api/server.js)
- [test/fixtures/compiler-e2e/basic-node-service/repo/test/api/server.test.js](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/basic-node-service/repo/test/api/server.test.js)
- [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/README.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/README.md)
- [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/docs/operations.md](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/docs/operations.md)
- [test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/fixtures/compiler-e2e/docs-only-module-downgrade/repo/package.json)
- [test/frontmatter.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/frontmatter.test.ts)
- [test/init-planner.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/init-planner.test.ts)
- [test/linter.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/linter.test.ts)
- [test/llm-provider.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/llm-provider.test.ts)
- [test/page-ownership.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/page-ownership.test.ts)
- [test/publisher.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/publisher.test.ts)
- [test/repository-analysis.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/repository-analysis.test.ts)
- [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/review-context.test.ts)
- [test/run-compiled-tests.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/run-compiled-tests.ts)
- [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/scanner.test.ts)
- [test/search.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/search.test.ts)
- [test/update-changelog.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/update-changelog.test.ts)
- [test/wiki-graph.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/wiki-graph.test.ts)
- [test/wiki-patch.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/wiki-patch.test.ts)
- [test/wiki-query.test.ts](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/test/wiki-query.test.ts)
- [tsconfig.json](https://github.com/mfittko/repo-wiki/blob/e5eae6b73201d4191832a92b849e92a06fa53d1b/tsconfig.json)

## Related pages

- [Dependency Map](Dependency-Map.html)
- [Testing Strategy](Testing-Strategy.html)
- [Open Questions](Open-Questions.html)

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
