---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "a7d0a546adac5131f20e942593125f6c459b9736"
page_state: "generated"
source_paths: ["src/review-context.ts"]
compiled_at: "2024-06-05T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `review-context.ts`

## Purpose

This module provides functionality related to constructing and managing review contexts based on Git diffs and file changes. It includes utilities to parse Git diffs, extract changed file paths, and build structured bundles representing review contexts. These bundles can be formatted and manipulated to support code review workflows or related tooling.

## Source file list

- `src/review-context.ts`

## Key symbols and entry points

- **AdjacentFile**: Likely a type or class representing a file adjacent to a diff or review context.
- **buildReviewContextBundle**: Function to assemble a comprehensive review context bundle from diff data.
- **DiffFile**: Represents a file in a Git diff.
- **DiffHunk**: Represents a hunk (a contiguous block of changes) within a diff file.
- **DiffHunkLine**: Represents a single line within a diff hunk.
- **formatReviewContextBundle**: Function to format or serialize a review context bundle for output or further processing.
- **getChangedFilePaths**: Utility to extract the list of changed file paths from a Git diff.
- **getGitDiff**: Function to retrieve the Git diff data, presumably from the repository.
- **parseGitDiff**: Parses raw Git diff text into structured objects like DiffFile, DiffHunk, etc.
- **RelatedWikiPage**: Possibly a type or class linking review context data to related wiki pages.

## Dependencies and imports

This module imports from several internal utilities and modules:

- `./extractors.js`
- `./frontmatter.js`
- `./language.js`
- `./utils/fs.js`
- `./utils/git.js`
- Additionally, it imports from Node.js core module `fs` (file system).

These dependencies suggest the module interacts with file system operations, Git commands, language processing, and metadata extraction.

## Related tests

No explicit test files or test-related documentation cards are listed for this module. It is unclear if dedicated tests exist or are integrated elsewhere.

## Known gaps or open questions

- The module documentation and source cards do not specify detailed usage examples or API contracts.
- There is no information about error handling or edge cases in diff parsing or bundle building.
- The relationship and usage context of `RelatedWikiPage` within the review context workflow is not fully described.
- Absence of related tests or test coverage information leaves the robustness of the module uncertain.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
