---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "7736e2a71834e339d7efc53944c277e4b571a02c"
page_state: "generated"
source_paths: ["src/prompts.ts"]
compiled_at: "2024-06-05T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `prompts.ts`

## Purpose

This module provides a collection of functions and types related to building and managing prompts within the codebase. It appears to focus on constructing various categorized prompts such as architecture, cross-cutting concerns, foundation, and module-specific prompts. The module also defines contexts and metadata structures that support prompt generation and usage.

The symbols exported suggest that this module is central to prompt construction workflows, likely used to generate structured prompts for documentation, migration, modeling, or other domain-specific tasks.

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

These symbols represent the main API surface of the module, with the `build*Prompt` functions likely serving as entry points for generating different categories of prompts. The context types provide structured data inputs or environments for prompt construction.

## Dependencies and imports

- The source card notes that `src/prompts.ts` has no imports, indicating this module is self-contained or relies on ambient/global types or interfaces.

## Related tests

- No documentation cards or test files are listed for this module, so no explicit test coverage or related test modules are known from the provided data.

## Known gaps or open questions

- The exact implementation details and usage scenarios of the prompt-building functions are not described.
- There is no information on how these prompts are consumed or integrated into larger workflows.
- Absence of related tests or documentation leaves open questions about validation and usage examples.
- The repository and commit information are unknown, limiting traceability.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
