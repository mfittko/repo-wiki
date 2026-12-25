---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "15a87785620ac6ef4fc70bcefd962ceb20f48eb1"
page_state: "generated"
source_paths: ["src/prompts.ts"]
compiled_at: "2024-06-01T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `prompts.ts`

## Purpose

This module provides a collection of functions and types related to building and managing prompts within the codebase. It includes utilities for constructing various specialized prompts such as architecture, cross-cutting concerns, foundation, and module-specific prompts. The module also defines context and metadata types that support prompt generation and usage.

## Source file list

- `src/prompts.ts`

## Key symbols and entry points

- **Functions:**
  - `buildArchitecturePrompt`
  - `buildCrossCuttingPrompt`
  - `buildFoundationPrompt`
  - `buildModulePrompt`
  - `buildPrompt`

- **Types / Interfaces:**
  - `BuiltPrompt`
  - `DocCardContext`
  - `MigrationContext`
  - `ModelContext`
  - `ModuleInfo`

These symbols represent the core API for constructing prompts and managing contextual information relevant to prompt generation.

## Dependencies and imports

- The source card indicates that `src/prompts.ts` has no imports, suggesting this module is self-contained or relies on ambient/global types or runtime.

## Related tests

- No documentation cards or test files are listed for this module, indicating that either tests are located elsewhere or have not been documented in the source metadata.

## Known gaps or open questions

- The absence of documented tests or usage examples limits understanding of how these prompt builders are integrated or invoked in the broader system.
- The exact nature and structure of the prompt-building functions and context types are not detailed here, requiring direct source inspection for deeper comprehension.
- The repository and commit information are unknown, which restricts traceability and versioning context.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
