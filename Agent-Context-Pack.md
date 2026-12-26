---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "daca89cf67180bc0dd7cf1ff443633849a8918d0"
compiled_at: "2026-12-26T03:51:43.805Z"
kind: "agent_context_pack"
claim_status: "grounded"
source_paths: [".devloops",".env.example",".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml",".gitignore","bin/repo-wiki.ts","LICENSE","package-lock.json","package.json","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","src/cli.ts","src/compiler.ts","src/config.ts","src/context-assembler.ts","src/data-model-signals.ts","src/docs-ingestor.ts","src/docs-linter.ts","src/docs-validation.ts","src/extension-install.ts","src/extension.ts","src/extractors.ts","src/frontmatter.ts","src/index.ts","src/init.ts","src/language.ts","src/linter.ts","src/llm-provider.ts","src/page-ownership.ts","src/planner.ts","src/prompts.ts","src/publisher.ts","src/repository-analysis.ts","src/review-context.ts","src/scanner.ts","src/search.ts","src/secret-patterns.ts","src/utils/fs.ts","src/utils/git.ts","src/wiki-graph.ts","src/wiki-patch.ts","src/wiki-query.ts","test/accuracy.test.ts"]
confidence: "medium"
page_state: "generated"
---
# Agent Context Pack

This page is the compact entry point for coding agents and developers.

## Repository snapshot

- Source: `https://github.com/mfittko/repo-wiki`
- Commit: `daca89cf67180bc0dd7cf1ff443633849a8918d0`
- Last compiled: `2026-12-26T03:51:43.798Z`
- Files scanned: 120

## Read first

1. [Architecture](Architecture.html)
2. [Build Test and Run](Build-Test-and-Run.html)
3. [Index](Index.html)
4. Relevant module page from the routing table below

## Task routing

| Task | Read these pages first |
|---|---|
| Work in Repository Root | [Repository Root](Repository-Root.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in CI and Automation | [CI and Automation](CI-and-Automation.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Documentation | [Documentation](Documentation.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Module utils | [Module utils](Module-utils.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Module cli.ts | [Module cli.ts](Module-cli-ts.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Module compiler.ts | [Module compiler.ts](Module-compiler-ts.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Module config.ts | [Module config.ts](Module-config-ts.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Module context-assembler.ts | [Module context-assembler.ts](Module-context-assembler-ts.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Module data-model-signals.ts | [Module data-model-signals.ts](Module-data-model-signals-ts.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |
| Work in Module docs-ingestor.ts | [Module docs-ingestor.ts](Module-docs-ingestor-ts.html), [Testing Strategy](Testing-Strategy.html), [Dependency Map](Dependency-Map.html) |

## Verification policy

Run the repository's own test, lint, and type-check commands when available. If commands are not detected, inspect package manifests and CI workflows before changing behavior.

## Confidence rule

The wiki is generated from source cards and documentation cards. Treat code, tests, CI, and config as authoritative when there is disagreement. Treat markdown documentation as useful but potentially stale unless marked validated.
