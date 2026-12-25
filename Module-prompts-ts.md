---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "a7d0a546adac5131f20e942593125f6c459b9736"
page_state: "generated"
source_paths: ["src/prompts.ts"]
compiled_at: "2024-06-01T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `prompts.ts`

## Purpose

This module provides a collection of functions and types related to building and managing prompts within the codebase. It appears to focus on constructing various specialized prompts such as architecture, cross-cutting concerns, foundation, and module-specific prompts. The module also defines contexts and metadata structures that support prompt generation and usage.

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

These symbols represent the core API of the module, enabling construction of different prompt types and providing contextual information for prompt generation.

## Dependencies and imports

- The source card indicates that `src/prompts.ts` has no imports, suggesting this module is self-contained or relies on ambient/global types or runtime.

## Related tests

- No documentation cards or test references are provided for this module. It is unknown if there are dedicated tests for `prompts.ts`.

## Known gaps or open questions

- The exact behavior and implementation details of the prompt-building functions are not described here.
- There is no information about how these prompts are consumed or integrated into the larger system.
- The absence of imports raises questions about external dependencies or if this module is purely declarative.
- No test coverage or usage examples are documented, limiting understanding of practical application.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
