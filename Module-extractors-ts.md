---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: ["src/extractors.ts"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `extractors.ts`

## Purpose

This module provides a collection of functions designed to analyze and extract various elements from source code, particularly TypeScript and Go codebases. It focuses on identifying runtime hints, environment variables, exported symbols, package information, imports, and different "surface" abstractions such as migrations, models, and routes. These extraction utilities facilitate deeper introspection and processing of source files for tooling or code analysis purposes.

## Source file list

- `src/extractors.ts`

## Key symbols and entry points

- `detectRuntimeHints` — Identifies runtime-specific hints embedded in source code.
- `extractEnvironmentVariables` — Extracts environment variable declarations or usages.
- `extractExportedSymbols` — Retrieves symbols explicitly exported from a module.
- `extractGoPackage` — Extracts package information from Go source files.
- `extractImports` — Parses and extracts import statements.
- `extractMigrationSurfaces` — Extracts migration-related abstractions or definitions.
- `extractModelSurfaces` — Extracts model-related abstractions or definitions.
- `extractRouteSurfaces` — Extracts route-related abstractions or definitions.
- `extractSymbols` — General symbol extraction utility.

## Dependencies and imports

- `path` — Node.js path module, used for file path manipulations.
- `typescript` — TypeScript compiler API, used for parsing and analyzing TypeScript source code.

## Related tests

No explicit test files or test-related documentation cards are associated with this module in the current source data.

## Known gaps or open questions

- There is no documentation or test coverage information available for this module.
- The exact nature and structure of the "surface" abstractions (migration, model, route) are not detailed.
- The module's integration context or how these extractors are consumed by other parts of the system is not specified.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
