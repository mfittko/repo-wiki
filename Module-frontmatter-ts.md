---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "7736e2a71834e339d7efc53944c277e4b571a02c"
page_state: "generated"
source_paths: ["src/frontmatter.ts"]
compiled_at: "2024-06-05T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `frontmatter.ts`

## Purpose

This module provides utilities and types for handling frontmatter blocks within text files. It includes functionality to extract frontmatter sections, parse them according to defined policies, apply those policies, and strip frontmatter from content. The module supports working with YAML-like frontmatter and enforces or interprets frontmatter policies to ensure consistent processing.

## Source file list

- `src/frontmatter.ts`

## Key symbols and entry points

- **applyFrontmatterPolicy**: Applies a given frontmatter policy to a frontmatter block or content.
- **extractFrontmatterBlock**: Extracts the frontmatter block from a text source.
- **FRONTMATTER_POLICIES**: A collection of predefined frontmatter policies.
- **FrontmatterBlock**: Type representing a frontmatter block extracted from content.
- **FrontmatterPolicy**: Type defining the structure and rules of a frontmatter policy.
- **isFrontmatterPolicy**: Type guard to check if an object conforms to the FrontmatterPolicy type.
- **parseFrontmatterPolicy**: Parses a frontmatter policy from a given input.
- **parseSimpleYamlObject**: Parses a simple YAML object from a string, likely used for frontmatter content.
- **stripFrontmatter**: Removes the frontmatter block from a text source, returning the content without frontmatter.

## Dependencies and imports

- Imports from `./secret-patterns.js` (details of this dependency are not specified here but likely provide pattern matching or secret detection utilities used in frontmatter processing).

## Related tests

- No documentation or test cards were found for this module, so related tests are currently unknown or not documented.

## Known gaps or open questions

- The module documentation does not specify detailed behavior or examples of frontmatter policies.
- No test coverage or usage examples are documented, which limits understanding of practical application.
- The exact nature and contents of `./secret-patterns.js` and how it integrates with frontmatter processing remain unspecified.
- The module appears to focus on YAML-like frontmatter but does not clarify support for other frontmatter formats.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
