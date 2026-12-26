# repo-wiki

`repo-wiki` is a Node.js CLI and library that compiles a Git repository into a source-grounded wiki knowledge base for humans and coding agents.

It follows the LLM Wiki pattern described in `docs/PLAN.md`: scan the repository at a pinned commit, ingest markdown as secondary evidence, compile durable wiki pages, and lint the result before publishing. GitHub Wiki is the primary publication target today, and GitHub Pages is also supported.

## What it does

- scans repository files into source cards plus a manifest
- ingests markdown documentation into documentation cards
- validates documented commands, file paths, environment variables, and route/API claims
- plans and compiles local wiki pages under `.llmwiki/wiki/`
- builds a deterministic graph artifact under `.llmwiki/graph.json` for internal traversal and incremental mapping
- preserves `HUMAN_NOTES` and skips human-owned or unmanaged pages, in the local wiki and on the publish remote
- publishes the local wiki to either GitHub Wiki or GitHub Pages
- builds a deterministic offline search index under `.llmwiki/search/` and exposes `repo-wiki search`, `repo-wiki query`, `repo-wiki path`, and `repo-wiki explain`
- supports deterministic compilation and an LLM-assisted compilation path

## Current implementation scope

Today the package includes:

- a working CLI and library API
- bootstrap and incremental command flow (`incremental` is wired through the CLI, but scanning is still broad rather than diff-minimal)
- JavaScript/TypeScript AST-backed extraction for imports, symbols, exports, and route-adjacent surfaces
- regex/baseline extraction for Python, Go, Rust, and Ruby imports and symbols
- resolution of relative imports to repository files for JavaScript, TypeScript, and Python (for other languages, file edges can be missing from the dependency map)
- route detection for Express, Fastify, NestJS, Hono, Koa, tRPC, GraphQL, OpenAPI, and file-based route handlers. Test files add no routes. A call such as `name.get("/x")` counts only when a `const`, `let`, or `var` in the file assigns `name` directly from an Express, Fastify, Hono, Koa, or `Router` constructor call, or when `name` contains `koa`, `fastify`, `router`, `app`, or `server` in any letter case. The same rule covers `get`, `post`, `put`, `patch`, `delete`, `options`, `head`, `all`, and `use`
- migration/model detection for SQL-style migrations plus Prisma, TypeORM, Sequelize, and Mongoose-style model signals
- test-to-source mapping, package-script extraction, CI command extraction, dependency-edge analysis, and environment-variable collection
- documentation linting and a generated `Documentation-Debt-Report.md`
- GitHub Wiki and GitHub Pages publishing, including target-specific frontmatter handling
- LLM synthesis for module pages and `Architecture.md` behind a validated provider boundary

## Requirements

- Node.js 24+

## Installation

`@mfittko/repo-wiki` is published to the npm registry with each GitHub Release. After the first release, the supported downstream install path is:

```bash
npm install @mfittko/repo-wiki
```

For local verification or offline installs, you can also install from a tarball produced with `npm pack`:

```bash
tarball=$(npm pack | tail -n 1)
npm install "./$tarball"
```

After install, the runnable CLI is exposed through `dist/bin/repo-wiki.js` declared in `package.json#bin`:

```bash
npx repo-wiki --help
```

No clone or local build step is required for normal downstream consumption. The package guarantees the files listed in `package.json#files`, including `dist/`, `README.md`, `CHANGELOG.md`, `.llmwiki/schema.md`, and the `docs/`, `prompts/`, and `skills/` trees. Local development from a source clone should use `npm install` instead (the `prepare` script runs the build).

## Use as a pi extension

`@mfittko/repo-wiki` also ships as a [pi-coding-agent](https://github.com/earendil-works/pi-coding-agent) extension. The extension needs the pi package `@earendil-works/pi-coding-agent`, which `npm install @mfittko/repo-wiki` does not install. Install it separately. The CLI does not need it. After installing both packages, enable the extension and skill:

```bash
npm install @mfittko/repo-wiki
npx @mfittko/repo-wiki extension install
```

To install into the global pi agent directory instead of the current project:

```bash
npx @mfittko/repo-wiki extension install --global
```

If a previous shim or skill already exists at the target location, the installer refuses to overwrite it. Re-run with `--force` to replace:

```bash
npx @mfittko/repo-wiki extension install --force
```

Inside `pi`, run `/reload` to load the extension. You can then use the slash command and tools:

```
/repo_wiki scan --repo .
/repo_wiki compile --scan .llmwiki/run --plan .llmwiki/bootstrap-plan.json --wiki .llmwiki/wiki
/repo_wiki lint --wiki .llmwiki/wiki
```

Registered tools include:

- `repo_wiki_cli` – run raw CLI arguments
- `repo_wiki_scan`, `repo_wiki_plan`, `repo_wiki_compile`, `repo_wiki_lint`, `repo_wiki_publish`
- `repo_wiki_search`, `repo_wiki_query`, `repo_wiki_path`, `repo_wiki_explain`

The extension entrypoint is published as `@mfittko/repo-wiki/extension` and the skill is shipped in `skills/repo-wiki-cli/SKILL.md`.

## Quick start

Initialize a repository for repo-wiki:

```bash
npx repo-wiki init --repo . --write-agents
```

Run a full local bootstrap:

```bash
npx repo-wiki run \
  --mode bootstrap \
  --repo . \
  --scan .llmwiki/run \
  --plan .llmwiki/bootstrap-plan.json \
  --wiki .llmwiki/wiki
```

The default workflow writes:

- `.llmwiki/config.json`
- `.llmwiki/schema.md`
- `.llmwiki/run/manifest.json` and card artifacts
- `.llmwiki/wiki/*.md`
- `.llmwiki/graph.json`
- `.llmwiki/search/index.json`
- an optional agent pointer file when `--write-agents` is used

## Command surface

```text
repo-wiki init      Add .llmwiki config/schema files to a repository.
repo-wiki scan      Scan source files and markdown docs into cards and a manifest.
repo-wiki plan      Create a bootstrap or incremental wiki compilation plan.
repo-wiki lint-docs Validate ingested markdown documentation before compilation.
repo-wiki compile   Generate or update local wiki markdown pages, and delete old generated pages.
repo-wiki lint      Validate generated wiki pages.
repo-wiki publish   Publish local wiki pages to GitHub Wiki or GitHub Pages.
repo-wiki search    Search local wiki pages through the built-in offline index.
repo-wiki query     Answer from local wiki/search/graph evidence.
repo-wiki path      Traverse `.llmwiki/graph.json` between two nodes or paths.
repo-wiki explain   Explain a page or graph node with local evidence.
repo-wiki run       Run scan -> plan -> lint-docs -> compile -> lint, optionally followed by publish.
```

An unknown option stops the command with an error.

`run` blocks compilation and publish when `lint-docs` reports error-level issues.

### Scanned files and commit label

In a Git repository, the scan reads the tracked files in the `--repo` folder from the working folder. It does not read ignored or untracked files. It also leaves out:

- files that match the default excludes or `source.exclude` in `.llmwiki/config.json`. The list is in `config.source.effective_exclude` of the manifest
- symbolic links and files that are deleted from the working folder
- submodules, unless `source.suppress_nested_repositories` is `false`. The scan never reads untracked nested clones and worktrees

If Git tracks no file in the folder, the scan reads all files in the folder except the excluded ones. The commit is then `unknown`. This applies to a folder without Git and to an untracked folder inside another repository. In these cases, `source.suppress_nested_repositories` controls nested repositories, and the manifest lists the omitted ones in `suppressed_nested_repositories`. If the folder or one of its parent folders has a `.git` entry and Git cannot read the repository, the scan stops with an error. If the `git` program is missing, such a scan stops and tells you to install Git. A folder without a `.git` entry does not need the `git` program.

The manifest and each page name the checked-out commit. `--head` verifies this commit: it accepts any name of the checked-out commit, such as `HEAD`, a tag or a short hash, and the manifest stores the full hash. If the value is unknown or names another commit, the scan stops before it writes. Check out the commit that you want to scan, or omit `--head`. If Git tracks no file in the folder, `--head` always stops the scan. Omit it there.

If a tracked file that is not excluded has uncommitted changes, the manifest gets `dirty: true` and each page gets `source_dirty: true` in its frontmatter. The visible provenance block of a published page, or the page metadata list on GitHub Pages, then has a line for uncommitted changes. Clean output has none of these marks. The scan checks for changes before and after it reads the files. A change that is made and restored between both checks does not set the mark. If submodules are scanned, any change to a tracked file in a submodule sets the mark, also when the file is excluded. Git does not report changes in files with the `skip-worktree` or `assume-unchanged` flag, so these changes do not set the mark.

### Module pages and old pages

The plan has one page for each module. A module is a folder or file in `src`, `lib`, `apps`, `services` or `packages`, or one of the folders `infra`, `docs` and `.github`. Each other top-level folder is a module with the name `Folder <name>`. All other files at the root are in the module `Repository Root`. Equal names below `src` and `lib`, or below `apps` and `services`, are one module.

In the deterministic mode, a module page lists up to 80 files. Each file has up to 50 names after its link: its exports, or the names that the file defines if the scan found no export. Test files and languages without symbol extraction have no names. The section "Imported by" lists up to 50 files outside the module that import a file of the module. It leaves out test files. It uses the file edges of the dependency map, so only relative imports count: in JavaScript, TypeScript and Python, and in Ruby if the path includes the `.rb` extension. Other importers can be missing. A longer list ends with "and N more", where N is the number of omitted entries.

If two modules have the same page name without regard to case, each of these page names gets a suffix from the hash of the module name. For example, the modules `a-b` and `a_b` in `src` have two pages. The suffix has six characters, or more if page names are still equal. When such a conflict starts or ends, the page names change. A page name has at most 250 characters without its extension, so the end of a longer name is cut off before the suffix.

`compile` and `run` delete each generated page at the top level of the wiki folder that is not in the plan, for example the page of a deleted module. Text outside the `HUMAN_NOTES` block is deleted with the page. The field `removed_pages` of the summary lists the deleted pages. If you scan a commit that contains the module, `compile` writes the page again. Use a separate wiki folder for each repository, because the pages of another repository are not in the plan.

A page with `source_commit` counts as generated. If a hand-written page has `source_commit`, set `page_state: "human-owned"` in its frontmatter to keep it.

`compile` and `run` do not delete:

- pages with text in the `HUMAN_NOTES` block, human-owned pages and unmanaged pages
- pages with a damaged `HUMAN_NOTES` block, for example with only one marker or with a second block
- symbolic links, files in subfolders and files that are not markdown

`lint` reports a kept page as the warning `page-not-in-graph` when the page has `source_commit` and is not in `.llmwiki/graph.json`. The warning does not stop a publish. Move the text that you need to another page, then delete the page.

### Local search

Search is fully local and page-first:

```bash
repo-wiki search "scanner" --wiki .llmwiki/wiki
repo-wiki search "architecture" --wiki .llmwiki/wiki --json
repo-wiki query "How does compile work?" --wiki .llmwiki/wiki --json
repo-wiki path Architecture.md src/compiler.ts --graph .llmwiki/graph.json --json
repo-wiki explain Module-compiler-ts.md --wiki .llmwiki/wiki --json
```

The built-in index is rebuilt deterministically from local wiki pages and stored at `.llmwiki/search/index.json`. Results include page identity, kind, snippet/summary, source paths, and lightweight internal-link graph context for routing follow-up investigation. `query` and `explain` are offline, extractive v1 surfaces: they assemble answers from ranked wiki pages plus graph provenance and include evidence references for material claims. `path` uses the persisted graph artifact for deterministic shortest-path traversal. Hosted synthesis, file-back, and runtime transports are deferred.

`search` matches whole words in the page text and the source paths. A name such as `scanRepository` counts as the words `scan` and `repository`. After this split, upper and lower case are equal. Neighbouring words on a page also match a word of the question when they give this word together: `typescript` finds `TypeScript`, and `scanrepository` finds `scan_repository`. The search finds no synonyms and no other word endings: `published` does not find `publish`. A rare word counts more than a common word. Stop words such as `how` and `the` and short forms such as "doesn't" and "what's" do not count.

A page is a result only when it holds words with at least 30 percent of the total weight of the question. When no page reaches this limit, or the question holds only stop words, the result is empty. `query` uses the same rule. `explain` uses it when no page has the given name or title.

## Graph foundation (shipped in v1)

The compiler now emits `.llmwiki/graph.json` as a deterministic local artifact. Current v1 graph contract includes:

- node kinds: `page`, `source`, `documentation`, `module`
- edge kinds: `wiki_link`, `provenance`, `affects`, `owns`
- deterministic validation for duplicate node IDs, malformed IDs, dangling edge endpoints, and invalid edge target kinds

The graph is an additive internal foundation used by planner/linter/incremental helpers. `.llmwiki/wiki` remains the primary derived artifact and publication surface.

## Documentation authority model

Code at the pinned commit is authoritative. Tests, CI/configuration, and generated schemas are stronger evidence than markdown. Markdown docs are still ingested because they often contain intent, terminology, onboarding, and runbook context.

The default documentation config is loaded from `src/config.ts` and includes:

- `documentation.ingest=true`
- `authority="secondary"`
- include patterns for `README.md`, `docs/**/*.md`, `ADR/**/*.md`, and `.github/**/*.md`
- default lint behavior for stale docs, broken file references, unvalidated env vars, and unvalidated route claims

`repo-wiki lint-docs` validates documented package scripts/commands, checks relative links and referenced repo paths, and compares route/API claims against scanner-extracted route surfaces when available. It does not check CI commands on a line with a workflow expression such as `${{ matrix.task.command }}`, and gives one `skipped-ci-command` warning for each such line. Text in code format counts as a path only when it contains a slash, does not start with `@` and has no quote character.

The age of a document comes from the last Git commit of the file. If Git returns no commit for the file, the age comes from the file time. A shallow clone knows only its newest commits, so an older document gets the age of the oldest commit in the clone.

## Deterministic and LLM compilation

The default compiler mode is deterministic.

LLM mode is also shipped:

- set `compiler.mode` to `llm` in `.llmwiki/config.json`, or
- export `LLMWIKI_COMPILER_MODE=llm`

In LLM mode:

- module pages and `Architecture.md` are synthesized through the provider boundary
- generated output must pass structured wiki-patch validation before it is written
- foundation and cross-cutting pages remain deterministic today
- the mock provider is still useful for tests and CI, while hosted mode uses the OpenAI-compatible provider

Useful environment variables include:

- `LLMWIKI_COMPILER_MODE`
- `LLMWIKI_LLM_PROVIDER`
- `LLMWIKI_LLM_BASE_URL`
- `LLMWIKI_LLM_MODEL`
- `LLMWIKI_LLM_API_KEY`
- `LLMWIKI_LLM_SYSTEM_PROMPT`
- `LLMWIKI_LLM_SYSTEM_PROMPT_FILE`
- `LLMWIKI_LLM_TEMPERATURE`
- `LLMWIKI_LLM_MAX_OUTPUT_TOKENS`
- `LLMWIKI_LLM_TIMEOUT_MS`
- `LLMWIKI_LLM_REASONING_EFFORT`
- `LLMWIKI_LLM_RETRIES`
- `LLMWIKI_LLM_VALIDATION_RETRIES`
- `LLMWIKI_LLM_ARCHITECTURE_MODEL`
- `LLMWIKI_LLM_ARCHITECTURE_MAX_OUTPUT_TOKENS`
- `LLMWIKI_LLM_ARCHITECTURE_TIMEOUT_MS`
- `LLMWIKI_LLM_ARCHITECTURE_REASONING_EFFORT`

The CLI also reads these variables from a `.env` file. `init`, `scan`, `compile`, `lint-docs` and `run` read it from the `--repo` folder. Other commands, and calls without `--repo`, read it from the current folder. An existing environment variable keeps its value. Put a `.env` value that contains `#` in quotes, because an unquoted `#` starts a comment. Put a value that contains double quotes in single quotes, for example `LLMWIKI_LLM_SYSTEM_PROMPT='Use "quoted" text'`. A backslash does not escape a double quote: `"Use \"quoted\" text"` loads as `Use \`. In double quotes, only `\n` becomes a line break. Other sequences, such as `\t`, stay as they are.

## Publish targets

Publish to GitHub Wiki:

```bash
repo-wiki publish \
  --target github-wiki \
  --wiki .llmwiki/wiki \
  --remote https://github.com/OWNER/REPO.wiki.git
```

Publish to GitHub Pages:

```bash
repo-wiki publish \
  --target github-pages \
  --wiki .llmwiki/wiki \
  --remote https://github.com/OWNER/REPO.git \
  --branch gh-pages \
  --pages-path .
```

Notes:

- GitHub Wiki defaults to `frontmatter=provenance`
- GitHub Pages defaults to `frontmatter=preserve`
- `--frontmatter-policy` and `--frontmatter` are both accepted
- `--dry-run` clones the remote and runs the publish steps without a commit and a push. It needs read access to the remote. Without a remote it reports only target, branch/path, page count, and frontmatter policy
- `LLMWIKI_PUBLISH_REMOTE` is the primary publish remote env var; GitHub Wiki publishing also falls back to `GITHUB_WIKI_REMOTE`

### Checks before a publish

`publish`, `run --publish` and the pi tool `repo_wiki_publish` run the wiki lint first. When the lint reports an error, they print the errors, end with a non-zero exit code or a tool error, and do not publish. This also applies to `--dry-run`. Lint warnings do not stop a publish.

A file with secret-like content is a lint error. The secret check reads every regular file in the wiki folder, including hidden and binary files. It does not follow symbolic links, and it skips `.git`. It also reads a file that publish leaves out because of a Git ignore rule, because the check runs before the clone.

A script or another file with code can match by chance. There is no exception list. Change the file or remove it from the wiki folder.

A missing required page is also a lint error. The wiki folder must contain these pages at its top level: `Home.md`, `_Sidebar.md`, `Index.md`, `Log.md`, `Agent-Context-Pack.md`, `Repository-Overview.md`, `Architecture.md`, `Build-Test-and-Run.md` and `Open-Questions.md`.

The lint also works for a folder that holds only the wiki. `publish` reads the scan folder from `--scan` (default `.llmwiki/run`), and the pi tool uses the `run` folder next to the wiki folder. The scan folder can be missing. The graph checks run only when `graph.json` exists next to the scan folder.

An unknown value stops the command before it writes:

- `publish` and `run --publish` accept `github-wiki` and `github-pages` for `--target` and for `publish.target` in `.llmwiki/config.json`.
- `scan` and `run` accept `bootstrap` and `incremental` for `--mode`.

An unknown frontmatter policy does not stop a publish. The default policy of the target applies.

### Remote pages that publish keeps

Publish writes the file `.repo-wiki-manifest.json` into the publish folder, in the same commit as the pages. The file maps each generated page to a hash of its published text. The hash ignores the first `HUMAN_NOTES` block, line endings, and white space at the end of the file.

- Publish overwrites a remote page only when the page is in the manifest and its text did not change.
- Publish deletes a remote page only when, in addition, the page has no remote notes and the local wiki no longer has the page.
- Remote notes win. Publish copies a non-empty remote `HUMAN_NOTES` block into the new page, also when the local page has other notes.
- All other remote files stay, for example hand-written pages, images, human-owned pages, and files that an earlier publish uploaded but that are not generated.
- Publish commits a generated page also when a Git ignore rule matches it. It leaves out every other new file that an ignore rule matches. The JSON summary does not list a file that publish leaves out for this reason.
- On GitHub Pages, publish refreshes `_config.yml`, `repo-wiki.html` in `_layouts` and `wiki_nav.html` in `_includes`, unless a person replaced them with a custom file that does not have the `repo-wiki-generated` marker. Publish creates `index.md` from `Home.md` and `Navigation.md` from `_Sidebar.md` only when they are missing, and does not refresh them later. It skips a support file that is not a regular file on the remote, and the JSON summary does not list it.

The JSON summary has these fields when a remote is configured. The paths in `deleted` and `kept` are relative to the publish folder:

- `manifest`: `found` or `missing`
- `deleted`: the paths of the deleted pages
- `kept`: the path and the reason for each file that publish could not write or delete, and for each page whose remote notes replaced other local notes
- `cloned`: `false` when Git could not find the remote or the branch

To generate a kept page again, copy the text that you need, delete the remote page, and publish again. The same steps update the remote copy of a local file that is not generated.

When the remote has no manifest, publish deletes nothing. It overwrites a page only when both conditions are true:

- The page has the repo-wiki frontmatter or provenance block with the state `generated` or `mixed`.
- The subject of the last commit that changed the page starts with `Compile repository wiki `, the default message of publish.

After an upgrade from version 0.2.6 or earlier, all pages stay that were published with `strip`, `html-comment` or a custom `--message`. Pages that version 0.2.6 left on the remote and that the local wiki no longer has also stay. Delete these pages by hand if you do not need them.

When the manifest is not readable, publish stops before it writes. Restore the file from the wiki history, or delete it and publish again as a first publish. Publish also stops before it writes when the publish folder, or a folder above it, is a symbolic link, a file or a submodule on the remote. Replace it with a folder, or use another publish path.

When a push fails because another commit arrived during the publish, publish again.

The repository also ships `.github/workflows/wiki.yml`, which compiles on `main`, publishes the GitHub Wiki on `main`, publishes GitHub Pages automatically on pushes to `main`, and can also publish Pages on manual dispatch when `publish_pages=true`. Only one run per branch works at a time, and only the newest waiting run is kept. A manual run on `main` can replace a waiting push run. Unless the manual run uses `publish_pages=true` and `pages_path=.`, GitHub Pages gets the update with the next push.

## Library API

```js
import {
  initProject,
  scanRepository,
  createBootstrapPlan,
  lintDocs,
  compileWiki,
  lintWiki,
  publishWiki
} from '@mfittko/repo-wiki';
```

Advanced exports also expose prompt-building, provider configuration, frontmatter policies, wiki-patch validation, and page-ownership helpers.

## Local development

```bash
npm install
npm run build
npm run lint:code
npm run check
npm run coverage
npm run pack:check
npm run self:wiki
npm run lint:docs
npm run lint:local
npm run changelog:ensure
```

Notes:

- `npm test` aliases `npm run check`
- tests run against built output in `dist/`
- `npm run coverage` enforces a 95% line-coverage gate on compiled source
- CI runs `npm audit --omit=dev --audit-level=high` and fails on a high or critical advisory in production dependencies
- `npm run self:wiki` runs the package against this repository

## Current status and near-term gaps

The current package ships a working CLI, scanner, docs linting, deterministic compiler, LLM page synthesis path, wiki linting, publisher, and CI workflows.

Still planned rather than shipped are user-facing `doctor`, `diff`, backend graph adapters (for example Neo4j/SQLite), filed-back query pages, hosted answer synthesis, and runtime transport surfaces described in `docs/PLAN.md` and `docs/plans/wiki-graph.md`. The shipped search/query/path/explain surfaces are built-in local page-first commands; external adapters and richer file-back layers remain deferred.
