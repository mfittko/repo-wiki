---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "3f31dbf0c428db0fdc5dc9d19f699ecdab9fdaf8"
page_state: "generated"
source_paths: ["src/utils/fs.ts","src/utils/git.ts"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# Module `utils`

## Purpose

The `utils` module provides utility functions related to filesystem operations and Git interactions. It is composed of two source files:

- `fs.ts` offers functionality for walking through files in the filesystem with configurable exclusions.
- `git.ts` provides functions to run Git commands and retrieve Git repository information such as commit details, remote URLs, and status.

This module serves as a foundational source category module implemented in TypeScript, facilitating common operations needed by other parts of the codebase that interact with the filesystem and Git repositories.

## Source file list

- `src/utils/fs.ts`  
  Implements file system utilities including `walkFiles` and a default exclusion list `DEFAULT_WALK_EXCLUDES`.

- `src/utils/git.ts`  
  Implements Git-related utilities including `runGit`, `getGitCommit`, `getGitRemote`, and `getGitStatus`.

## Key symbols and entry points

### From `src/utils/fs.ts`

- `DEFAULT_WALK_EXCLUDES`  
  A predefined list of file or directory patterns to exclude during file walking operations.

- `walkFiles`  
  A function to recursively walk through files in a directory, respecting exclusion patterns.

### From `src/utils/git.ts`

- `runGit`  
  A utility function to execute Git commands via child processes.

- `getGitCommit`  
  Retrieves information about the current Git commit.

- `getGitRemote`  
  Retrieves the remote URL(s) configured for the Git repository.

- `getGitStatus`  
  Retrieves the current status of the Git repository.

## Dependencies and imports

- `src/utils/fs.ts` imports:
  - `node:fs` — Node.js filesystem module for file operations.
  - `node:path` — Node.js path module for handling file paths.

- `src/utils/git.ts` imports:
  - `node:child_process` — Node.js module to spawn child processes for running Git commands.
  - `node:util` — Node.js utility module, likely for promisifying or other helper functions.

## Related tests

No explicit test files or test-related documentation cards are present for this module in the current source data.

## Known gaps or open questions

- There is no documentation or test coverage information available for this module.
- The exact behavior and configuration options of `walkFiles` and Git utility functions are not detailed here.
- The repository remote URL and commit SHA are placeholders and should be updated to reflect the actual source repository and commit.
- Further integration or usage examples would help clarify the intended usage patterns of these utilities.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
