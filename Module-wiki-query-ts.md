---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: ["src/wiki-query.ts"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module: wiki-query.ts

## Purpose

This module provides functionality for constructing, formatting, and querying wiki-related data structures and explanations. It includes utilities to build and format wiki explanations and query answers, as well as to find and handle graph paths relevant to wiki content. The module appears to be a core part of handling wiki queries and explanations within the source codebase.

## Source file list

- `src/wiki-query.ts`

## Key symbols and entry points

- **Functions:**
  - `buildWikiExplanation` — Constructs a wiki explanation object or structure.
  - `buildWikiQueryAnswer` — Builds an answer to a wiki query.
  - `defaultGraphPathForWiki` — Provides a default graph path used in wiki queries.
  - `findWikiGraphPath` — Finds a graph path relevant to a wiki query.
  - `formatWikiExplanation` — Formats a wiki explanation for output or display.
  - `formatWikiGraphPath` — Formats a wiki graph path.
  - `formatWikiQueryAnswer` — Formats the answer to a wiki query.

- **Types / Interfaces:**
  - `WikiEvidence` — Represents evidence used in wiki explanations or queries.
  - `WikiExplanation` — Represents a structured explanation related to wiki content.
  - `WikiGraphPathResult` — Represents the result of finding a graph path in the wiki context.

## Dependencies and imports

- Internal modules:
  - `./search.js` — Likely provides search-related utilities or functions.
  - `./wiki-graph.js` — Likely provides graph-related utilities or data structures for wiki content.

- Node.js built-in modules:
  - `node:fs` — File system operations.
  - `node:path` — Path utilities.

## Related tests

No documentation or test cards were found related to this module in the provided source cards. It is unclear if dedicated tests exist for this module.

## Known gaps or open questions

- There is no explicit documentation or test coverage information available for this module.
- The exact nature and structure of the wiki explanations, graph paths, and query answers are not detailed beyond their symbol names.
- The interaction between this module and the imported modules (`search.js` and `wiki-graph.js`) is not described in detail.
- The module's role within the larger system or application context is not specified.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
