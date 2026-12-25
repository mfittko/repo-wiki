---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: ["src/frontmatter.ts"]
compiled_at: "2024-06-05T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `frontmatter.ts`

## Purpose

This module provides utilities and types for handling frontmatter blocks within text files. It includes functionality to extract, parse, and apply policies to frontmatter sections, which are commonly used to embed metadata in documents. The module supports parsing simple YAML objects and managing frontmatter policies to control how frontmatter content is interpreted and processed.

## Source file list

- `src/frontmatter.ts`

## Key symbols and entry points

- **applyFrontmatterPolicy**: Applies a specified frontmatter policy to a frontmatter block.
- **extractFrontmatterBlock**: Extracts the frontmatter block from a given text input.
- **FRONTMATTER_POLICIES**: A collection of predefined frontmatter policies.
- **FrontmatterBlock**: Type representing a frontmatter block.
- **FrontmatterPolicy**: Type defining the structure of a frontmatter policy.
- **isFrontmatterPolicy**: Type guard to check if an object is a frontmatter policy.
- **parseFrontmatterPolicy**: Parses a frontmatter policy from input data.
- **parseSimpleYamlObject**: Parses a simple YAML object from a string.
- **stripFrontmatter**: Removes the frontmatter block from a text input.

## Dependencies and imports

- Imports from `./secret-patterns.js`

## Related tests

No documentation or test cards were found for this module. It is unclear if dedicated tests exist for the frontmatter utilities.

## Known gaps or open questions

- The module documentation and tests are currently not available, limiting insight into usage examples and edge cases.
- The exact nature and definitions of the frontmatter policies in `FRONTMATTER_POLICIES` are not detailed here.
- The relationship and interaction with `./secret-patterns.js` are not elaborated, leaving the role of imported patterns unclear.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
