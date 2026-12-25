---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "a7d0a546adac5131f20e942593125f6c459b9736"
page_state: "generated"
source_paths: ["src/linter.ts"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `linter.ts`

## Purpose

This module provides linting functionality encapsulated by the symbol `lintWiki`. It is implemented in TypeScript and serves as a source-level component within the codebase. The module likely performs linting operations on wiki content or related files, as suggested by its name and the imported dependencies.

## Source file list

- `src/linter.ts`

## Key symbols and entry points

- `lintWiki`: The primary exported symbol from this module, representing the main linting functionality.

## Dependencies and imports

The module imports several internal and external dependencies:

- Internal modules:
  - `./frontmatter.js`
  - `./secret-patterns.js`
  - `./utils/fs.js`
  - `./wiki-graph.js`

- Node.js built-in modules:
  - `node:fs`
  - `node:path`

These dependencies suggest that the module interacts with file system operations, processes frontmatter metadata, applies secret pattern detection, and possibly integrates with a wiki graph structure.

## Related tests

No documentation or source cards indicate the presence of related test files or test cases for this module at this time.

## Known gaps or open questions

- The exact behavior and API of `lintWiki` are not documented in the available source cards.
- There is no explicit information about test coverage or usage examples.
- The role of each imported module in the linting process is not detailed.
- The environment or context in which this module operates is unspecified beyond the absence of environment hints.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
