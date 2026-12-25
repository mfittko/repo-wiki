---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "15a87785620ac6ef4fc70bcefd962ceb20f48eb1"
page_state: "generated"
source_paths: [".devloops",".env.example",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml"]
arch_inputs_fingerprint: "bf2961bd6d6c49d7"
compiled_at: "2026-12-25T00:00:00Z"
kind: "architecture"
confidence: "low_to_medium"
claim_status: "partially_validated_from_repository_metadata_and_ci_cards"
---

# Architecture

## Executive Architecture Summary

`repo-wiki` appears to be a repository-to-wiki tooling project whose intended product direction is to compile repository evidence into a persistent GitHub Wiki-style knowledge base. The project documentation describes it as an implementation of an “LLM Wiki” pattern for software repositories, where immutable source files are compiled into a maintained wiki artifact, with schema guidance for generated pages. That product intent is documented in `docs/PLAN.md`, `docs/WHY.md`, and `.llmwiki/schema.md`; however, the source cards available for this page do not include application source files, package manifests, or implementation modules, so runtime implementation details are only partially validated.

The repository evidence available for this architecture page shows several high-level subsystems:

| Subsystem | Responsibility | Evidence |
|---|---|---|
| Wiki/schema layer | Defines or documents the wiki knowledge-base shape and generated-page expectations. | `.llmwiki/schema.md`; `docs/PLAN.md` |
| CI and publishing automation | Runs CI, wiki compilation/publishing, changelog automation, release workflows, review-context generation, and npm publishing. | `.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml` |
| Configuration surface | Uses environment variables for GitHub repository access, tokens, compiler mode, LLM API key, and wiki publish remote. | `.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` |
| Repository process and quality guidance | Provides issue templates, PR template, Copilot review instructions, agent guidance, and skills for changelog/wiki navigation workflows. | `.github/ISSUE_TEMPLATE/*.yml`, `.github/pull_request_template.md`, `.github/copilot-review-instructions.md`, `.github/agents/*.agent.md`, `.github/skills/*/SKILL.md`, `.pi/AGENTS.md` |
| Planning documentation | Describes intended architecture for CI publishing, GitHub Action behavior, LLM compiler boundaries, and incremental mode, but some cards are only partially validated or stale. | `docs/plans/ci-publishing.md`, `docs/plans/github-action.md`, `docs/plans/llm-compiler.md`, `docs/plans/incremental-mode.md` |

Key architectural decisions visible from the available evidence:

- The project treats GitHub and GitHub Wiki publishing as important operational boundaries, supported by workflow files and environment variables such as `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `GH_TOKEN`, and `LLMWIKI_PUBLISH_REMOTE` (`.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`).
- The project has an LLM-facing configuration surface through `LLMWIKI_LLM_API_KEY` and `LLMWIKI_COMPILER_MODE` (`.env.example`, `.github/workflows/wiki.yml`).
- Documentation explicitly positions the wiki as a compiled artifact derived from repository sources (`docs/PLAN.md`, `docs/WHY.md`, `.llmwiki/schema.md`).
- Automation is a first-class architecture component: CI, wiki publishing, changelog generation, review context, release, and npm publish workflows are all present under `.github/workflows/` (`.github/workflows/*.yml`).

Because implementation source files were not included in the supplied source cards, this architecture page should be treated as a conservative, repository-structure-and-CI-level architecture rather than a complete code-level component architecture.

## System and Repository Context

The repository boundary visible from the supplied evidence includes configuration files, CI workflows, documentation/process files, schema documentation, issue templates, skills, and agent instructions. The available cards do not include the actual package manifest, source tree, test tree, or compiled distribution files, so public APIs and entry points can only be described where they are documented rather than directly verified from code.

Documented external surfaces include:

| External surface | Role | Evidence | Validation status |
|---|---|---|---|
| GitHub repository and token configuration | Used for repository access and automation. | `.env.example`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` | Source/config validated at file level. |
| GitHub Wiki publishing remote | Used by wiki workflow to publish wiki output. | `.github/workflows/wiki.yml` | Source/config validated at file level. |
| LLM API key and compiler mode | Used by local or CI wiki compilation modes. | `.env.example`, `.github/workflows/wiki.yml`; `docs/plans/llm-compiler.md` | Config validated; provider behavior not code-validated from supplied cards. |
| npm publishing | Release/distribution path for an npm package. | `.github/workflows/npm-publish.yml`; README.md | Workflow presence validated; package metadata not supplied. |
| Changelog/release automation | Maintains changelog and release artifacts. | `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/skills/keep-a-changelog/SKILL.md` | Workflow and skill files validated at file level. |
| Review context automation | Generates or supports review context for pull requests/reviews. | `.github/workflows/review-context.yml`, `.github/copilot-review-instructions.md`, `.github/agents/review.agent.md` | Workflow and docs validated at file level. |
| Issue and PR workflow | Standardizes task/epic intake and pull request review. | `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md` | Source/docs validated at file level. |

The README documentation card states that the extension entrypoint is published as `@mfittko/repo-wiki/extension` and that a skill is shipped in `skills/repo-wiki-cli/SKILL.md` (README.md). Those paths and package entry points were not present in the supplied source cards, so they are recorded here as documented intent rather than verified current implementation.

```mermaid
flowchart LR
  User["Developer / Maintainer"] --> Repo["repo-wiki repository"]

  Repo --> Config["Configuration files\n.env.example, .gitignore"]
  Repo --> WikiSchema["Wiki schema/documentation\n.llmwiki/schema.md"]
  Repo --> GitHubAutomation["GitHub automation\n.github/workflows/*.yml"]
  Repo --> ProcessDocs["Process guidance\nissue templates, PR template,\nagents, skills"]

  GitHubAutomation --> GitHub["GitHub platform\nActions, issues, PRs, wiki/remotes"]
  GitHubAutomation --> Npm["npm publishing surface"]
  GitHubAutomation --> Changelog["Changelog/release artifacts"]

  Config --> LLMProvider["LLM provider/API\nconfigured by LLMWIKI_LLM_API_KEY"]

  classDef uncertain fill:#fff3cd,stroke:#b58900,color:#000;
  class LLMProvider,Npm uncertain;
```

Diagram evidence and limits:

- Repository-internal boxes are supported by visible source paths: `.env.example`, `.llmwiki/schema.md`, `.github/workflows/*.yml`, `.github/ISSUE_TEMPLATE/*.yml`, `.github/agents/*.agent.md`, `.github/skills/*/SKILL.md`, `.github/pull_request_template.md`, and `.github/copilot-review-instructions.md`.
- GitHub Actions, issue/PR, changelog, wiki publish, and npm publishing relationships are supported by workflow filenames and source-card runtime hints (`.github/workflows/*.yml`).
- The LLM provider/API relationship is inferred from `LLMWIKI_LLM_API_KEY` in `.env.example` and LLM compiler planning documentation (`docs/plans/llm-compiler.md`), but provider-specific runtime behavior is not verified from implementation code.

## Major Modules and Responsibilities

### Wiki Knowledge Model and Schema

The wiki knowledge model is represented by `.llmwiki/schema.md`, which is categorized as documentation and data-model evidence. Planning documentation describes the product as applying an LLM Wiki pattern to software repositories, where source materials remain authoritative and a schema guides wiki compilation (`docs/PLAN.md`, `docs/WHY.md`, `.llmwiki/schema.md`).

Responsibilities inferred from available evidence:

- Define page and knowledge-base expectations for compiled wiki output (`.llmwiki/schema.md`).
- Provide terminology and durable structure for generated documentation (`.llmwiki/schema.md`, `docs/PLAN.md`).
- Support a compilation model that distinguishes source evidence from generated wiki pages (`docs/PLAN.md`, `docs/WHY.md`).

Implementation caveat: no compiler source files were supplied in the source cards, so the exact schema parser, validators, and page-generation code paths are not verified here.

### Wiki Compilation and Publishing Automation

The wiki automation surface is represented by `.github/workflows/wiki.yml`, which is marked as CI/configuration evidence and uses environment variables including `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`. `.env.example` also declares `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_LLM_API_KEY`.

Responsibilities visible from evidence:

- Run wiki compilation or wiki-related CI behavior (`.github/workflows/wiki.yml`).
- Configure compiler mode through `LLMWIKI_COMPILER_MODE` (`.env.example`, `.github/workflows/wiki.yml`).
- Configure publication destination through `LLMWIKI_PUBLISH_REMOTE` (`.github/workflows/wiki.yml`).
- Support GitHub access via repository/token configuration (`.env.example`).

Planning documentation describes CI publishing and GitHub Action architecture, including fetching existing wiki state, uploading local wiki artifacts, and conditional publishing based on credentials (`docs/plans/ci-publishing.md`, `docs/plans/github-action.md`). These claims are useful design context but are only partially validated by the supplied source cards.

### LLM Compiler Boundary

The LLM-facing boundary is visible through configuration and planning documentation:

- `.env.example` defines `LLMWIKI_LLM_API_KEY`.
- `.env.example` and `.github/workflows/wiki.yml` define or use `LLMWIKI_COMPILER_MODE`.
- `docs/plans/llm-compiler.md` describes an intended provider-agnostic boundary compatible with OpenAI-style chat completions.

Responsibilities documented or inferred:

- Select local/deterministic versus LLM-enabled compiler behavior via compiler mode (`.env.example`, `.github/workflows/wiki.yml`).
- Use an API key for LLM-enabled compilation (`.env.example`).
- Maintain a provider abstraction for chat-completion-compatible LLMs as an architectural goal (`docs/plans/llm-compiler.md`).

Implementation caveat: no LLM client source code, request schema, retry policy, prompt assembly, or provider adapter implementation was available in the supplied source cards.

### CI, Release, and npm Distribution

The CI/release module is represented by multiple GitHub Actions workflow files:

| Workflow file | Architectural role | Evidence status |
|---|---|---|
| `.github/workflows/ci.yml` | General CI/test/build automation entry point. | CI source card. |
| `.github/workflows/wiki.yml` | Wiki compile/publish automation. | CI/config source card. |
| `.github/workflows/npm-publish.yml` | npm publication automation. | CI source card. |
| `.github/workflows/changelog-on-merge.yml` | Changelog update automation on merge; uses `GH_TOKEN`. | CI/config source card. |
| `.github/workflows/changelog-release.yml` | Changelog/release workflow. | CI source card. |
| `.github/workflows/review-context.yml` | Review-context automation; uses `GH_TOKEN`. | CI/config source card. |

The README documentation card states that the project can be installed with `npm install @mfittko/repo-wiki` and references an extension entrypoint `@mfittko/repo-wiki/extension` (README.md). This aligns with the presence of `npm-publish.yml`, but package metadata and implementation exports were not supplied in source cards, so exact npm package entry points are not verified here.

### Repository Process, Agents, Skills, and Review Guidance

The repository includes process and contributor-support files:

| Group | Files | Responsibility |
|---|---|---|
| Issue templates | `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml` | Standardize issue intake for epics and tasks. |
| PR/review guidance | `.github/pull_request_template.md`, `.github/copilot-review-instructions.md` | Standardize pull request content and automated/manual review expectations. |
| Agent instructions | `.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`, `.pi/AGENTS.md` | Provide role-specific automation or human/AI contributor guidance. |
| Skills | `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md` | Provide reusable guidance for changelog maintenance and repo-wiki navigation. |

These files are architectural in the sense that they define repository operating model and quality controls, but they are not runtime application modules.

### Development Environment and Repository Hygiene

`.env.example` defines expected environment variables for local or CI-like execution, including GitHub and LLM configuration. `.gitignore` exists as repository hygiene evidence. `.devloops` is marked as source with a background-work hint, suggesting local or automation-oriented development loop configuration, but the supplied excerpt does not expose its content beyond categorization.

## Runtime, Data, and Control-Flow Relationships

The strongest runtime/control-flow evidence in the supplied cards is at the workflow and configuration level rather than source-code import level. No import graph or application source files were provided, so the following relationships should be read as operational flows supported by configuration evidence.

### Wiki Compilation/Publication Flow

A conservative wiki compilation flow can be described from `.env.example`, `.github/workflows/wiki.yml`, `.llmwiki/schema.md`, and planning documentation:

1. Source repository files and schema documentation provide input context for wiki generation (`.llmwiki/schema.md`, `docs/PLAN.md`).
2. Compiler behavior is configured by `LLMWIKI_COMPILER_MODE` (`.env.example`, `.github/workflows/wiki.yml`).
3. LLM-enabled compilation may require `LLMWIKI_LLM_API_KEY` (`.env.example`).
4. Publishing may use `LLMWIKI_PUBLISH_REMOTE` in the wiki workflow (`.github/workflows/wiki.yml`).
5. GitHub repository/token configuration supports repository access (`.env.example`).

```mermaid
flowchart TD
  Sources["Repository sources and docs"] --> Schema["Wiki schema\n.llmwiki/schema.md"]
  Schema --> Compiler["Wiki compiler\nimplementation not visible in supplied cards"]

  EnvMode["LLMWIKI_COMPILER_MODE"] --> Compiler
  LLMKey["LLMWIKI_LLM_API_KEY"] -. "only for LLM-enabled mode" .-> Compiler

  Compiler --> WikiOutput["Generated wiki pages/artifacts"]
  WikiOutput --> Publish{"Publish configured?"}
  Publish -->|LLMWIKI_PUBLISH_REMOTE| RemoteWiki["Wiki publish remote"]

  GitHubConfig["GITHUB_REPOSITORY / GITHUB_TOKEN"] --> Compiler

  classDef uncertain fill:#fff3cd,stroke:#b58900,color:#000;
  class Compiler,WikiOutput,RemoteWiki uncertain;
```

This diagram is intentionally limited: the compiler node is documented by project plans and configuration, but no implementation source path was available in the supplied source cards. The data-flow relationship between generated wiki artifacts and a publish remote is supported by `.github/workflows/wiki.yml` and `docs/plans/github-action.md`, but exact commands and failure behavior are not verified here.

### Changelog and Release Automation Flow

Changelog and release automation is supported by workflow files and a changelog skill:

- `.github/workflows/changelog-on-merge.yml` uses `GH_TOKEN` and has background-work/runtime hints.
- `.github/workflows/changelog-release.yml` exists as CI evidence for release/changelog behavior.
- `.github/skills/keep-a-changelog/SKILL.md` provides changelog-maintenance guidance.

```mermaid
flowchart TD
  Merge["Merge event / repository change"] --> ChangelogWorkflow["changelog-on-merge workflow"]
  ChangelogWorkflow --> Changelog["Changelog update or maintenance"]
  Changelog --> ReleaseWorkflow["changelog-release workflow"]
  ReleaseWorkflow --> Release["Release artifacts / release process"]

  GHToken["GH_TOKEN"] --> ChangelogWorkflow
```

The diagram reflects workflow-level responsibility only. Exact triggers, commands, changelog file path, and release artifact contents are not visible in the supplied excerpts.

### Review Context and Quality Flow

Review-related surfaces include `.github/workflows/review-context.yml`, `.github/copilot-review-instructions.md`, `.github/agents/review.agent.md`, `.github/agents/quality.agent.md`, and `.github/pull_request_template.md`.

A conservative control relationship is:

- Pull requests are shaped by the PR template (`.github/pull_request_template.md`).
- Automated or assisted review context may be generated by `review-context.yml` and configured with `GH_TOKEN` (`.github/workflows/review-context.yml`).
- Review and quality instructions are documented for agent/Copilot workflows (`.github/copilot-review-instructions.md`, `.github/agents/review.agent.md`, `.github/agents/quality.agent.md`).

No source cards show application-level review APIs or bot code, so this is a repository-process architecture rather than a runtime service architecture.

## Build, Test, Deployment, and Operational Surfaces

The repository has multiple operational surfaces under `.github/workflows/`, but the supplied cards do not include workflow body details such as triggers, job names, commands, package scripts, matrix definitions, or deployment conditions. Therefore, this section identifies the visible workflow boundaries and avoids asserting unverified commands.

| Surface | File | Operational role | Environment/config noted |
|---|---|---|---|
| CI | `.github/workflows/ci.yml` | General build/test/check workflow. | None exposed in source card. |
| Wiki automation | `.github/workflows/wiki.yml` | Wiki compile/publish workflow. | `LLMWIKI_COMPILER_MODE`, `LLMWIKI_PUBLISH_REMOTE`. |
| npm publishing | `.github/workflows/npm-publish.yml` | npm package publish workflow. | None exposed in source card. |
| Changelog on merge | `.github/workflows/changelog-on-merge.yml` | Background changelog maintenance. | `GH_TOKEN`. |
| Changelog release | `.github/workflows/changelog-release.yml` | Release/changelog workflow. | None exposed in source card. |
| Review context | `.github/workflows/review-context.yml` | Background review context generation/support. | `GH_TOKEN`. |

```mermaid
flowchart LR
  Change["Repository changes / PRs / merges"] --> CI["CI workflow\nci.yml"]
  Change --> Review["Review context workflow\nreview-context.yml"]
  Change --> ChangelogMerge["Changelog on merge\nchangelog-on-merge.yml"]

  CI --> Wiki["Wiki workflow\nwiki.yml"]
  CI --> NpmPublish["npm publish workflow\nnpm-publish.yml"]

  ChangelogMerge --> ChangelogRelease["Changelog release\nchangelog-release.yml"]

  Wiki --> WikiRemote["Wiki publish remote\nLLMWIKI_PUBLISH_REMOTE"]
  NpmPublish --> NpmRegistry["npm registry"]

  GHToken["GH_TOKEN"] --> Review
  GHToken --> ChangelogMerge
  CompilerMode["LLMWIKI_COMPILER_MODE"] --> Wiki

  classDef uncertain fill:#fff3cd,stroke:#b58900,color:#000;
  class NpmRegistry,WikiRemote uncertain;
```

Diagram limitations:

- Workflow nodes are directly supported by `.github/workflows/*.yml`.
- The precise event sequencing between workflows is inferred from names and planning documentation rather than verified workflow body details.
- The npm registry relationship is inferred from `.github/workflows/npm-publish.yml` and README package documentation; exact registry, package scope, and credentials are not visible in supplied source cards.
- The wiki remote relationship is supported by `.github/workflows/wiki.yml` exposing `LLMWIKI_PUBLISH_REMOTE`.

Operational configuration variables visible in source cards:

| Variable | Observed in | Purpose inferred from name/context |
|---|---|---|
| `GITHUB_REPOSITORY` | `.env.example` | Identifies target GitHub repository. |
| `GITHUB_TOKEN` | `.env.example` | Authenticates GitHub API/repository operations. |
| `GH_TOKEN` | `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` | Authenticates GitHub CLI/API operations in workflows. |
| `LLMWIKI_COMPILER_MODE` | `.env.example`, `.github/workflows/wiki.yml` | Selects wiki compiler mode. |
| `LLMWIKI_LLM_API_KEY` | `.env.example` | Authenticates LLM provider/API use. |
| `LLMWIKI_PUBLISH_REMOTE` | `.github/workflows/wiki.yml` | Configures wiki publish remote. |

No secret values are included here; only variable names from source/config cards are cited.

## Cross-Cutting Concerns

### Configuration Management

Configuration is environment-variable driven at the repository boundary. `.env.example` documents local configuration variables for GitHub access, compiler mode, and LLM access. CI workflows expose additional operational variables such as `GH_TOKEN` and `LLMWIKI_PUBLISH_REMOTE` (`.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`).

Security note: tokens and API keys should remain secrets. The evidence only names variables and does not include secret values.

### Security and Credential Handling

The architecture depends on credentials for GitHub automation and LLM-provider access:

- GitHub credentials: `GITHUB_TOKEN` and `GH_TOKEN` (`.env.example`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`).
- LLM credentials: `LLMWIKI_LLM_API_KEY` (`.env.example`).
- Publishing configuration: `LLMWIKI_PUBLISH_REMOTE` (`.github/workflows/wiki.yml`).

The supplied cards do not show secret-scoping policies, permission blocks, OIDC usage, npm token handling, or protected-environment configuration. Those should be reviewed directly in workflow bodies and repository settings before making security guarantees.

### Documentation Trust Model

This architecture page applies the following trust model:

- Source/config/CI cards are treated as stronger evidence: `.env.example`, `.github/workflows/*.yml`, `.llmwiki/schema.md`, issue templates, skills, agents, and repository config files.
- Documentation cards such as README and `docs/plans/*.md` are used for intent and terminology but not treated as fully authoritative implementation evidence.
- `docs/plans/incremental-mode.md` is explicitly marked stale in the supplied documentation cards, so incremental-mode architecture is not presented as current behavior.

### Data Model and Generated Artifacts

`.llmwiki/schema.md` is the available data-model evidence for generated wiki structure. The project plans describe raw sources as immutable inputs and the wiki as a persistent compounding artifact (`docs/PLAN.md`, `docs/WHY.md`). However, the actual generated page schema, validation implementation, output directory layout, and migration/update algorithm are not visible in the supplied source cards.

### API and Public Entry Points

README documentation states that an extension entrypoint is published as `@mfittko/repo-wiki/extension` and that the package can be installed from npm as `@mfittko/repo-wiki` (README.md). The presence of `.github/workflows/npm-publish.yml` supports npm distribution as an operational surface. The supplied source cards do not include `package.json`, source exports, or build artifacts, so exact API names, module formats, CLI commands, and package scripts are open for verification.

### Human/AI Collaboration Model

The repository includes role-specific agent instructions and skills:

- Coordinator, developer, docs, fixer, quality, and review agent documents under `.github/agents/`.
- Changelog and repo-wiki navigation skills under `.github/skills/`.
- Copilot review instructions at `.github/copilot-review-instructions.md`.
- Project-agent guidance at `.pi/AGENTS.md`.

These files suggest the repository architecture includes a strong process layer for assisted development, review, documentation, and maintenance. The actual automation/runtime execution of these agent instructions is not shown in source cards.

## Caveats and Open Questions

### Caveats

- **No application source files were supplied.** This page is based on repository metadata, workflow/configuration cards, schema documentation, and planning documents. It does not validate implementation classes, functions, imports, CLI commands, package exports, or test behavior.
- **Workflow internals are not visible in the source-card excerpts.** Workflow files are present, but triggers, job graphs, permissions, steps, package scripts, and deployment conditions were not available here. Diagrams involving CI order are therefore conservative and partly inferred from workflow names.
- **README package/API claims are not fully verified.** README states that `@mfittko/repo-wiki/extension` is an extension entrypoint and that installation uses `npm install @mfittko/repo-wiki`, but `package.json` and source exports were not supplied.
- **LLM-provider behavior is not code-verified.** `LLMWIKI_LLM_API_KEY` and `LLMWIKI_COMPILER_MODE` show an LLM/configuration boundary, and `docs/plans/llm-compiler.md` describes provider-agnostic OpenAI-style chat-completion compatibility, but no provider adapter code was available.
- **Incremental mode should not be assumed current.** `docs/plans/incremental-mode.md` is marked stale, so incremental-mode behavior is intentionally excluded except as historical/planning context.
- **Mermaid diagrams include labeled inference.** Diagrams are supported by visible workflow/configuration/source structure, but some edges represent inferred operational relationships rather than verified control flow from code or workflow body details.

### Open Questions

1. What are the actual runtime modules, CLI entry points, package exports, and package scripts? Evidence needed: `package.json`, source files, and build outputs.
2. What does `.github/workflows/ci.yml` run exactly: tests, linting, type checking, build, or all of these? Evidence needed: full workflow body and package scripts.
3. What does `.github/workflows/wiki.yml` execute, and under what conditions does it publish to `LLMWIKI_PUBLISH_REMOTE`? Evidence needed: full workflow body and any associated action/source implementation.
4. How is `LLMWIKI_COMPILER_MODE` interpreted? Evidence needed: compiler source code and tests.
5. How are LLM prompts, provider adapters, retries, rate limits, and output validation implemented? Evidence needed: LLM compiler implementation and tests.
6. What is the concrete schema enforced by `.llmwiki/schema.md`, and is it validated automatically? Evidence needed: schema parser/validator implementation and test coverage.
7. What npm package name, registry, credentials, and release gates are configured for `.github/workflows/npm-publish.yml`? Evidence needed: workflow body, package metadata, and repository release settings.
8. How are existing wiki pages fetched, preserved, merged, or overwritten during publishing? Evidence needed: wiki workflow implementation and tests; planning context exists in `docs/plans/ci-publishing.md` and `docs/plans/github-action.md`.
9. Are agent and skill files consumed by automation, Copilot, local tools, or only by human convention? Evidence needed: integration code or platform configuration.
10. What repository files should be considered canonical for generated wiki compilation beyond `.llmwiki/schema.md`? Evidence needed: compiler source, source discovery rules, `.gitignore` handling, and tests.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
