---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "a7d0a546adac5131f20e942593125f6c459b9736"
page_state: "generated"
source_paths: ["src/publisher.ts"]
compiled_at: "2024-06-05T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `publisher.ts`

## Purpose

This module provides functionality related to publishing content to GitHub Wikis. It includes configuration for different publish targets, policies for frontmatter handling, and utilities to rewrite internal wiki links. The main entry point is a function to publish wiki content, supporting various options and environment-driven configuration.

## Source file list

- `src/publisher.ts`

## Key symbols and entry points

- **defaultFrontmatterPolicyForTarget**: Defines default policies for handling frontmatter metadata depending on the publish target.
- **PUBLISH_TARGETS**: A collection or enumeration of supported publish targets.
- **PublishTarget**: Type or interface representing a publish target.
- **publishWiki**: Primary function to publish wiki content, likely orchestrating the publishing workflow.
- **PublishWikiOptions**: Options interface/type for configuring the publishing process.
- **rewriteInternalWikiLinks**: Utility function to adjust internal wiki links, ensuring they are correct post-publishing.

## Dependencies and imports

- Local modules:
  - `./frontmatter.js`
  - `./utils/fs.js`
  - `./utils/git.js`
- External modules:
  - Mermaid diagram library from CDN: `https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs`
- Node.js built-in modules:
  - `fs`
  - `os`
  - `path`

## Related tests

No explicit test files or test-related documentation cards are listed for this module.

## Known gaps or open questions

- No documentation cards or detailed usage examples are available.
- The exact behavior and configuration details of `publishWiki` and related policies are not described in the source cards.
- Environment variables such as `GITHUB_WIKI_REMOTE`, `LLMWIKI_GIT_USER_EMAIL`, `LLMWIKI_GIT_USER_NAME`, and `LLMWIKI_PUBLISH_REMOTE` are referenced as runtime hints but their usage and impact are not fully detailed.
- No information on error handling, logging, or integration with other modules.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
