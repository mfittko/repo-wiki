---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "42be636737e055ad42e9cd0e175cfc2eb482b6f9"
compiled_at: "2026-12-26T08:08:45.547Z"
kind: "module"
module: "Module utils"
claim_status: "grounded"
source_paths: ["src/utils/fs.ts","src/utils/git.ts"]
confidence: "medium"
page_state: "generated"
---
# Module utils

## Purpose

Files grouped under Module utils.

## Signals

- Files: 2
- Categories: source
- Languages: TypeScript
- Runtime hints: environment-variable
- Reasons: configuration, source

## Source files

The names after a file are its exports. If the scan found no export, they are the names that the file defines.

- [src/utils/fs.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/src/utils/fs.ts): `DEFAULT_WALK_EXCLUDES`, `selectFiles`, `shouldExclude`, `walkFiles`
- [src/utils/git.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/src/utils/git.ts): `getGitCommit`, `getGitRemote`, `getGitStatus`, `isolatedGitEnv`, `isRepositoryWithoutCommit`, `listChangedPaths`, `listTrackedPaths`, `runGit`

## Imported by

- [src/docs-ingestor.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/src/docs-ingestor.ts)
- [src/publisher.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/src/publisher.ts)
- [src/review-context.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/src/review-context.ts)
- [src/scanner.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/src/scanner.ts)

## Related tests

- [test/compiler-eval.test.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/test/compiler-eval.test.ts)
- [test/docs-linter.test.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/test/docs-linter.test.ts)
- [test/extractors-utils.test.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/test/extractors-utils.test.ts)
- [test/review-context.test.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/test/review-context.test.ts)
- [test/scanner.test.ts](https://github.com/mfittko/repo-wiki/blob/42be636737e055ad42e9cd0e175cfc2eb482b6f9/test/scanner.test.ts)

## Related pages

- [Dependency Map](Dependency-Map.html)
- [Testing Strategy](Testing-Strategy.html)
- [Open Questions](Open-Questions.html)

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
