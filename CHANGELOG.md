# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- repair the dev-loops config and connect board 4.
- drop unused code and the pi package from the production install.
- Update the main repository implementation to match the pull request scope.
- Update build, CI, and release automation to support the change.
- Expand automated test coverage for the updated behavior.
- audit dependencies, order wiki runs and pass values by env.
- start the changelog job again after a merge.
- upgrade TypeScript, c8, Node types and pi.
- show symbols and importers on module pages.
- rank pages by whole words.
- print the version with --version.

### Fixed
- recognise root test folders and Go test files.
- resolve TypeScript and Python imports to repository files.
- report HTTP routes only for known router targets.
- recognise .mts and .cts files as TypeScript.
- keep every page that repo-wiki did not generate.
- show the complete import path for Go packages.
- refuse unknown targets and modes, and lint before publish.
- find all Go import forms and keep Python packages named like Node.js modules.
- keep Rust crates and the npm packages test and sqlite in the graph.
- do not block the wiki on ordinary wording.
- read Rust character literals, aliases and names correctly.
- keep nested Rust code out of the top-level lists.
- make the commit label on every page true.
- keep the page set complete and current.
- remove false and fixed statements from generated pages.
- remove settings that have no effect.
- say when a table on a page is cut.
- stop false warnings about missing paths.
- stop promising a config file that the package does not contain.

### Security
- check every published file for secret-like text.

## [0.2.6] - 2026-06-14

### Added
- Add `repo-wiki review-context <target>` command producing a deterministic markdown bundle with changed lines, adjacent source context, and related wiki pages.
- Add `scripts/attach-review-context.mjs` and a `.github/workflows/review-context.yml` workflow to post the bundle as a PR comment on draft and ready-for-review events.

### Changed
- Ship repo-wiki review-context for change + adjacent + wiki-grounded review bundles.
- Update the main repository implementation to match the pull request scope.
- Update build, CI, and release automation to support the change.
- Expand automated test coverage for the updated behavior.

## [0.2.5] - 2026-06-13

### Added
- Ship `@mfittko/repo-wiki` as a pi-coding-agent extension.
  - `src/extension.ts` registers a `repo_wiki` slash command and structured tools for scan, plan, compile, lint, publish, search, query, path, and explain.
  - `repo-wiki extension install [--global|--project] [--pi-dir <dir>] [--force]` writes the pi extension shim and copies the bundled `repo-wiki-cli` skill.
  - `package.json` exports `@mfittko/repo-wiki/extension` and includes the extension build artifacts and `skills/` in the npm tarball.
  - `extension install` now refuses to overwrite an existing shim or skill unless `--force` is supplied.
  - Slash command and CLI tool use a quote/escape-aware argv splitter so paths with spaces work correctly.
  - `@earendil-works/pi-coding-agent` moved from devDependencies to dependencies so the extension entrypoint is importable at runtime.

### Changed
- Update build, CI, and release automation to support the change.
- Expand automated test coverage for the updated behavior.

### Changed
- Release 0.2.5 with pi extension.
- Update build, CI, and release automation to support the change.

## [0.2.4] - 2026-06-13

### Added
- Add repository field for npm provenance.

### Changed
- Update build, CI, and release automation to support the change.

### Fixed
- Add `repository` field to `package.json` so npm provenance validation passes during publish.

## [0.2.3] - 2026-06-13

### Changed
- Switch npm publish to OIDC trusted publisher.
- Update build, CI, and release automation to support the change.

### Fixed
- Remove explicit `NODE_AUTH_TOKEN` from publish workflow so npm Trusted Publisher OIDC authentication works.

## [0.2.2] - 2026-06-13

### Changed
- Update build, CI, and release automation to support the change.

### Fixed
- Fix `package.json` bin path to use a relative path without leading `./`, preventing npm from stripping the CLI bin entry during publish.
- Fix npm bin path and bump to 0.2.2.

## [0.2.1] - 2026-06-13

### Changed
- Publish package as `@mfittko/repo-wiki` to resolve npm name-squatting conflict with `repowiki`
- Publish as @mfittko/repo-wiki.
- Update build, CI, and release automation to support the change.

## [0.2.0] - 2026-06-13

### Added
- Add GitHub Actions npm publish workflow and configure package for public npm release
- **Scanner analysis foundation** — new `src/extractors.ts` module with `extractImports`, `extractSymbols`, `extractExportedSymbols`, `extractEnvironmentVariables`, `extractRouteSurfaces`, and `detectRuntimeHints`; framework detection covers Express, Fastify, Hono, and Next.js route-handler files
- **Repository analysis** — `src/repository-analysis.ts` with `buildRepositoryAnalysis` (dependency graph, test-to-source mapping) and `extractPackageMetadata` (package name and scripts); integrated into the scanner manifest under an `analysis` key
- **TypeScript migration** — all files under `src/`, `test/`, and `bin/` converted from `.js` to `.ts`; `tsconfig.json` added with strict-off baseline configuration
- **GitHub Actions CI** — workflow with build, test, coverage (95 % line gate via `c8`), and `pack --dry-run` steps; CI targets Node 24
- **Agent instruction files** — coordinator, developer, quality, docs, review, and fixer agents added under `.github/agents/`
- **PR template and Copilot review instructions** — `.github/pull_request_template.md` and Copilot review configuration added
- **Changelog automation** — `scripts/update-changelog.mjs` with `npm run changelog:update` and `npm run changelog:release` commands
- **Compiler wiki pages** — dependency map, configuration, HTTP routes, and testing-strategy pages rendered from scanner analysis output
- Build scanner analysis foundation, TypeScript migration, and CI enforcement.
- Add repo guidance and simplify agent names.
- add issue task template and backlog note.
- Add AST-backed TypeScript/JavaScript symbol extraction in scanner.
- add Go source extraction support.
- Add deterministic migration and ORM/model detection with data-model wiki routing.
- Add deterministic Python source extraction support with docstring-safe parsing.
- Add affected-page graph inputs for incremental mode.
- Add deterministic Rust scanner extraction for imports, re-exports, and top-level items.
- Add deterministic Ruby source extraction with robust scope/heredoc handling.
- Add provenance-safe line-anchored GitHub citations for package scripts and CI commands with safe multiline backslash handling and command redaction.
- Add docs-debt strictness and markdown route/API validation with wildcard method matching, source evidence, and conservative path normalization.
- Add provenance frontmatter rendering for published wiki pages.
- Add navigation layout for GitHub Pages wiki export.
- Add ADR recency and supersession validation.
- Add copilot-cycle shortcut to coordinator agent.
- Add deterministic graph-health lint findings from `graph.json`.
- Add internal wiki graph traversal helpers.
- Add local offline search index and `repo-wiki search`.
- Phase 1 graph foundation: stabilize `.llmwiki/graph.json` contract and internal traversal surface.
- Add graph traversal convenience helpers.
- Add wiki-first query, path, and explain commands.

### Changed
- Node.js engine requirement raised to `>=24`; removed unsafe incremental cache from scanner
- CI switched to Node 24
- Update build, CI, and release automation to support the change.
- Clarify repository guidance and review workflow expectations.
- Expand automated test coverage for the updated behavior.
- Update the main repository implementation to match the pull request scope.
- map tests to source modules — E2E coverage gaps + Related tests in module pages.
- LLM provider boundary and prompt templates.
- validate documented commands against package.json and CI workflows.
- human section preservation and page ownership metadata.
- Honor scanner source excludes and suppress nested worktree/repo noise.
- Validate documented paths and environment variables.
- Polish GitHub Wiki publishing output and automation.
- Update roadmap for LLM Wiki publish targets and skills.
- structured wiki patch format and lint-gated acceptance.
- Enforce provenance linting and confidence/claim-status metadata for generated wiki pages.
- Wire LLM compiler mode into compileWiki (module archetype, phased rollout).
- LLM-enhance Architecture page with dedicated archetype, prompt, and per-archetype budget overrides.
- Omit temperature for GPT-5 chat compatibility.
- Tune architecture LLM timeout and reasoning.
- Tighten repo-local reading guidance.
- Gate Architecture.md regeneration and patch deterministic architecture sections.
- Emit a deterministic wiki graph skeleton to `.llmwiki/graph.json`.
- Enrich `.llmwiki/graph.json` with deterministic `page_state`, `wiki_link`, and `provenance` data.
- Use `.llmwiki/graph.json` for deterministic incremental affected-page selection with safe attribution fallback.
- Define artifact-based consumer contract for runnable downstream repo-wiki CLI.
- Publish repo-wiki to npm on release.

### Fixed
- Complete deterministic scanner coverage for NestJS, Koa, tRPC, GraphQL, and OpenAPI API surfaces (including GraphQL field-config resolver mapping).
- Fix Ruby quoted heredocs and inline end counting.
- Add explicit GitHub Pages publish target with destination-specific frontmatter defaults and remote-error redaction hardening.
- Apply plan review findings: 6 new plan docs, P5 drift fix, debt-report linter fixes.
- use html links in github-pages navigation.
- Gate `repo-wiki run` on docs/wiki lint errors and block publish on lint failures.
- address unresolved review comments from #108.

### Security
- Fix Ruby extractor heredoc and end-token edge cases.
- Implement deterministic compiler context assembly with token budgeting.
- Handle GPT-5 token params in OpenAI-compatible provider.
