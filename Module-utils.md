---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "7736e2a71834e339d7efc53944c277e4b571a02c"
page_state: "generated"
source_paths: ["src/utils/fs.ts","src/utils/git.ts"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `utils`

## Purpose

The `utils` module provides utility functions related to filesystem operations and Git command interactions. It serves as a foundational source module offering reusable helpers for file traversal and Git repository status management.

- `src/utils/fs.ts` focuses on filesystem utilities, including walking files with exclusion patterns.
- `src/utils/git.ts` provides functions to run Git commands and retrieve Git repository information such as commit hashes, remote URLs, and status.

## Source file list

- `src/utils/fs.ts`  
- `src/utils/git.ts`  

## Key symbols and entry points

### From `src/utils/fs.ts`

- `DEFAULT_WALK_EXCLUDES` — Default patterns or paths to exclude when walking files.
- `walkFiles` — Function to recursively walk through files in a directory, respecting exclusion rules.

### From `src/utils/git.ts`

- `runGit` — Executes Git commands via child processes.
- `getGitCommit` — Retrieves the current Git commit hash.
- `getGitRemote` — Obtains the Git remote repository URL.
- `getGitStatus` — Fetches the current Git status information.

## Dependencies and imports

- `src/utils/fs.ts` imports:
  - `node:fs` — Node.js filesystem module.
  - `node:path` — Node.js path utilities.

- `src/utils/git.ts` imports:
  - `node:child_process` — For spawning Git command processes.
  - `node:util` — Utility functions, likely for promisifying child process calls.

## Related tests

No explicit test files or test-related documentation cards are present for this module.

## Known gaps or open questions

- There is no documentation or test coverage information available for this module.
- The exact behavior and configuration of `DEFAULT_WALK_EXCLUDES` and how `walkFiles` handles edge cases are not detailed.
- The error handling and output formats of the Git utility functions are not described.
- The repository remote URL and commit SHA for the source are unspecified, limiting traceability.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
