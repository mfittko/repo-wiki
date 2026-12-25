---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: ["src/wiki-graph.ts"]
compiled_at: "2024-06-15T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module wiki-graph.ts

## Purpose

This module provides functionality for constructing and querying a graph representation of a wiki structure. It includes utilities to build an index of wiki pages and their relationships, retrieve nodes and edges based on various criteria, and determine the state of managed pages. The module is implemented in TypeScript and serves as a core source component for managing wiki graph data.

## Source file list

- `src/wiki-graph.ts`

## Key symbols and entry points

- **buildWikiGraphIndex**: Constructs an index representing the wiki graph.
- **getAdjacentNodes**: Retrieves nodes adjacent to a given node.
- **getEdgesByType**: Filters edges by their type.
- **getIncomingEdges**: Retrieves edges incoming to a specified node.
- **getManagedPagePaths**: Returns paths of pages managed within the wiki.
- **getNodeById**: Finds a node by its unique identifier.
- **getNodesByKind**: Retrieves nodes filtered by their kind/type.
- **getNodesByPath**: Finds nodes based on their path.
- **getOutgoingEdges**: Retrieves edges outgoing from a specified node.
- **isManagedPageState**: Determines if a page state is managed within the wiki.

## Dependencies and imports

- Node.js built-in modules:
  - `fs` (file system operations)
  - `path` (path utilities)

## Related tests

No explicit test files or test-related documentation cards are associated with this module in the current source data.

## Known gaps or open questions

- There is no documentation or test coverage information available for this module.
- The exact structure and format of the wiki graph data and how it integrates with other parts of the system are not detailed.
- The module's runtime environment and usage context are not specified.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
