---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "3f31dbf0c428db0fdc5dc9d19f699ecdab9fdaf8"
page_state: "generated"
source_paths: ["src/compiler.ts"]
compiled_at: "2024-06-05T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module: compiler.ts

## Purpose

The `compiler.ts` module provides core functionality for compiling and managing the wiki content architecture. It exposes API surface elements related to the compilation process, configuration handling, and architectural decision computations. The module supports runtime configuration via environment variables and integrates HTTP route handlers for wiki page management.

## Source file list

- `src/compiler.ts`

## Key symbols and entry points

- **ArchDecision**: Represents architectural decisions within the compilation process.
- **compileWiki**: Main function responsible for compiling the wiki content.
- **computeArchDecision**: Computes architectural decisions based on input data and configuration.

## Dependencies and imports

The module imports several internal components to support its functionality:

- `./context-assembler.js`
- `./data-model-signals.js`
- `./docs-ingestor.js`
- `./docs-validation.js`
- `./frontmatter.js`
- Additional imports inferred from excerpt: `./llm-provider.js`, `./page-ownership.js`, `./search.js`

These dependencies suggest the module orchestrates context assembly, data modeling, documentation ingestion and validation, frontmatter processing, and integrates with language model providers and search/page ownership subsystems.

## Related tests

No explicit test files or test-related documentation cards are listed for this module. Further investigation may be required to identify or create tests covering the compilation logic.

## Known gaps or open questions

- The module's runtime behavior is influenced by the environment variable `LLMWIKI_COMPILER_MODE`, but details on the modes and their effects are not documented here.
- The HTTP route `DELETE Architecture.md` is registered with an unknown handler context (`pages`), suggesting partial or undocumented API surface.
- No documentation cards or detailed usage examples are currently available.
- The source repository and commit SHA are unknown, limiting traceability.
- Test coverage and integration points with other modules require clarification.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
