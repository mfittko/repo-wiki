---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "f5ccb9b7eac101ea173a12d2b2475e3f96cd0e8a"
compiled_at: "2026-12-26T04:34:58.859Z"
kind: "architecture"
claim_status: "grounded"
source_paths: [".devloops",".env.example",".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml",".gitignore","bin/repo-wiki.ts","LICENSE","package-lock.json","package.json","scripts/attach-review-context.mjs","scripts/update-changelog.mjs","src/cli.ts","src/compiler.ts","src/config.ts","src/context-assembler.ts","src/data-model-signals.ts","src/docs-ingestor.ts","src/docs-linter.ts","src/docs-validation.ts","src/extension-install.ts","src/extension.ts","src/extractors.ts","src/frontmatter.ts","src/index.ts","src/init.ts","src/language.ts","src/linter.ts","src/llm-provider.ts","src/page-ownership.ts","src/planner.ts","src/prompts.ts","src/publisher.ts","src/repository-analysis.ts","src/review-context.ts","src/scanner.ts","src/search.ts","src/secret-patterns.ts","src/utils/fs.ts","src/utils/git.ts","src/wiki-graph.ts","src/wiki-patch.ts","src/wiki-query.ts","test/accuracy.test.ts"]
confidence: "medium"
page_state: "generated"
---
# Architecture

This page is a first-pass architecture summary based on repository structure. The production compiler should replace this with an LLM-reviewed synthesis that uses source cards and targeted code excerpts.

## Structural map

```mermaid
flowchart TD
  Repo[Repository at f5ccb9b7]
  Repo --> M0[Folder test]
  Repo --> M1[CI and Automation]
  Repo --> M2[Documentation]
  Repo --> M3[Repository Root]
  Repo --> M4[Folder prompts]
  Repo --> M5[Folder scripts]
  Repo --> M6[Module utils]
  Repo --> M7[Folder .llmwiki]
  Repo --> M8[Folder .pi]
  Repo --> M9[Folder bin]
  Repo --> M10[Folder skills]
  Repo --> M11[Module cli.ts]
```

## Module groups

### Folder test

- Files: 36
- Dominant categories: test
- Dominant languages: TypeScript, YAML, JavaScript, JSON, Markdown
- Important reasons: api-surface, configuration, data-model, orm-model, package-manifest, readme, test

### CI and Automation

- Files: 19
- Dominant categories: docs, source, ci
- Dominant languages: Markdown, YAML
- Important reasons: ci, configuration, docs, source

### Documentation

- Files: 15
- Dominant categories: docs
- Dominant languages: Markdown
- Important reasons: docs

### Repository Root

- Files: 10
- Dominant categories: source, docs, package
- Dominant languages: Text, Markdown, JSON
- Important reasons: configuration, docs, package, package-manifest, readme, source

### Folder prompts

- Files: 3
- Dominant categories: docs
- Dominant languages: Markdown
- Important reasons: docs

### Folder scripts

- Files: 2
- Dominant categories: source
- Dominant languages: JavaScript
- Important reasons: configuration, source

### Module utils

- Files: 2
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: configuration, source

### Folder .llmwiki

- Files: 1
- Dominant categories: docs
- Dominant languages: Markdown
- Important reasons: data-model, docs

### Folder .pi

- Files: 1
- Dominant categories: docs
- Dominant languages: Markdown
- Important reasons: docs

### Folder bin

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Folder skills

- Files: 1
- Dominant categories: docs
- Dominant languages: Markdown
- Important reasons: docs

### Module cli.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module compiler.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: configuration, source

### Module config.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module context-assembler.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module data-model-signals.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module docs-ingestor.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module docs-linter.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module docs-validation.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module extension-install.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module extension.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module extractors.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module frontmatter.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module index.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module init.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module language.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module linter.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module llm-provider.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: configuration, source

### Module page-ownership.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module planner.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module prompts.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module publisher.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: configuration, source

### Module repository-analysis.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module review-context.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module scanner.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module search.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module secret-patterns.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module wiki-graph.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module wiki-patch.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source

### Module wiki-query.ts

- Files: 1
- Dominant categories: source
- Dominant languages: TypeScript
- Important reasons: source


## Architecture signals

- Module groups: 40
- Dependency edges: 166
- Route-bearing files: 0
- Config-bearing files: 21
- Data-model files: 2
- Security-sensitive files: 0
- Infrastructure files: 1
