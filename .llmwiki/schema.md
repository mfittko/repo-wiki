# LLM Wiki Schema

This file defines how repository source code is compiled into wiki pages.

## Source of truth

The source repository at the pinned commit is authoritative. Generated wiki pages are derived artifacts.

## Scanned files

- In a Git repository, the scan reads the tracked files from the working folder. It leaves out excluded files, symbolic links, deleted files and, by default, submodules.
- `source.suppress_nested_repositories=false` includes the tracked files of submodules.
- If Git tracks no file in the folder, the scan walks the folder and the commit is `unknown`.
- `--head` must name the checked-out commit. Any other value stops the scan before a write. The manifest stores the full commit hash.

## Required pages

```text
Home.md
_Sidebar.md
Index.md
Log.md
Agent-Context-Pack.md
Repository-Overview.md
Architecture.md
Build-Test-and-Run.md
Open-Questions.md
```

## Page policy

- Prefer updating existing pages over creating new pages.
- Keep pages concise enough for coding agents to read.
- Preserve marked human sections.
- Add uncertain claims to `Open-Questions.md`.
- Cite source paths for material claims.
- Do not copy secrets or private tokens.

## Human-maintained block

```md
<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
```

## Generated page frontmatter

```yaml
---
source_repo: "owner/repo"
source_commit: "abc123"
compiled_at: "2026-05-06T00:00:00.000Z"
page_state: "generated"
kind: "module"
source_paths:
  - "src/example.ts"
---
```

`source_dirty: true` follows `source_commit` when a tracked file that is not excluded has uncommitted changes. The manifest then has `dirty: true`. Pages from a clean checkout do not have the field. If submodules are scanned, any change to a tracked file in a submodule sets the mark, also when the file is excluded. Git does not report changes in files with the `skip-worktree` or `assume-unchanged` flag, so these changes do not set the mark.

`page_state` is emitted for generated pages, including `_Sidebar.md`, and may be `generated`, `mixed`, or `human-owned`. Pages marked `human-owned` or `owned_by: "human"` are skipped by the compiler; generated pages with non-empty preserved HUMAN_NOTES are rewritten as `mixed`. Existing pages without repo-wiki ownership metadata are treated as unmanaged and are not overwritten or adopted by default; adoption must be explicit by adding generated frontmatter/ownership metadata.

## Old pages

- `repo-wiki compile` and `repo-wiki run` delete each markdown file at the top level of the wiki folder that has the state `generated` and is not a page of the plan. Text outside the `HUMAN_NOTES` block is deleted with the page. The summary field `removed_pages` lists these files.
- A page with `source_commit` counts as generated. The author of a hand-written page with `source_commit` must set `page_state: "human-owned"` to keep it.
- Pages with the state `mixed`, `human-owned` or `unmanaged` stay. Pages with a damaged `HUMAN_NOTES` block (only one marker, or a second block), symbolic links and files in subfolders also stay.
- Each repository needs its own wiki folder. A compile deletes the generated pages of another repository in the same folder.
- `repo-wiki lint` reports the warning `page-not-in-graph` for each top-level page that has `source_commit` and is not a page of the graph artifact. Without a graph artifact of a supported schema, lint does not report this warning.

## Graph artifact contract

`repo-wiki compile` also writes a deterministic graph artifact to `.llmwiki/graph.json`.

- `schema_version`: currently `1`
- node kinds: `page`, `source`, `documentation`, `module`
- node IDs:
  - `page:<wiki-page-path>` for wiki pages
  - `source:<repo-path>` for source files
  - `documentation:<repo-path>` for documentation files; legacy `source:<repo-path>` documentation IDs are still accepted by the loader for compatibility
  - `module:<stable-module-id>` for planner/compiler module records
- edge kinds and endpoint rules:
  - `wiki_link`: `page` -> `page`
  - `provenance`: `page` -> `source` or `documentation`
  - `affects`: `source`, `documentation`, or `module` -> `page`
  - `owns`: `module` -> `page`, `source`, or `documentation`

The graph artifact is an internal contract for planner/linter/incremental traversal helpers. It is additive and does not replace `.llmwiki/wiki` as the primary generated documentation artifact.

## Citation, provenance, and confidence policy

Material claims (repository behavior, commands, APIs, architecture, configuration, dependencies, tests, data models, operations, and security posture) should include at least one provenance signal:

- non-empty frontmatter `source_paths` for generated pages;
- source path/code span snippets such as `` `src/example.ts` ``;
- commit-pinned GitHub source links produced by compiler helpers;
- documentation-card paths when explicitly labeled as secondary/unvalidated evidence.

Hub/navigation pages (`Home.md`, `_Sidebar.md`, `Index.md`, `Log.md`) are exempt from provenance requirements.

Generated pages may include conservative page-level confidence metadata. The compiler sets these values on the pages that no LLM writes:

- `high`: a page for build and test commands, tests, dependencies, configuration or routes that contains at least one extracted fact. A fact is a script or CI command, a test mapping, an import, an environment variable name or a route.
- `medium`: a structural summary, for example counts, file lists and lists of exported names. Module pages and the data model page always have this value. The pages in the `high` rule have it when they contain no extracted fact.
- `low`: open questions, documentation debt, the wiki log, or explicitly unresolved claims.

## Lint gates

Error-level:

- missing required pages
- secret-like content
- invalid generated markdown
- missing source commit metadata
- broken required navigation links

Warning-level:

- orphan pages
- top-level pages that are not in the graph artifact
- missing source paths
- stale source hashes
- duplicate concept pages
- excessive page size
