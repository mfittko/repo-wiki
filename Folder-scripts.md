---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "22f503f7436e3608ef662f1e4a9d32398d40a4b5"
compiled_at: "2026-12-26T07:39:19.226Z"
kind: "module"
module: "Folder scripts"
claim_status: "grounded"
source_paths: ["scripts/attach-review-context.mjs","scripts/update-changelog.mjs"]
confidence: "medium"
page_state: "generated"
---
# Folder scripts

## Purpose

Files grouped under Folder scripts.

## Signals

- Files: 2
- Categories: source
- Languages: JavaScript
- Runtime hints: environment-variable
- Reasons: configuration, source

## Source files

The names after a file are its exports. If the scan found no export, they are the names that the file defines.

- [scripts/attach-review-context.mjs](https://github.com/mfittko/repo-wiki/blob/22f503f7436e3608ef662f1e4a9d32398d40a4b5/scripts/attach-review-context.mjs): `MARKER`, `execFileAsync`, `execGh`, `findExistingCommentId`, `main`, `parseArgs`, `resolveRepository`, `scriptDir`
- [scripts/update-changelog.mjs](https://github.com/mfittko/repo-wiki/blob/22f503f7436e3608ef662f1e4a9d32398d40a4b5/scripts/update-changelog.mjs): `CATEGORY_ORDER`, `CHANGELOG_PATH`, `DEFAULT_DATE`, `NO_CHANGELOG_PATTERNS`, `appendEntry`, `classifyPrimaryCategory`, `deriveChangelogEntries`, `deriveNoChangelogReason`, `detectChangedAreas`, `emitOrWriteChangelog`, `ensureChangelog`, `escapeRegExp`, `execFileAsync`, `extractCategoryItems`, `fetchPullRequestMetadata`, `findReleaseSection`, `isCategoryBody`, `main`, `mentionsAny`, `mergeReleaseBodies`, `normalizeChangelog`, `normalizePullRequestMetadata`, `normalizeSentence`, `parseArgs`, `parseCategoryBlocks`, `releaseUnreleased`, `renderCategoryBlocks`, `renderReleaseSection`, `resolvePullRequestMetadata`, `splitChangelog`, `stripConventionalPrefix`, `updateUnreleased`, `writeChangelog`

## Related pages

- [Dependency Map](Dependency-Map.html)
- [Testing Strategy](Testing-Strategy.html)
- [Open Questions](Open-Questions.html)

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
