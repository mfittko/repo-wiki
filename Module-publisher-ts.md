---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: ["src/publisher.ts"]
compiled_at: "2024-06-01T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `publisher.ts`

## Purpose

The `publisher.ts` module provides functionality related to publishing content to GitHub Wikis. It includes configuration and source code to manage publishing targets, policies for frontmatter metadata, and utilities to rewrite internal wiki links. The module supports environment-variable-driven configuration for Git remotes and user identity, facilitating automated or scripted publishing workflows.

## Source file list

- `src/publisher.ts`

## Key symbols and entry points

- **defaultFrontmatterPolicyForTarget**: Defines default policies for frontmatter metadata depending on the publishing target.
- **PUBLISH_TARGETS**: A collection or enumeration of supported publishing targets.
- **PublishTarget**: Type or interface representing a publishing target.
- **publishWiki**: Main function to publish content to a GitHub Wiki repository.
- **PublishWikiOptions**: Options interface/type for configuring the `publishWiki` function.
- **rewriteInternalWikiLinks**: Utility function to rewrite internal links within wiki content to ensure correct linking after publishing.

## Dependencies and imports

- Local modules:
  - `./frontmatter.js` — likely handles frontmatter metadata processing.
  - `./utils/git.js` — utilities for Git operations.
- External libraries:
  - `https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs` — Mermaid diagram rendering library.
- Node.js built-in modules:
  - `fs` — filesystem operations.
  - `os` — operating system utilities.
  - `path` — path utilities.

## Related tests

No documentation or source cards indicate the presence of related tests for this module.

## Known gaps or open questions

- No explicit test coverage or test files are documented.
- The exact behavior and configuration details of `defaultFrontmatterPolicyForTarget` and `PUBLISH_TARGETS` are not detailed.
- The interaction with environment variables (`GITHUB_WIKI_REMOTE`, `LLMWIKI_GIT_USER_EMAIL`, `LLMWIKI_GIT_USER_NAME`, `LLMWIKI_PUBLISH_REMOTE`) suggests runtime configuration, but specifics on their usage and defaults are not provided.
- No documentation cards or usage examples are available to clarify typical usage patterns.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
