---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: [".devloops",".env.example",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml"]
arch_inputs_fingerprint: "7ac011bc8dbdb1d5"
compiled_at: "2026-12-25T00:00:00Z"
kind: "architecture"
confidence: "low_to_medium"
claim_status: "partially_verified_from_configuration_and_documentation_cards"
---

# Architecture

## Executive Architecture Summary

`repo-wiki` is a repository-oriented wiki/compiler project whose documented product intent is to maintain an LLM-readable GitHub Wiki from repository sources, with raw source files treated as authoritative and the wiki treated as a generated, persistent knowledge artifact. This intent is described in the documentation cards for `README.md`, `docs/PLAN.md`, and `docs/WHY.md`; however, the source-card set available for this page contains configuration, CI, schema, and contributor/agent files rather than the implementation source files for the compiler or package entry points. Therefore, this page treats operational claims as **configuration-verified only where CI/configuration evidence exists**, and otherwise marks product-level architecture as documentation-derived. [README.md documentation card; docs/PLAN.md documentation card; docs/WHY.md documentation card; `.llmwiki/schema.md`]

At this commit, the source evidence supports these architectural areas:

| Area | Evidence | Confidence |
|---|---|---:|
| Wiki generation/publishing automation | Dedicated `wiki.yml` workflow with environment variables for compiler mode and publish remote. | Medium, from `.github/workflows/wiki.yml` |
| CI and package publication | Workflows exist for CI and npm publishing. | Medium, from `.github/workflows/ci.yml`, `.github/workflows/npm-publish.yml` |
| Changelog automation | Merge/release changelog workflows and a keep-a-changelog skill exist. | Medium, from `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/skills/keep-a-changelog/SKILL.md` |
| Review/context automation | Review-context workflow, Copilot review instructions, PR template, issue templates, and agent instructions exist. | Medium, from `.github/workflows/review-context.yml`, `.github/copilot-review-instructions.md`, `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/*.yml`, `.github/agents/*.agent.md` |
| Configuration boundary | Example environment variables include GitHub repository/token configuration, compiler mode, and LLM API key. | Medium, from `.env.example` |
| Wiki data-model/schema guidance | `.llmwiki/schema.md` exists and is identified as data-model documentation. | Medium, from `.llmwiki/schema.md` |

The main design decision visible from the available evidence is that the repository is organized around **GitHub-native automation surfaces**: workflows, issue/PR templates, Copilot/agent instructions, and wiki schema documentation. The actual compiler implementation, package scripts, exported APIs, and runtime import graph are not present in the supplied source cards, so module boundaries below are intentionally conservative. [`.github/workflows/wiki.yml`, `.github/workflows/ci.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/review-context.yml`, `.github/agents/coordinator.agent.md`, `.llmwiki/schema.md`]

## System and Repository Context

The repository boundary supported by the source-card set includes:

- GitHub Actions workflows under `.github/workflows/`, covering CI, wiki generation/publishing, npm publishing, changelog updates/releases, and review-context automation. [`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`]
- GitHub issue and pull request contribution surfaces, including issue templates, a pull request template, and Copilot review instructions. [`.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`, `.github/copilot-review-instructions.md`]
- Agent/skill instruction surfaces for coordinated development, review, documentation, fixing, quality, changelog maintenance, and repo-wiki navigation. [`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`, `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`]
- Environment configuration examples for GitHub access, compiler mode, and an LLM API key. No concrete secret values are present in this generated page. [`.env.example`]
- A wiki/schema documentation area under `.llmwiki/`. [`.llmwiki/schema.md`]

The documentation cards describe additional public/product surfaces: a package extension entry point named `@mfittko/repo-wiki/extension`, a skill at `skills/repo-wiki-cli/SKILL.md`, and local bootstrap commands. These are **not directly verified by the supplied source cards**, so they are treated as documentation-derived open evidence rather than confirmed repository structure in this page. [README.md documentation card]

```mermaid
flowchart LR
  Maintainer["Maintainer / Contributor"] --> GitHubRepo["repo-wiki GitHub repository"]

  GitHubRepo --> IssuesPRs["Issue / PR surfaces<br/>templates, PR template, review instructions"]
  GitHubRepo --> Workflows["GitHub Actions workflows"]
  GitHubRepo --> AgentsSkills["Agent and skill instructions"]
  GitHubRepo --> WikiSchema[".llmwiki schema documentation"]

  Workflows --> CI["CI workflow"]
  Workflows --> WikiAutomation["Wiki workflow"]
  Workflows --> NpmPublish["npm publish workflow"]
  Workflows --> ChangelogAutomation["Changelog workflows"]
  Workflows --> ReviewContext["Review-context workflow"]

  Env["Environment variables<br/>GitHub repo/token, compiler mode,<br/>LLM API key, publish remote"] --> Workflows

  WikiAutomation -. "publishing target inferred from workflow env name" .-> GitHubWiki["GitHub Wiki / remote wiki target"]
```

Diagram status: the repository boundary and workflow categories are directly supported by file paths in `.github/workflows/` and `.env.example`. The final edge from wiki automation to a GitHub Wiki/remote wiki target is inferred from the `wiki.yml` workflow name and `LLMWIKI_PUBLISH_REMOTE` environment variable, not from inspected workflow steps. [`.github/workflows/wiki.yml`, `.env.example`]

## Major Modules and Responsibilities

### Wiki compiler and wiki schema surface

The repository’s documented core purpose is to compile repository information into a GitHub Wiki-style knowledge base. The schema/data-model surface is represented by `.llmwiki/schema.md`, which is identified in the source cards as data-model documentation. [`.llmwiki/schema.md`; README.md documentation card; docs/PLAN.md documentation card]

The available configuration evidence shows that wiki-related execution can be controlled by:

- `LLMWIKI_COMPILER_MODE`, present in `.env.example` and referenced by the wiki workflow. [`.env.example`, `.github/workflows/wiki.yml`]
- `LLMWIKI_PUBLISH_REMOTE`, referenced by the wiki workflow. [`.github/workflows/wiki.yml`]
- `LLMWIKI_LLM_API_KEY`, present in `.env.example`, implying an LLM-provider credential may be used by local or automated compiler operation. [`.env.example`]

The documentation card for `docs/plans/llm-compiler.md` says the planned/partially validated production LLM boundary should be provider-agnostic and compatible with OpenAI-style chat completions. This is a design-intent claim from documentation, not implementation evidence in the supplied source cards. [docs/plans/llm-compiler.md documentation card]

### GitHub Actions automation module

The `.github/workflows/` directory is the strongest verified operational surface in the supplied evidence. It contains workflows for:

| Workflow | Responsibility indicated by filename/source card | Evidence |
|---|---|---|
| `ci.yml` | Continuous integration. | `.github/workflows/ci.yml` |
| `wiki.yml` | Wiki generation/publishing automation; references compiler/publish environment variables. | `.github/workflows/wiki.yml` |
| `npm-publish.yml` | npm package publication. | `.github/workflows/npm-publish.yml` |
| `changelog-on-merge.yml` | Changelog automation on merge; references `GH_TOKEN`. | `.github/workflows/changelog-on-merge.yml` |
| `changelog-release.yml` | Changelog/release automation. | `.github/workflows/changelog-release.yml` |
| `review-context.yml` | Review-context automation; references `GH_TOKEN`. | `.github/workflows/review-context.yml` |

These workflow responsibilities are inferred from file names and source-card metadata only; step-level behavior is not available in the provided cards. [`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`]

### Contribution and review governance module

The repository includes GitHub-native contribution governance files:

- Issue template configuration and templates for epics and tasks. [`.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`]
- Pull request template. [`.github/pull_request_template.md`]
- Copilot review instructions. [`.github/copilot-review-instructions.md`]

Together, these files define the repository’s human-facing workflow and review expectations. Exact field-level template requirements are not available from the source-card excerpts, so this page does not claim specific required issue or PR fields. [`.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`, `.github/copilot-review-instructions.md`]

### Agent and skill instruction module

The repository includes multiple agent instruction files under `.github/agents/`:

- Coordinator agent. [`.github/agents/coordinator.agent.md`]
- Developer agent. [`.github/agents/developer.agent.md`]
- Documentation agent. [`.github/agents/docs.agent.md`]
- Fixer agent. [`.github/agents/fixer.agent.md`]
- Quality agent. [`.github/agents/quality.agent.md`]
- Review agent. [`.github/agents/review.agent.md`]

It also includes skill instructions for changelog work and repo-wiki navigation. [`.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`]

The source-card metadata marks the coordinator agent and `.devloops` as having background-work hints, and several workflows are also marked as background-work. This suggests the repository is designed to support asynchronous automation and AI-assisted repository maintenance, but exact orchestration behavior is not verified from implementation source. [`.github/agents/coordinator.agent.md`, `.devloops`, `.github/workflows/wiki.yml`, `.github/workflows/ci.yml`]

### Environment and operational configuration module

The `.env.example` file declares example environment-variable names used by local or automated operations:

| Variable | Architectural role inferred from name/source card | Evidence |
|---|---|---|
| `GITHUB_REPOSITORY` | Identifies the target GitHub repository. | `.env.example` |
| `GITHUB_TOKEN` | Authenticates GitHub API or remote operations. | `.env.example` |
| `LLMWIKI_COMPILER_MODE` | Selects compiler mode. | `.env.example`, `.github/workflows/wiki.yml` |
| `LLMWIKI_LLM_API_KEY` | Authenticates to an LLM provider or LLM-compatible service. | `.env.example` |

Additional workflow-specific environment variables include:

| Variable | Used by | Evidence |
|---|---|---|
| `GH_TOKEN` | Changelog-on-merge and review-context workflows. | `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` |
| `LLMWIKI_PUBLISH_REMOTE` | Wiki workflow publishing target/configuration. | `.github/workflows/wiki.yml` |

No values are reproduced here. [`.env.example`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`, `.github/workflows/wiki.yml`]

### Planning and product architecture documentation

The documentation cards contain several architecture-relevant plans:

- `docs/plans/ci-publishing.md` describes a CI/publishing architecture involving testing and fetching existing wiki state. [docs/plans/ci-publishing.md documentation card]
- `docs/plans/github-action.md` describes a GitHub Action architecture that can upload a local wiki as an artifact and conditionally publish when credentials are configured. [docs/plans/github-action.md documentation card]
- `docs/plans/incremental-mode.md` is marked stale and describes an incremental-mode architecture. It should not be treated as current behavior without source confirmation. [docs/plans/incremental-mode.md documentation card]
- `docs/plans/llm-compiler.md` describes a provider-agnostic LLM compiler boundary compatible with OpenAI-style chat completions. [docs/plans/llm-compiler.md documentation card]

These plans help explain intended architecture but are lower authority than code, workflow definitions, and configuration. [docs/PLAN.md documentation card]

```mermaid
flowchart TB
  Repo["Repository source tree"]

  Repo --> WikiSurface["Wiki/compiler surface<br/>.llmwiki schema + wiki workflow"]
  Repo --> Automation["GitHub Actions automation"]
  Repo --> Governance["Contribution and review governance"]
  Repo --> AgentSkills["Agent and skill instructions"]
  Repo --> EnvConfig["Environment configuration"]

  WikiSurface --> Schema[".llmwiki/schema.md"]
  WikiSurface --> WikiWorkflow[".github/workflows/wiki.yml"]

  Automation --> CI["ci.yml"]
  Automation --> Publish["npm-publish.yml"]
  Automation --> Changelog["changelog-on-merge.yml<br/>changelog-release.yml"]
  Automation --> ReviewCtx["review-context.yml"]

  Governance --> Issues["issue templates"]
  Governance --> PRs["pull_request_template.md"]
  Governance --> Copilot["copilot-review-instructions.md"]

  AgentSkills --> Agents["coordinator/developer/docs/fixer/quality/review agents"]
  AgentSkills --> Skills["keep-a-changelog<br/>repo-wiki-navigation"]

  EnvConfig --> EnvExample[".env.example"]
```

Diagram status: this is a source-structure diagram derived from verified paths in the supplied source cards. It does not represent an implementation import graph. [`.llmwiki/schema.md`, `.github/workflows/wiki.yml`, `.github/workflows/ci.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`, `.github/ISSUE_TEMPLATE/config.yml`, `.github/pull_request_template.md`, `.github/copilot-review-instructions.md`, `.github/agents/coordinator.agent.md`, `.github/skills/keep-a-changelog/SKILL.md`, `.env.example`]

## Runtime, Data, and Control-Flow Relationships

The supplied source cards do not include implementation files with imports, functions, classes, package exports, or concrete runtime call chains. As a result, this section is limited to configuration- and workflow-level relationships. [Source-card set; `.github/workflows/*.yml`; `.env.example`]

Supported runtime/control-flow observations:

1. **Environment-driven operation**  
   Local or automated execution is configured through environment variables for GitHub repository identity, GitHub credentials, compiler mode, LLM API access, and wiki publish remote. [`.env.example`, `.github/workflows/wiki.yml`]

2. **Wiki automation is a GitHub Actions concern**  
   The presence of `.github/workflows/wiki.yml` and its use of `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE` indicates that wiki generation/publishing is operationalized through GitHub Actions. Step-level data flow is not available in the source-card excerpt. [`.github/workflows/wiki.yml`]

3. **Changelog/review workflows use GitHub authentication**  
   The changelog-on-merge and review-context workflows reference `GH_TOKEN`, indicating authenticated GitHub operations. The exact API calls or commands are not available from the source-card excerpt. [`.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`]

4. **Agent/skill files are instruction surfaces, not confirmed executable modules**  
   The `.github/agents/*.agent.md` and `.github/skills/*/SKILL.md` files are Markdown instruction/configuration assets. The provided evidence does not show a runtime loader or invocation path for these files. [`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`, `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`]

Because scanner/import/runtime evidence is absent for implementation modules, no concrete sequence diagram is included.

## Build, Test, Deployment, and Operational Surfaces

The repository exposes several operational surfaces through GitHub Actions:

| Surface | Evidence | Verified details |
|---|---|---|
| CI | `.github/workflows/ci.yml` | Workflow exists; step-level commands not available in source card. |
| Wiki generation/publishing | `.github/workflows/wiki.yml` | Workflow exists and references `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`. |
| npm publication | `.github/workflows/npm-publish.yml` | Workflow exists; package name, registry, and trigger details are not verified from source-card excerpt. |
| Changelog on merge | `.github/workflows/changelog-on-merge.yml` | Workflow exists and references `GH_TOKEN`. |
| Changelog release | `.github/workflows/changelog-release.yml` | Workflow exists; step-level commands not available in source card. |
| Review context | `.github/workflows/review-context.yml` | Workflow exists and references `GH_TOKEN`. |

The documentation card for `README.md` mentions local bootstrap commands and an extension entry point, but those claims are not validated against package files in the supplied source cards. [README.md documentation card]

```mermaid
flowchart LR
  Event["GitHub event or manual/local trigger<br/>(exact triggers not verified)"] --> CI["CI workflow<br/>ci.yml"]
  Event --> Wiki["Wiki workflow<br/>wiki.yml"]
  Event --> Npm["npm publish workflow<br/>npm-publish.yml"]
  Event --> ChangelogMerge["Changelog on merge<br/>changelog-on-merge.yml"]
  Event --> ChangelogRelease["Changelog release<br/>changelog-release.yml"]
  Event --> ReviewContext["Review context<br/>review-context.yml"]

  EnvWiki["LLMWIKI_COMPILER_MODE<br/>LLMWIKI_PUBLISH_REMOTE"] --> Wiki
  EnvGitHub["GH_TOKEN"] --> ChangelogMerge
  EnvGitHub --> ReviewContext

  Wiki -. "possible generated wiki output / publish remote" .-> WikiTarget["Wiki remote or artifact<br/>(target details not verified)"]
  Npm -. "possible package registry publish" .-> Registry["npm registry<br/>(registry details not verified)"]
```

Diagram status: workflow existence and referenced environment variables are supported by source cards. Trigger types, commands, artifacts, package registry details, and exact publish targets are not verified by the supplied excerpts and are shown as uncertain where applicable. [`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`]

## Cross-Cutting Concerns

### Configuration and secrets

The repository uses environment-variable-based configuration for GitHub and LLM-related operation. The example file names variables but this page intentionally does not reproduce any secret values. [`.env.example`]

Security-sensitive variables include GitHub tokens and LLM API credentials:

- `GITHUB_TOKEN` and `GH_TOKEN` are authentication variables for GitHub operations. [`.env.example`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`]
- `LLMWIKI_LLM_API_KEY` is an LLM-provider credential by name; provider-specific behavior is not verified from source. [`.env.example`]
- `LLMWIKI_PUBLISH_REMOTE` configures wiki publishing remote behavior in the wiki workflow. [`.github/workflows/wiki.yml`]

### Documentation trust and source authority

This architecture page follows the repository-compilation authority model:

- Source/configuration/CI files are treated as higher authority for operational behavior. [`.github/workflows/wiki.yml`, `.env.example`, `.llmwiki/schema.md`]
- Markdown plans and README documentation are used for product intent and terminology, but operational claims from those documents are not treated as current behavior unless supported by source/configuration evidence. [README.md documentation card; docs/PLAN.md documentation card; docs/plans/llm-compiler.md documentation card]
- `docs/plans/incremental-mode.md` is explicitly marked stale in the documentation cards and should not be used as current architecture without additional source evidence. [docs/plans/incremental-mode.md documentation card]

### Data model

The visible data-model surface is `.llmwiki/schema.md`. Its source-card classification identifies it as data-model documentation, but the excerpt does not expose the schema fields or validation mechanism. [`.llmwiki/schema.md`]

### Human and AI-assisted review

Review and contribution quality are addressed through:

- GitHub issue templates and PR template. [`.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`]
- Copilot review instructions. [`.github/copilot-review-instructions.md`]
- Agent instructions for review, quality, development, documentation, fixing, and coordination. [`.github/agents/review.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/coordinator.agent.md`]

These files indicate an architecture that includes process automation and AI-assisted governance as first-class repository assets, although the supplied evidence does not show how or whether each instruction file is executed by a tool. [`.github/agents/*.agent.md`, `.github/copilot-review-instructions.md`]

### Release and changelog discipline

Changelog-related automation is represented by two workflows and a keep-a-changelog skill. The exact release policy and changelog format are not verified from the excerpts. [`.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/skills/keep-a-changelog/SKILL.md`]

## Caveats and Open Questions

1. **Implementation source is not present in the supplied source cards.**  
   The available evidence does not include package manifests, TypeScript/JavaScript source files, CLI files, tests, or import graphs. Therefore, this page cannot verify actual compiler internals, exported APIs, package scripts, or runtime dependencies. [Source-card set]

2. **README package-entry claims are not source-verified here.**  
   The README documentation card says the extension entry point is published as `@mfittko/repo-wiki/extension` and that a skill is shipped in `skills/repo-wiki-cli/SKILL.md`; those files/exports are not present in the supplied source cards. This should be verified against `package.json`, source files, and published package configuration before being treated as current behavior. [README.md documentation card]

3. **Workflow step behavior is not available from excerpts.**  
   Workflow files are present, but source-card excerpts do not include triggers, jobs, commands, permissions, artifacts, or deployment targets. Diagrams in this page therefore show workflow categories and environment-variable relationships only. [`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`]

4. **Wiki publishing target is inferred.**  
   The existence of `wiki.yml` and `LLMWIKI_PUBLISH_REMOTE` supports a wiki-publishing concern, but the exact remote target, branch, artifact behavior, and credentials policy are not verified from step-level workflow evidence. [`.github/workflows/wiki.yml`]

5. **LLM provider boundary is documentation-derived.**  
   Provider-agnostic/OpenAI-compatible LLM architecture is described in a partially validated plan, but the source cards do not include implementation code for providers, adapters, prompts, or API clients. [docs/plans/llm-compiler.md documentation card; `.env.example`]

6. **Incremental mode should be treated as unresolved.**  
   The incremental-mode plan is marked stale in the documentation cards, so this architecture page does not present incremental compilation as current behavior. [docs/plans/incremental-mode.md documentation card]

7. **Agent execution path is unknown.**  
   Agent and skill files exist as Markdown assets, but no loader, runner, or integration mechanism is visible in the supplied source cards. [`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`, `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`]

8. **Schema details are not included in the source-card excerpt.**  
   `.llmwiki/schema.md` exists and is classified as data-model documentation, but this page cannot enumerate schema entities, fields, or validation rules from the available excerpt. [`.llmwiki/schema.md`]

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
