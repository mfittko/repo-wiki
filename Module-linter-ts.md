---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "15a87785620ac6ef4fc70bcefd962ceb20f48eb1"
page_state: "generated"
source_paths: ["src/linter.ts"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `linter.ts`

## Purpose

This module provides linting functionality as indicated by the presence of the `lintWiki` symbol. It is implemented in TypeScript and serves as a source module within the codebase. The module likely performs linting operations on wiki content or related data structures, leveraging imported utilities and patterns.

## Source file list

- `src/linter.ts`

## Key symbols and entry points

- `lintWiki`: The primary exported symbol from this module, presumably the main function or object responsible for linting wiki content.

## Dependencies and imports

The module imports the following dependencies:

- `./frontmatter.js`: Likely used for parsing or handling frontmatter metadata in wiki pages.
- `./secret-patterns.js`: Possibly provides regex patterns or rules related to secrets detection or similar linting concerns.
- `./wiki-graph.js`: May be used for analyzing or traversing wiki page relationships or structure.
- `node:fs`: Node.js filesystem module, probably for reading or writing files during linting.
- `node:path`: Node.js path module, likely for handling file paths.

## Related tests

No documentation or test cards are currently associated with this module, and no explicit test files or test-related symbols are indicated in the source cards.

## Known gaps or open questions

- The exact behavior and API of `lintWiki` are not documented here.
- There are no associated test files or documentation cards, so the testing coverage and usage examples are unknown.
- The module's integration with other parts of the system or its invocation context is not specified.
- The purpose of imported modules like `secret-patterns.js` and `wiki-graph.js` in the linting process is inferred but not explicitly described.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
