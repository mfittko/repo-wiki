---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "15a87785620ac6ef4fc70bcefd962ceb20f48eb1"
page_state: "generated"
source_paths: ["src/wiki-graph.ts"]
compiled_at: "2024-06-15T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module wiki-graph.ts

## Purpose

This module provides functionality to build and query a graph representation of a wiki structure. It includes utilities to index wiki pages, retrieve nodes and edges by various criteria, and determine relationships between pages. The module is implemented in TypeScript and is designed to work with file system paths and page states relevant to managed wiki content.

## Source file list

- `src/wiki-graph.ts`

## Key symbols and entry points

- `buildWikiGraphIndex`: Constructs an index representing the wiki graph.
- `getAdjacentNodes`: Retrieves nodes adjacent to a given node.
- `getEdgesByType`: Filters edges by their type.
- `getIncomingEdges`: Gets edges directed towards a specific node.
- `getManagedPagePaths`: Lists paths of pages managed within the wiki.
- `getNodeById`: Finds a node by its unique identifier.
- `getNodesByKind`: Retrieves nodes filtered by their kind/type.
- `getNodesByPath`: Finds nodes associated with a specific path.
- `getOutgoingEdges`: Gets edges originating from a specific node.
- `isManagedPageState`: Determines if a page state is managed within the wiki.

## Dependencies and imports

- Node.js built-in modules:
  - `fs` (file system operations)
  - `path` (path utilities)

## Related tests

No explicit test files or test-related documentation cards are listed for this module.

## Known gaps or open questions

- There is no documentation or test coverage information available.
- The exact structure and format of the wiki graph data are not detailed.
- The module's integration points or usage examples are not provided.
- The source repository and commit information are unknown, limiting traceability.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
