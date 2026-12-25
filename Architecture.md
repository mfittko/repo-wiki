---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "7736e2a71834e339d7efc53944c277e4b571a02c"
page_state: "generated"
source_paths: [".devloops",".env.example",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml"]
arch_inputs_fingerprint: "ca7a7712a83c50f1"
compiled_at: "2026-12-25"
kind: "architecture"
confidence: "low_to_medium"
claim_status: "partially_supported_by_available_source_cards"
---

# Architecture

## Executive Architecture Summary

`repo-wiki` is a repository-to-wiki tooling project whose documented product intent is to instantiate an “LLM Wiki” pattern for software repositories: source files remain authoritative, while a maintained wiki becomes a persistent synthesized artifact. This intent is described in the partially validated documentation cards for `docs/PLAN.md` and `docs/WHY.md`; the repository also includes an `.llmwiki/schema.md` source card, which indicates that schema/data-model documentation is part of the project’s architecture surface. [docs/PLAN.md documentation card; docs/WHY.md documentation card; `.llmwiki/schema.md`]

From the available source cards, the architecture visible at this commit is dominated by repository automation and contribution/agent support rather than directly inspectable application source code. High-authority operational surfaces include GitHub Actions workflows for CI, wiki generation/publishing, npm publishing, changelog automation, release changelog handling, and review context generation. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/review-context.yml`]

The repository exposes configuration through environment variables. `.env.example` lists `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_LLM_API_KEY`; the wiki workflow source card references `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`; changelog/review workflows reference `GH_TOKEN`. No variable values are included here. [`.env.example`; `.github/workflows/wiki.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`]

The repository also contains GitHub-facing collaboration surfaces: issue templates, a pull request template, Copilot review instructions, agent instructions, and skills. These files indicate a workflow-oriented architecture around human and AI-assisted repository maintenance, but their exact runtime integration is not verifiable from the source cards alone. [`.github/ISSUE_TEMPLATE/config.yml`; `.github/ISSUE_TEMPLATE/epic.yml`; `.github/ISSUE_TEMPLATE/task.yml`; `.github/pull_request_template.md`; `.github/copilot-review-instructions.md`; `.github/agents/coordinator.agent.md`; `.github/agents/developer.agent.md`; `.github/agents/docs.agent.md`; `.github/agents/fixer.agent.md`; `.github/agents/quality.agent.md`; `.github/agents/review.agent.md`; `.github/skills/keep-a-changelog/SKILL.md`; `.github/skills/repo-wiki-navigation/SKILL.md`]

Key design decisions visible from the available evidence:

| Decision / Pattern | Evidence | Confidence |
|---|---:|---|
| Treat repository source as authoritative input for wiki generation. | Product intent in `docs/PLAN.md`; schema presence in `.llmwiki/schema.md`; wiki CI workflow exists. [docs/PLAN.md documentation card; `.llmwiki/schema.md`; `.github/workflows/wiki.yml`] | Medium |
| Support local and CI configuration through environment variables. | `.env.example` and workflow env hints. [`.env.example`; `.github/workflows/wiki.yml`] | Medium |
| Use GitHub Actions as the primary automation substrate. | Multiple workflow files. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/review-context.yml`] | High |
| Provide AI/human workflow instructions as repository assets. | Agent, skill, Copilot, PR, and issue template files. [`.github/agents/coordinator.agent.md`; `.github/skills/repo-wiki-navigation/SKILL.md`; `.github/copilot-review-instructions.md`; `.github/pull_request_template.md`; `.github/ISSUE_TEMPLATE/epic.yml`; `.github/ISSUE_TEMPLATE/task.yml`] | High |
| Provide or plan an npm-published extension/CLI package. | README documentation card claims `@mfittko/repo-wiki/extension`; npm publish workflow exists, but no package source card was supplied. [README.md documentation card; `.github/workflows/npm-publish.yml`] | Low to medium |

## System and Repository Context

The repository boundary visible from the supplied source cards includes:

- GitHub repository metadata and collaboration files under `.github/`, including issue templates, pull request template, Copilot instructions, agent instructions, skills, and workflows. [`.github/ISSUE_TEMPLATE/config.yml`; `.github/ISSUE_TEMPLATE/epic.yml`; `.github/ISSUE_TEMPLATE/task.yml`; `.github/pull_request_template.md`; `.github/copilot-review-instructions.md`; `.github/agents/coordinator.agent.md`; `.github/agents/developer.agent.md`; `.github/agents/docs.agent.md`; `.github/agents/fixer.agent.md`; `.github/agents/quality.agent.md`; `.github/agents/review.agent.md`; `.github/skills/keep-a-changelog/SKILL.md`; `.github/skills/repo-wiki-navigation/SKILL.md`; `.github/workflows/ci.yml`; `.github/workflows/wiki.yml`]
- `.llmwiki/schema.md`, which is the visible data-model/schema documentation surface for generated wiki content. [`.llmwiki/schema.md`]
- Environment example configuration in `.env.example`, including GitHub and LLM/wiki compiler variables. [`.env.example`]
- Background-work or development-loop hints in `.devloops` and some workflow/agent cards. [`.devloops`; `.github/agents/coordinator.agent.md`; `.github/workflows/wiki.yml`]
- A `.gitignore` file, indicating standard repository hygiene/configuration. [`.gitignore`]

External surfaces and dependencies visible from the evidence:

| External Surface | Role | Evidence | Confidence |
|---|---|---:|---|
| GitHub Actions | CI, wiki automation, npm publishing, changelog/release automation, review-context automation. | Workflow files under `.github/workflows/`. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/review-context.yml`] | High |
| GitHub repository/API/authentication | Repository identity and token-based operations are implied by env vars such as `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, and workflow `GH_TOKEN`. | [`.env.example`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`] | Medium |
| LLM provider or LLM-compatible compiler boundary | `.env.example` includes `LLMWIKI_LLM_API_KEY`; `docs/plans/llm-compiler.md` describes a provider-agnostic OpenAI-style chat-completions boundary, but this is plan documentation and only partially validated. | [`.env.example`; docs/plans/llm-compiler.md documentation card] | Low to medium |
| Wiki publish remote | Wiki workflow references `LLMWIKI_PUBLISH_REMOTE`. | [`.github/workflows/wiki.yml`] | Medium |
| npm registry/package publishing | npm publishing workflow exists; README card mentions an npm package/extension. | [`.github/workflows/npm-publish.yml`; README.md documentation card] | Low to medium |
| GitHub issue and pull request UI | Issue templates and PR template guide contribution flow. | [`.github/ISSUE_TEMPLATE/config.yml`; `.github/ISSUE_TEMPLATE/epic.yml`; `.github/ISSUE_TEMPLATE/task.yml`; `.github/pull_request_template.md`] | High |

The following context diagram is derived from repository structure and workflow/configuration cards. It shows supported external boundaries, not verified application call paths.

```mermaid
flowchart LR
  User[Maintainer / Contributor] --> GitHubRepo[repo-wiki GitHub repository]

  GitHubRepo --> Source[Repository source and documentation]
  GitHubRepo --> Schema[.llmwiki schema]
  GitHubRepo --> Templates[Issue and PR templates]
  GitHubRepo --> AgentDocs[Agent, skill, and Copilot instructions]

  GitHubActions[GitHub Actions] --> CI[CI workflow]
  GitHubActions --> WikiWorkflow[Wiki workflow]
  GitHubActions --> NpmPublish[npm publish workflow]
  GitHubActions --> Changelog[Changelog workflows]
  GitHubActions --> ReviewContext[Review context workflow]

  GitHubRepo --> GitHubActions

  WikiWorkflow -. env: LLMWIKI_COMPILER_MODE / LLMWIKI_PUBLISH_REMOTE .-> WikiRemote[Wiki publish remote]
  WikiWorkflow -. optional/configured LLM boundary .-> LLMProvider[LLM provider/API]
  NpmPublish -. publish target .-> NpmRegistry[npm registry]
  Changelog -. GH_TOKEN .-> GitHubAPI[GitHub API]
  ReviewContext -. GH_TOKEN .-> GitHubAPI

  Source --> Schema
```

Diagram evidence: workflow files and env hints support the GitHub Actions, wiki, changelog, review-context, npm-publish, and environment-variable nodes; `.llmwiki/schema.md` supports the schema node; issue/PR/agent/skill files support contribution and AI-assistance surfaces. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/review-context.yml`; `.env.example`; `.llmwiki/schema.md`; `.github/ISSUE_TEMPLATE/epic.yml`; `.github/pull_request_template.md`; `.github/agents/coordinator.agent.md`; `.github/skills/repo-wiki-navigation/SKILL.md`]

## Major Modules and Responsibilities

### Wiki Schema and Knowledge-Base Model

The `.llmwiki/schema.md` file is the visible schema/data-model surface for the wiki system. The available source card identifies it as documentation with a `data-model` reason. [`.llmwiki/schema.md`]

Responsibilities visible from evidence:

- Define or document the expected shape of wiki content. [`.llmwiki/schema.md`]
- Support the documented LLM Wiki pattern in which source-derived wiki pages are maintained as structured knowledge artifacts. [docs/PLAN.md documentation card; docs/WHY.md documentation card; `.llmwiki/schema.md`]

Confidence: **medium** for schema existence; **low to medium** for exact schema semantics because the source card does not include the full schema content. [`.llmwiki/schema.md`]

### Wiki Compilation and Publishing Automation

The wiki automation surface is represented by `.github/workflows/wiki.yml`. Its source card indicates CI/configuration status and environment variables `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`, with runtime hints for background work and environment-variable use. [`.github/workflows/wiki.yml`]

Responsibilities visible from evidence:

- Run wiki-related automation in GitHub Actions. [`.github/workflows/wiki.yml`]
- Accept compiler-mode configuration via `LLMWIKI_COMPILER_MODE`. [`.github/workflows/wiki.yml`; `.env.example`]
- Use a publish remote configuration via `LLMWIKI_PUBLISH_REMOTE`. [`.github/workflows/wiki.yml`]
- Potentially operate in local or CI contexts; `.env.example` includes `LLMWIKI_COMPILER_MODE` and `LLMWIKI_LLM_API_KEY`. [`.env.example`; `.github/workflows/wiki.yml`]

Related plan documentation describes CI publishing and GitHub Action architecture, including concepts such as fetching existing wiki state, uploading local wiki artifacts, and publishing conditionally when credentials are configured. Those claims are partially validated and should be treated as intended or planned architecture unless verified against workflow contents. [docs/plans/ci-publishing.md documentation card; docs/plans/github-action.md documentation card]

Confidence: **medium** that wiki automation exists; **low** for exact internal steps. [`.github/workflows/wiki.yml`]

### Core Package / Extension / CLI Surface

The README documentation card states that the extension entrypoint is published as `@mfittko/repo-wiki/extension` and that a skill is shipped in `skills/repo-wiki-cli/SKILL.md`. This claim is only partially validated by the supplied evidence; no `package.json`, `src/`, `extension`, or CLI implementation source card was included. [README.md documentation card]

The presence of `.github/workflows/npm-publish.yml` supports the existence of an npm publishing operational path, but not the exact package contents or public API. [`.github/workflows/npm-publish.yml`]

Responsibilities likely intended by documentation:

- Provide a reusable repo-wiki extension or CLI package. [README.md documentation card]
- Be published through npm automation. [`.github/workflows/npm-publish.yml`]

Confidence: **low to medium** because source cards do not expose package source, scripts, or entrypoints. [`.github/workflows/npm-publish.yml`; README.md documentation card]

### CI and Quality Automation

The `.github/workflows/ci.yml` workflow is the primary visible CI surface. The source card indicates CI category and background-work runtime hints. [`.github/workflows/ci.yml`]

Responsibilities visible from evidence:

- Run repository CI checks in GitHub Actions. [`.github/workflows/ci.yml`]
- Participate in the repository’s automation suite alongside wiki, publish, changelog, and review-context workflows. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`]

Confidence: **medium** that CI automation exists; **low** for exact commands/tests because package scripts and workflow body details are not provided in the source cards. [`.github/workflows/ci.yml`]

### Release, Changelog, and Publishing Automation

The repository has multiple workflow files related to release and change management:

| Workflow | Visible Responsibility | Evidence |
|---|---|---|
| `changelog-on-merge.yml` | Changelog automation on merge or merge-like events; uses `GH_TOKEN`. | [`.github/workflows/changelog-on-merge.yml`] |
| `changelog-release.yml` | Release-oriented changelog automation. | [`.github/workflows/changelog-release.yml`] |
| `npm-publish.yml` | npm package publishing automation. | [`.github/workflows/npm-publish.yml`] |
| `review-context.yml` | Review context automation; uses `GH_TOKEN`. | [`.github/workflows/review-context.yml`] |

The repository also includes a `keep-a-changelog` skill, suggesting that changelog conventions are part of the contributor/agent workflow. [`.github/skills/keep-a-changelog/SKILL.md`]

Confidence: **medium** for the existence of these automation areas; **low** for exact triggers and command sequences because the source-card excerpts do not include the workflow bodies. [`.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/review-context.yml`; `.github/skills/keep-a-changelog/SKILL.md`]

### Contribution, Issue, and Review Workflow

The repository includes GitHub issue templates for epics and tasks, plus issue-template configuration. [`.github/ISSUE_TEMPLATE/config.yml`; `.github/ISSUE_TEMPLATE/epic.yml`; `.github/ISSUE_TEMPLATE/task.yml`]

The repository also includes a pull request template and Copilot review instructions. [`.github/pull_request_template.md`; `.github/copilot-review-instructions.md`]

Responsibilities visible from evidence:

- Shape issue intake into epic/task forms. [`.github/ISSUE_TEMPLATE/epic.yml`; `.github/ISSUE_TEMPLATE/task.yml`]
- Standardize pull request content. [`.github/pull_request_template.md`]
- Guide automated or AI-assisted review behavior. [`.github/copilot-review-instructions.md`; `.github/workflows/review-context.yml`]

Confidence: **high** for file presence and intended contribution-surface role; **low** for exact enforcement behavior. [`.github/ISSUE_TEMPLATE/config.yml`; `.github/pull_request_template.md`; `.github/copilot-review-instructions.md`]

### Agent and Skill Instruction Layer

The repository contains several `.github/agents/*.agent.md` files:

- Coordinator agent. [`.github/agents/coordinator.agent.md`]
- Developer agent. [`.github/agents/developer.agent.md`]
- Docs agent. [`.github/agents/docs.agent.md`]
- Fixer agent. [`.github/agents/fixer.agent.md`]
- Quality agent. [`.github/agents/quality.agent.md`]
- Review agent. [`.github/agents/review.agent.md`]

It also contains skills:

- `keep-a-changelog`. [`.github/skills/keep-a-changelog/SKILL.md`]
- `repo-wiki-navigation`. [`.github/skills/repo-wiki-navigation/SKILL.md`]

These files are best understood as an instruction/documentation layer for AI-assisted or structured repository work. The available evidence does not prove that these files are loaded by an application at runtime. [`.github/agents/coordinator.agent.md`; `.github/skills/repo-wiki-navigation/SKILL.md`]

Confidence: **medium** for their role as instruction assets; **low** for runtime integration. [`.github/agents/coordinator.agent.md`; `.github/agents/developer.agent.md`; `.github/skills/keep-a-changelog/SKILL.md`; `.github/skills/repo-wiki-navigation/SKILL.md`]

### Development Loop and Repository Hygiene

The `.devloops` source card has a background-work hint, indicating repository-specific development-loop configuration or guidance. [`.devloops`]

The `.gitignore` file defines ignored files for repository hygiene. [`.gitignore`]

The `.pi/AGENTS.md` documentation card indicates additional agent guidance under `.pi/`. [`.pi/AGENTS.md`]

Confidence: **medium** for file existence; **low** for exact behavior. [`.devloops`; `.gitignore`; `.pi/AGENTS.md`]

The following module diagram is based on visible repository structure, workflows, and configuration surfaces. It does not claim direct imports or runtime calls between application source modules.

```mermaid
flowchart TD
  Repo[repo-wiki repository]

  Repo --> WikiModel[Wiki schema / data model<br/>.llmwiki/schema.md]
  Repo --> EnvConfig[Environment configuration<br/>.env.example]
  Repo --> Workflows[GitHub Actions workflows]
  Repo --> Collaboration[Contribution and review surfaces]
  Repo --> AgentLayer[Agent and skill instructions]
  Repo --> DevHygiene[Dev-loop and hygiene files]

  Workflows --> CI[ci.yml]
  Workflows --> Wiki[wiki.yml]
  Workflows --> Publish[npm-publish.yml]
  Workflows --> Changelog[changelog workflows]
  Workflows --> ReviewContext[review-context.yml]

  Collaboration --> Issues[Issue templates]
  Collaboration --> PRs[Pull request template]
  Collaboration --> Copilot[Copilot review instructions]

  AgentLayer --> Agents[Coordinator / developer / docs / fixer / quality / review agents]
  AgentLayer --> Skills[keep-a-changelog / repo-wiki-navigation skills]

  Wiki -. configured by .-> EnvConfig
  Changelog -. GH_TOKEN .-> EnvConfig
  ReviewContext -. GH_TOKEN .-> EnvConfig
```

Diagram evidence: repository grouping comes from the supplied source-card paths; environment links are supported by env-var hints in `.env.example` and workflow cards. [`.env.example`; `.github/workflows/wiki.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`; `.llmwiki/schema.md`; `.github/ISSUE_TEMPLATE/task.yml`; `.github/agents/review.agent.md`; `.github/skills/repo-wiki-navigation/SKILL.md`]

## Runtime, Data, and Control-Flow Relationships

The available source cards do not include application source imports, function symbols, package scripts, or runtime implementation files. Therefore, runtime and control-flow relationships can only be described at the repository-automation level. [Source-card inventory supplied for this page; `.github/workflows/ci.yml`; `.github/workflows/wiki.yml`]

### Wiki Compilation Data Flow

A conservative data-flow model, supported by documentation intent and workflow/configuration cards, is:

1. Repository source and documentation are inputs to wiki generation. This is the documented product pattern, and `.llmwiki/schema.md` provides a schema/data-model surface. [docs/PLAN.md documentation card; docs/WHY.md documentation card; `.llmwiki/schema.md`]
2. The wiki workflow runs in GitHub Actions and is configured with `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`. [`.github/workflows/wiki.yml`]
3. Local or CI configuration may include `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_LLM_API_KEY`. [`.env.example`]
4. Plan documentation describes CI publishing behavior, but exact behavior should be verified against workflow and implementation files before being treated as current runtime behavior. [docs/plans/ci-publishing.md documentation card; docs/plans/github-action.md documentation card]

```mermaid
flowchart LR
  RepoSource[Repository source/docs] --> Compiler[Wiki compiler / workflow]
  Schema[.llmwiki/schema.md] --> Compiler
  Env[Environment variables<br/>LLMWIKI_COMPILER_MODE<br/>LLMWIKI_PUBLISH_REMOTE<br/>LLMWIKI_LLM_API_KEY] --> Compiler
  Compiler --> WikiOutput[Generated wiki content]
  WikiOutput --> PublishRemote[Configured wiki publish remote]

  Compiler -. optional provider boundary .-> LLM[LLM provider/API]
```

Limitations: this diagram is a conservative synthesis from workflow/env/schema/docs cards. It is not backed by import analysis or implementation source cards for the compiler itself. [`.github/workflows/wiki.yml`; `.env.example`; `.llmwiki/schema.md`; docs/plans/llm-compiler.md documentation card]

### Changelog and Review Automation Control Flow

The changelog and review-context workflows are background GitHub Actions surfaces. `changelog-on-merge.yml` and `review-context.yml` reference `GH_TOKEN`, implying authenticated GitHub operations. [`.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`]

A conservative automation flow is:

```mermaid
flowchart TD
  Event[GitHub event] --> Workflow[GitHub Actions workflow]
  Workflow --> Auth[GitHub token / GH_TOKEN]
  Workflow --> GitHubAPI[GitHub repository/API operations]
  Workflow --> ArtifactOrComment[Generated changelog, release, or review context output]
```

Limitations: the exact triggers, API calls, artifacts, comments, or commits are not visible in the source-card excerpts. [`.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/review-context.yml`]

### Package Publishing Flow

The `npm-publish.yml` workflow indicates npm package publishing automation. The README documentation card claims an extension entrypoint published as `@mfittko/repo-wiki/extension`, but no package manifest or source implementation card was supplied. [`.github/workflows/npm-publish.yml`; README.md documentation card]

Conservative flow:

```mermaid
flowchart LR
  ReleaseOrDispatch[Release/tag/manual publish event] --> NpmWorkflow[npm-publish.yml]
  NpmWorkflow --> PackageBuild[Package build/test step]
  PackageBuild --> NpmRegistry[npm registry]
```

Limitations: workflow triggers, package name, build commands, and registry configuration require inspection of workflow body and package files. [`.github/workflows/npm-publish.yml`; README.md documentation card]

## Build, Test, Deployment, and Operational Surfaces

The repository’s build/test/deploy architecture is represented in the supplied evidence primarily by GitHub Actions workflows. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/review-context.yml`]

| Operational Surface | File | Purpose Inferred from Name/Card | Env Vars / Hints | Confidence |
|---|---|---|---|---|
| CI | `.github/workflows/ci.yml` | Run continuous-integration checks. | Background-work hint. | Medium |
| Wiki generation/publish | `.github/workflows/wiki.yml` | Compile and/or publish wiki. | `LLMWIKI_COMPILER_MODE`, `LLMWIKI_PUBLISH_REMOTE`; background-work/environment-variable hints. | Medium |
| npm publish | `.github/workflows/npm-publish.yml` | Publish package to npm. | Background-work hint. | Medium |
| Changelog on merge | `.github/workflows/changelog-on-merge.yml` | Maintain changelog after merge-like events. | `GH_TOKEN`; background-work/environment-variable hints. | Medium |
| Release changelog | `.github/workflows/changelog-release.yml` | Release-oriented changelog automation. | Background-work hint. | Medium |
| Review context | `.github/workflows/review-context.yml` | Produce review context; likely supports review automation. | `GH_TOKEN`; background-work/environment-variable hints. | Medium |

No `package.json`, lockfile, test file, build script, or implementation source card was included in the supplied source-card list, so this page cannot verify package scripts, test framework, build commands, or deploy targets beyond workflow presence. [Source-card inventory supplied for this page; `.github/workflows/ci.yml`; `.github/workflows/npm-publish.yml`]

The following build/test/deploy diagram is supported at the workflow-file level only.

```mermaid
flowchart TD
  Change[Repository change / GitHub event] --> CI[CI workflow<br/>ci.yml]

  Change --> Wiki[Wiki workflow<br/>wiki.yml]
  Wiki --> WikiArtifact[Generated wiki output]
  Wiki --> WikiPublish[Optional configured wiki publish remote]

  Change --> Review[Review context workflow<br/>review-context.yml]
  Review --> ReviewOutput[Review context output]

  MergeOrRelease[Merge or release event] --> Changelog[Changelog workflows]
  Changelog --> ChangelogOutput[Changelog/release output]

  ReleasePublish[Publish event] --> NpmPublish[npm-publish.yml]
  NpmPublish --> NpmRegistry[npm registry]
```

Evidence: workflow filenames and source-card categories support the workflow nodes; env hints support configured wiki publish and GitHub-token-backed operations. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/review-context.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/npm-publish.yml`]

## Cross-Cutting Concerns

### Configuration

Configuration is exposed through environment variables in `.env.example` and workflow cards. [`.env.example`; `.github/workflows/wiki.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`]

| Variable | Evidence | Likely Concern | Notes |
|---|---|---|---|
| `GITHUB_REPOSITORY` | `.env.example` | Repository selection/context. | Value not reproduced. [`.env.example`] |
| `GITHUB_TOKEN` | `.env.example` | GitHub authentication. | Treat as secret. [`.env.example`] |
| `GH_TOKEN` | Changelog/review workflows | GitHub CLI/API authentication in CI. | Treat as secret. [`.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`] |
| `LLMWIKI_COMPILER_MODE` | `.env.example`, wiki workflow | Compiler behavior/mode. | Exact accepted values not visible in source cards. [`.env.example`; `.github/workflows/wiki.yml`] |
| `LLMWIKI_LLM_API_KEY` | `.env.example` | LLM provider authentication. | Treat as secret. [`.env.example`] |
| `LLMWIKI_PUBLISH_REMOTE` | wiki workflow | Wiki publishing remote. | Exact remote format not visible in source cards. [`.github/workflows/wiki.yml`] |

### Security and Secret Handling

The repository’s visible secret-bearing surfaces are token/API-key environment variables: `GITHUB_TOKEN`, `GH_TOKEN`, and `LLMWIKI_LLM_API_KEY`. No secret values are included here. [`.env.example`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`]

Security implications:

- Workflows that use GitHub tokens should be reviewed for permission scopes, trigger safety, and whether they run on untrusted pull request code. The available source-card excerpts do not expose permissions or triggers. [`.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`]
- Any LLM API key used for compilation must be managed as a secret and not embedded in generated wiki content. `.env.example` only lists the variable name. [`.env.example`]
- Wiki publishing to a remote should be reviewed for credential handling and branch/repository targeting. The wiki workflow references `LLMWIKI_PUBLISH_REMOTE`, but exact behavior is not visible. [`.github/workflows/wiki.yml`]

### APIs and External Boundaries

The visible external API boundaries are GitHub, npm, and an LLM provider boundary. GitHub and npm are supported by workflow/configuration evidence; the LLM provider boundary is supported by `.env.example` and partially validated plan documentation. [`.env.example`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; docs/plans/llm-compiler.md documentation card]

The exact package API, CLI commands, extension interface, and provider abstraction are not verifiable from the supplied source cards. [README.md documentation card; `.github/workflows/npm-publish.yml`]

### Data Models

`.llmwiki/schema.md` is the primary visible data-model/schema artifact. It should be treated as secondary to executable/schema-enforcing code if such code exists elsewhere in the repository, but no such implementation card was included in the supplied evidence. [`.llmwiki/schema.md`]

### Documentation Trust Model

This page follows the repository-compilation authority model:

- Source cards, workflows, configuration, and schema files are treated as high-authority evidence. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.env.example`; `.llmwiki/schema.md`]
- Markdown documentation cards such as `README.md`, `docs/PLAN.md`, and plan documents are used for intent and terminology, but operational claims are marked partially validated where source implementation evidence is not present. [README.md documentation card; docs/PLAN.md documentation card; docs/plans/ci-publishing.md documentation card]
- Stale documentation is not treated as current behavior. The `docs/plans/incremental-mode.md` documentation card is marked stale, so it should not be used as evidence of current incremental-mode implementation without source verification. [docs/plans/incremental-mode.md documentation card]

### Human/AI Collaboration Model

The repository includes structured agent and skill instructions, issue templates, PR template, and Copilot review instructions. These assets suggest that the repository architecture includes a collaboration layer for coordinated human and AI-assisted maintenance. [`.github/agents/coordinator.agent.md`; `.github/agents/developer.agent.md`; `.github/agents/docs.agent.md`; `.github/agents/fixer.agent.md`; `.github/agents/quality.agent.md`; `.github/agents/review.agent.md`; `.github/skills/keep-a-changelog/SKILL.md`; `.github/skills/repo-wiki-navigation/SKILL.md`; `.github/ISSUE_TEMPLATE/epic.yml`; `.github/pull_request_template.md`; `.github/copilot-review-instructions.md`]

The runtime binding between these agent/skill files and any automation platform is not established by the source cards. [`.github/agents/coordinator.agent.md`; `.github/skills/repo-wiki-navigation/SKILL.md`]

## Caveats and Open Questions

### Caveats

- The supplied source-card set does not include application implementation files, package manifests, lockfiles, test files, or import graphs. As a result, this page cannot verify internal module boundaries, exported APIs, CLI commands, package scripts, or exact runtime call chains. [Source-card inventory supplied for this page]
- Several diagrams in this page are inferred from repository structure, workflow names, environment-variable hints, and documentation cards. They should be read as architecture-context diagrams, not as verified implementation call graphs. [`.github/workflows/wiki.yml`; `.env.example`; `.llmwiki/schema.md`]
- README claims about `@mfittko/repo-wiki/extension` and `skills/repo-wiki-cli/SKILL.md` are only partially validated by the provided evidence; npm publishing workflow presence does not prove the exact package entrypoint. [README.md documentation card; `.github/workflows/npm-publish.yml`]
- Plan documents for CI publishing, GitHub Action behavior, and LLM compiler behavior are partially validated and may describe intended architecture rather than current implementation. [docs/plans/ci-publishing.md documentation card; docs/plans/github-action.md documentation card; docs/plans/llm-compiler.md documentation card]
- `docs/plans/incremental-mode.md` is marked stale and should not be used as evidence for current incremental mode. [docs/plans/incremental-mode.md documentation card]
- Workflow source-card excerpts do not expose triggers, permissions, jobs, commands, artifact names, or deploy conditions; those details require direct inspection of the workflow files. [`.github/workflows/ci.yml`; `.github/workflows/wiki.yml`; `.github/workflows/npm-publish.yml`; `.github/workflows/changelog-on-merge.yml`; `.github/workflows/changelog-release.yml`; `.github/workflows/review-context.yml`]

### Open Questions

| Question | Why It Matters | Evidence Gap |
|---|---|---|
| What are the actual package entrypoints, CLI commands, and exported APIs? | Needed to document runtime architecture and public integration contracts. | No `package.json`, source files, or CLI files in supplied source cards. [README.md documentation card] |
| What exact steps does `wiki.yml` run, and when does it publish? | Needed to verify wiki compile/publish behavior and deployment safety. | Workflow body not present in source-card excerpt. [`.github/workflows/wiki.yml`] |
| Does the compiler actually call an LLM provider, and which provider interface is implemented? | Needed to document external API contracts and secret handling. | `.env.example` lists `LLMWIKI_LLM_API_KEY`; plan docs mention provider-agnostic OpenAI-style completions, but implementation evidence is absent. [`.env.example`; docs/plans/llm-compiler.md documentation card] |
| Is incremental mode implemented? | Important for performance and wiki-update semantics. | Incremental-mode plan doc is stale; no implementation card supplied. [docs/plans/incremental-mode.md documentation card] |
| What tests run in CI? | Needed to document quality gates and build requirements. | `ci.yml` exists, but test commands/frameworks are not visible in source-card excerpts. [`.github/workflows/ci.yml`] |
| What permissions do token-using workflows request? | Needed for security review of `GH_TOKEN` and GitHub operations. | Workflow permission blocks/triggers not visible in source-card excerpts. [`.github/workflows/changelog-on-merge.yml`; `.github/workflows/review-context.yml`] |
| How are agent and skill files consumed? | Needed to distinguish passive documentation from active automation inputs. | Agent/skill files exist, but no runtime loader/integration source card is supplied. [`.github/agents/coordinator.agent.md`; `.github/skills/repo-wiki-navigation/SKILL.md`] |

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
