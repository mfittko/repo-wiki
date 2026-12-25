---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "3f31dbf0c428db0fdc5dc9d19f699ecdab9fdaf8"
page_state: "generated"
source_paths: [".devloops",".env.example",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml"]
arch_inputs_fingerprint: "55c9b8c6ad3e3ff7"
compiled_at: "2026-12-25T00:00:00Z"
kind: "architecture"
confidence: "low_to_medium"
claim_status: "partially_verified_from_configuration_and_docs_cards"
---

# Architecture

## Executive Architecture Summary

`repo-wiki` appears to be a repository-to-GitHub-Wiki knowledge-base project with automation for compiling, publishing, review context generation, changelog maintenance, and package publication. The strongest source evidence available for this architecture page is repository configuration and CI/workflow structure, not application implementation code. The architecture described here is therefore conservative and centered on observable operational surfaces. Evidence: `.github/workflows/wiki.yml`, `.github/workflows/review-context.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/ci.yml`, `.github/workflows/npm-publish.yml`, `.env.example`.

The repository exposes several architectural surfaces:

| Surface | Evidence | Architectural role | Confidence |
|---|---|---:|---:|
| Wiki compilation/publishing workflow | `.github/workflows/wiki.yml` | CI entry point for wiki generation and optional publishing; uses wiki-related environment variables. | Medium |
| CI workflow | `.github/workflows/ci.yml` | General validation surface for repository changes. | Medium |
| npm publishing workflow | `.github/workflows/npm-publish.yml` | Release/publication surface for a package artifact. | Medium |
| Changelog workflows | `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml` | Automation around changelog updates and release versioning. | Medium |
| Review context workflow | `.github/workflows/review-context.yml` | Automation for generating or collecting PR/review context. | Medium |
| Local/environment configuration | `.env.example` | Declares expected configuration variables for GitHub repository access and LLM/wiki compiler operation. | Medium |
| LLM Wiki schema documentation | `.llmwiki/schema.md` | Describes or constrains the generated knowledge-base schema. | Medium |
| Human/agent collaboration docs | `.github/agents/*.agent.md`, `.github/copilot-review-instructions.md`, `.pi/AGENTS.md` | Defines contributor/agent roles and review guidance. | Low to medium |
| Issue and PR templates | `.github/ISSUE_TEMPLATE/*.yml`, `.github/pull_request_template.md` | Governance and intake structure for repository work. | Medium |

The available documentation cards describe a broader product intent: an LLM Wiki pattern where raw sources remain authoritative and a generated wiki becomes a persistent derived artifact. Those claims are supported as intent by `docs/PLAN.md` and `docs/WHY.md`, and partially operationalized by `.llmwiki/schema.md` and `.github/workflows/wiki.yml`. Because no application source-code cards were provided in this input set, detailed internal class/function/module architecture cannot be verified from implementation code.

Key design decisions visible from the provided evidence:

1. **Configuration-driven operation**: `.env.example` names `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_LLM_API_KEY`, indicating local or CI execution depends on repository identity, GitHub authentication, compiler mode, and an LLM API credential. Evidence: `.env.example`.
2. **CI-hosted automation**: wiki, CI, changelog, release, npm publication, and review-context concerns are separated into distinct GitHub Actions workflow files. Evidence: `.github/workflows/*.yml`.
3. **Schema-backed wiki generation**: `.llmwiki/schema.md` is present as a data-model/schema document for the generated wiki. Evidence: `.llmwiki/schema.md`.
4. **Agent-assisted development workflow**: role-specific agent instructions and skills are stored under `.github/agents` and `.github/skills`. Evidence: `.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`, `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`.

## System and Repository Context

The repository boundary visible from the provided source cards is mainly a GitHub repository with automation, configuration, documentation, and schema assets. The source cards do not include implementation files such as `package.json`, `src/**`, CLI files, extension entrypoints, or tests, so internal runtime entry points and public APIs cannot be fully verified from this evidence set.

Observed repository structure:

| Area | Paths | Role |
|---|---|---|
| Environment configuration | `.env.example` | Documents expected local/CI variables for repository access, GitHub auth, compiler mode, and LLM API access. |
| GitHub Actions | `.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml` | Operational automation surfaces. |
| Issue/PR governance | `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md` | Structured planning, task intake, and PR review process. |
| Agent instructions | `.github/agents/*.agent.md`, `.github/copilot-review-instructions.md`, `.pi/AGENTS.md` | Human/AI contributor guidance and review expectations. |
| Skills | `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md` | Reusable process guidance for changelog and wiki navigation. |
| Wiki schema | `.llmwiki/schema.md` | Data-model/schema guidance for wiki generation. |
| Repository hygiene | `.gitignore`, `.devloops` | Ignore rules and development-loop metadata. |

External surfaces and dependencies visible from configuration:

| External surface | Evidence | Notes |
|---|---|---|
| GitHub repository and API/authentication | `.env.example`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` | `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, and `GH_TOKEN` indicate GitHub API/repository access. |
| GitHub Wiki remote/publishing target | `.github/workflows/wiki.yml` | `LLMWIKI_PUBLISH_REMOTE` suggests the wiki workflow can publish to a configured remote. |
| LLM provider/API | `.env.example` | `LLMWIKI_LLM_API_KEY` indicates an LLM-backed compiler mode or integration. |
| npm registry/package publishing | `.github/workflows/npm-publish.yml` | Workflow name indicates npm publication, but registry details are not available in the provided card. |
| GitHub Actions runtime | `.github/workflows/*.yml` | All workflow files are GitHub Actions operational entry points. |

Context diagram, limited to directly evidenced repository boundaries and external surfaces:

```mermaid
flowchart LR
  Developer[Developer or maintainer]
  GitHub[GitHub repository]
  Actions[GitHub Actions workflows]
  WikiRemote[GitHub Wiki / publish remote]
  GitHubAPI[GitHub API]
  LLM[LLM provider API]
  Npm[npm package registry]
  Schema[.llmwiki schema]

  Developer --> GitHub
  GitHub --> Actions
  Actions --> Schema
  Actions --> GitHubAPI
  Actions --> WikiRemote
  Actions --> Npm
  Actions --> LLM
```

Diagram evidence and limitations: the workflow nodes are supported by `.github/workflows/*.yml`; the schema node is supported by `.llmwiki/schema.md`; GitHub and LLM configuration are supported by `.env.example`, `.github/workflows/review-context.yml`, `.github/workflows/changelog-on-merge.yml`, and `.github/workflows/wiki.yml`. The exact execution steps inside the workflows are not represented because the source cards only expose workflow names, environment variables, categories, and hints, not full YAML contents.

## Major Modules and Responsibilities

### Wiki compilation and publishing automation

The wiki automation module is represented by `.github/workflows/wiki.yml`. The workflow has environment-variable evidence for `LLMWIKI_COMPILER_MODE`, `LLMWIKI_PUBLISH_REMOTE`, and `MODE`, which indicates it supports a configurable compiler mode and a publishing remote. Evidence: `.github/workflows/wiki.yml`.

Related configuration includes `.env.example`, which declares `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_LLM_API_KEY`. Evidence: `.env.example`.

Related data-model documentation is stored in `.llmwiki/schema.md`. Evidence: `.llmwiki/schema.md`.

Likely responsibilities, stated conservatively:

- Run wiki generation or validation in CI. Evidence: `.github/workflows/wiki.yml`.
- Use compiler mode configuration. Evidence: `.github/workflows/wiki.yml`, `.env.example`.
- Optionally interact with a publish remote. Evidence: `.github/workflows/wiki.yml`.
- Use schema/documentation contracts for generated wiki content. Evidence: `.llmwiki/schema.md`.

### CI validation automation

The CI module is represented by `.github/workflows/ci.yml`. It is categorized as CI and has background-work runtime hints in the provided source card. Evidence: `.github/workflows/ci.yml`.

Responsibilities that can be claimed from available evidence:

- Provide automated validation for repository changes. Evidence: `.github/workflows/ci.yml`.
- Run as background automation in GitHub Actions. Evidence: `.github/workflows/ci.yml`.

Exact jobs, package scripts, test commands, and build commands are not available from the source card and should not be inferred.

### Package publishing automation

The package publication module is represented by `.github/workflows/npm-publish.yml`. Evidence: `.github/workflows/npm-publish.yml`.

Responsibilities that can be claimed from available evidence:

- Provide an npm publishing workflow. Evidence: `.github/workflows/npm-publish.yml`.
- Operate as GitHub Actions background automation. Evidence: `.github/workflows/npm-publish.yml`.

The README documentation card claims an extension entrypoint is published as `@mfittko/repo-wiki/extension`, but this cannot be validated from the provided source cards because no `package.json` or implementation entrypoint card is present. Documentation card: `README.md` (`partially_validated`).

### Changelog and release automation

Changelog/release automation is represented by two workflows:

| Workflow | Evidence | Visible configuration |
|---|---|---|
| Changelog on merge | `.github/workflows/changelog-on-merge.yml` | Uses `GH_TOKEN` and `PR_NUMBER`. |
| Changelog release | `.github/workflows/changelog-release.yml` | Uses `INPUT_VERSION` and `VERSION`. |

The repository also includes a keep-a-changelog skill document at `.github/skills/keep-a-changelog/SKILL.md`, which provides process guidance for changelog work. Evidence: `.github/skills/keep-a-changelog/SKILL.md`.

Responsibilities:

- Automate changelog updates or checks around PR merge events. Evidence: `.github/workflows/changelog-on-merge.yml`.
- Support release/version-oriented changelog automation. Evidence: `.github/workflows/changelog-release.yml`.
- Provide contributor or agent guidance for changelog conventions. Evidence: `.github/skills/keep-a-changelog/SKILL.md`.

### Review-context and code-review automation

Review automation is represented by `.github/workflows/review-context.yml`, `.github/copilot-review-instructions.md`, `.github/agents/review.agent.md`, and other role-specific agent files. Evidence: `.github/workflows/review-context.yml`, `.github/copilot-review-instructions.md`, `.github/agents/review.agent.md`.

Responsibilities:

- Generate or collect review context through a workflow using `GH_TOKEN`. Evidence: `.github/workflows/review-context.yml`.
- Provide review instructions for Copilot or AI-assisted review. Evidence: `.github/copilot-review-instructions.md`.
- Define an explicit review-agent role. Evidence: `.github/agents/review.agent.md`.

### Agent and workflow governance

The repository includes multiple agent instruction documents:

- `.github/agents/coordinator.agent.md`
- `.github/agents/developer.agent.md`
- `.github/agents/docs.agent.md`
- `.github/agents/fixer.agent.md`
- `.github/agents/quality.agent.md`
- `.github/agents/review.agent.md`

These documents define role-specific guidance for AI/human collaboration. Evidence: listed `.github/agents/*.agent.md` files.

The repository also includes `.pi/AGENTS.md`, which is another agent/contributor instruction surface. Evidence: `.pi/AGENTS.md`.

Issue and PR templates provide structured planning and review intake:

- `.github/ISSUE_TEMPLATE/config.yml`
- `.github/ISSUE_TEMPLATE/epic.yml`
- `.github/ISSUE_TEMPLATE/task.yml`
- `.github/pull_request_template.md`

Evidence: listed issue-template and PR-template files.

### Wiki schema and navigation support

The repository includes `.llmwiki/schema.md`, which is categorized as a data-model documentation source. Evidence: `.llmwiki/schema.md`.

The repository also includes `.github/skills/repo-wiki-navigation/SKILL.md`, indicating a maintained skill or guide for navigating generated wiki content. Evidence: `.github/skills/repo-wiki-navigation/SKILL.md`.

Responsibilities:

- Define or document wiki-page/schema expectations. Evidence: `.llmwiki/schema.md`.
- Provide guidance for navigating the generated wiki. Evidence: `.github/skills/repo-wiki-navigation/SKILL.md`.

### Development-loop metadata and repository hygiene

The `.devloops` file has a background-work runtime hint and appears to represent development-loop metadata or automation configuration. Evidence: `.devloops`.

The `.gitignore` file provides repository hygiene rules. Evidence: `.gitignore`.

No stronger claims about these files' internal behavior can be made from the provided source cards.

Component/module diagram based on repository structure and workflow names:

```mermaid
flowchart TD
  Repo[repo-wiki repository]

  Repo --> Config[Environment configuration<br/>.env.example]
  Repo --> Schema[Wiki schema<br/>.llmwiki/schema.md]
  Repo --> Workflows[GitHub Actions workflows]
  Repo --> Governance[Issue and PR templates]
  Repo --> Agents[Agent and review guidance]
  Repo --> Skills[Reusable skills]
  Repo --> Hygiene[Repository hygiene]

  Workflows --> CI[CI<br/>ci.yml]
  Workflows --> Wiki[Wiki compile/publish<br/>wiki.yml]
  Workflows --> Publish[npm publish<br/>npm-publish.yml]
  Workflows --> Changelog[Changelog/release<br/>changelog-*.yml]
  Workflows --> ReviewCtx[Review context<br/>review-context.yml]

  Agents --> Review[Review agent/instructions]
  Agents --> Docs[Docs agent]
  Agents --> Quality[Quality/fixer/developer/coordinator roles]

  Skills --> ChangelogSkill[keep-a-changelog skill]
  Skills --> WikiNavSkill[repo-wiki navigation skill]
```

Diagram limitation: this is a repository-structure diagram, not a verified implementation dependency graph. It is supported by the presence and categorization of the listed files, but not by source-code import analysis.

## Runtime, Data, and Control-Flow Relationships

The strongest runtime evidence is workflow-based. The provided cards include no source-code imports, no application call graph, and no test execution details. Therefore, runtime/control flow can only be described at the operational level.

### Configuration flow

Environment/configuration variables visible from the cards:

| Variable | Evidence | Likely consumer/scope |
|---|---|---|
| `GITHUB_REPOSITORY` | `.env.example` | Local or CI repository identity configuration. |
| `GITHUB_TOKEN` | `.env.example` | GitHub authentication for local or CI operations. |
| `GH_TOKEN` | `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` | GitHub CLI/API authentication inside workflows. |
| `LLMWIKI_COMPILER_MODE` | `.env.example`, `.github/workflows/wiki.yml` | Wiki compiler mode selection. |
| `LLMWIKI_LLM_API_KEY` | `.env.example` | LLM provider authentication. |
| `LLMWIKI_PUBLISH_REMOTE` | `.github/workflows/wiki.yml` | Wiki publishing target/remote. |
| `MODE` | `.github/workflows/wiki.yml` | Generic workflow mode switch for wiki automation. |
| `PR_NUMBER` | `.github/workflows/changelog-on-merge.yml` | Pull-request-specific changelog automation. |
| `INPUT_VERSION` | `.github/workflows/changelog-release.yml` | Release version input. |
| `VERSION` | `.github/workflows/changelog-release.yml` | Release version value used by changelog/release automation. |

### Operational control paths

Observed high-level control paths:

1. **Wiki path**: GitHub Actions runs `.github/workflows/wiki.yml`; that workflow is configured with wiki compiler/publish variables and likely reads repository sources and schema artifacts. Evidence: `.github/workflows/wiki.yml`, `.env.example`, `.llmwiki/schema.md`.
2. **Validation path**: GitHub Actions runs `.github/workflows/ci.yml` to validate repository changes. Evidence: `.github/workflows/ci.yml`.
3. **Review context path**: GitHub Actions runs `.github/workflows/review-context.yml`, using `GH_TOKEN` for GitHub access. Evidence: `.github/workflows/review-context.yml`.
4. **Changelog path**: merge/release workflows use PR and version variables to automate changelog-related work. Evidence: `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`.
5. **Publication path**: `.github/workflows/npm-publish.yml` provides the package publication surface. Evidence: `.github/workflows/npm-publish.yml`.

Operational flow diagram:

```mermaid
flowchart TD
  Change[Repository change or manual workflow trigger]
  Change --> CI[CI workflow<br/>.github/workflows/ci.yml]
  Change --> Wiki[Wiki workflow<br/>.github/workflows/wiki.yml]
  Change --> ReviewCtx[Review context workflow<br/>.github/workflows/review-context.yml]
  Change --> ChangelogMerge[Changelog on merge<br/>.github/workflows/changelog-on-merge.yml]

  Wiki --> Schema[Wiki schema<br/>.llmwiki/schema.md]
  Wiki --> CompilerMode[LLMWIKI_COMPILER_MODE / MODE]
  Wiki --> PublishRemote[LLMWIKI_PUBLISH_REMOTE]

  ReviewCtx --> GitHubAuth[GH_TOKEN]
  ChangelogMerge --> PRNumber[PR_NUMBER]
  ChangelogRelease[Changelog release<br/>.github/workflows/changelog-release.yml] --> Version[INPUT_VERSION / VERSION]
  Publish[npm publish workflow<br/>.github/workflows/npm-publish.yml] --> Registry[npm registry]

  CI --> Result[Validation result]
  Wiki --> WikiResult[Generated/published wiki artifact or state]
  ReviewCtx --> ReviewResult[Review context output]
  ChangelogMerge --> ChangelogResult[Changelog update/check]
  ChangelogRelease --> ReleaseResult[Release changelog/version output]
```

Diagram limitations:

- The trigger types, job names, commands, and artifact paths are not available from the source cards.
- The connection from `npm-publish.yml` to npm registry is inferred from the workflow file name and should be treated as medium confidence, not a verified registry configuration.
- The exact wiki compiler implementation is not visible in the provided source cards.

## Build, Test, Deployment, and Operational Surfaces

### Build and test

The available CI evidence is `.github/workflows/ci.yml`, categorized as CI. Evidence: `.github/workflows/ci.yml`.

No package scripts, dependency manifests, test directories, or implementation test files are included in the provided source cards. As a result:

- The existence of automated CI is verified. Evidence: `.github/workflows/ci.yml`.
- The specific build command is not verified.
- The specific test command is not verified.
- The implementation language/runtime cannot be verified solely from the provided source cards.

### Wiki generation and deployment

The wiki workflow is the primary deployment-like surface for the generated knowledge base. Evidence: `.github/workflows/wiki.yml`.

Visible configuration:

| Configuration | Evidence | Role |
|---|---|---|
| `LLMWIKI_COMPILER_MODE` | `.github/workflows/wiki.yml`, `.env.example` | Selects compiler behavior/mode. |
| `LLMWIKI_PUBLISH_REMOTE` | `.github/workflows/wiki.yml` | Configures publish remote. |
| `MODE` | `.github/workflows/wiki.yml` | Generic workflow mode. |
| `GITHUB_REPOSITORY` | `.env.example` | Identifies repository target. |
| `GITHUB_TOKEN` | `.env.example` | Authenticates GitHub operations. |
| `LLMWIKI_LLM_API_KEY` | `.env.example` | Authenticates LLM provider. |

### Package publication

The npm publication workflow is represented by `.github/workflows/npm-publish.yml`. Evidence: `.github/workflows/npm-publish.yml`.

The README documentation card claims published npm package/extension surfaces, but this architecture page does not treat that as fully verified because no package manifest or implementation entrypoint card is included. Documentation card: `README.md` (`partially_validated`).

### Changelog/release operations

Changelog and release workflows are represented by:

- `.github/workflows/changelog-on-merge.yml`
- `.github/workflows/changelog-release.yml`

Evidence: listed workflow files.

The release workflow uses version-related variables (`INPUT_VERSION`, `VERSION`), and the merge workflow uses PR-related variables (`PR_NUMBER`) plus GitHub authentication (`GH_TOKEN`). Evidence: `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`.

### Review operations

The review-context workflow is represented by `.github/workflows/review-context.yml` and uses `GH_TOKEN`. Evidence: `.github/workflows/review-context.yml`.

Review guidance is represented by `.github/copilot-review-instructions.md` and `.github/agents/review.agent.md`. Evidence: `.github/copilot-review-instructions.md`, `.github/agents/review.agent.md`.

Build/test/deploy flow diagram:

```mermaid
flowchart LR
  PR[Pull request / repository change]

  PR --> CI[CI workflow]
  PR --> Review[Review context workflow]
  PR --> Wiki[Wiki workflow]
  PR --> ChangelogMerge[Changelog on merge workflow]

  CI --> Gate[Validation status]
  Review --> ReviewOutput[Review context]
  Wiki --> WikiOutput[Wiki artifact or published wiki]
  ChangelogMerge --> ChangelogOutput[Changelog update/check]

  Release[Release/version operation] --> ChangelogRelease[Changelog release workflow]
  ChangelogRelease --> VersionedChangelog[Versioned changelog output]

  PublishTrigger[Package publish trigger] --> NpmPublish[npm publish workflow]
  NpmPublish --> PackageRegistry[npm package registry]
```

Diagram limitation: this shows operational surfaces evidenced by workflow files, not exact workflow job order or trigger conditions.

## Cross-Cutting Concerns

### Configuration management

Configuration is environment-variable driven in the visible source cards. `.env.example` lists GitHub repository/authentication values, wiki compiler mode, and LLM API key configuration. `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, and `.github/workflows/review-context.yml` also expose workflow-specific environment variables. Evidence: `.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`.

Security note: this page names environment-variable keys only and does not include secret values. Evidence paths indicate secret-like variables exist, but no values were provided or copied.

### Authentication and secrets

The repository uses or expects authentication for:

| Secret/auth surface | Evidence | Notes |
|---|---|---|
| GitHub token | `.env.example`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` | `GITHUB_TOKEN` and `GH_TOKEN` indicate GitHub API or CLI authentication. |
| LLM API key | `.env.example` | `LLMWIKI_LLM_API_KEY` indicates LLM provider authentication. |
| Wiki publish remote | `.github/workflows/wiki.yml` | `LLMWIKI_PUBLISH_REMOTE` may identify a publishing destination; credentials are not shown in the provided card. |

### Data model and generated documentation contract

The `.llmwiki/schema.md` file is the primary visible schema/data-model source. Evidence: `.llmwiki/schema.md`.

The repository's documentation cards describe an LLM Wiki product pattern and a generated knowledge base. Documentation cards: `docs/PLAN.md`, `docs/WHY.md`. Those documents are useful for intent, but operational claims should be validated against implementation or workflow files before being treated as current behavior.

### Documentation trust model

The current architecture page follows this trust model:

1. CI/configuration/source cards are treated as the highest-confidence evidence available here. Evidence: `.github/workflows/*.yml`, `.env.example`, `.llmwiki/schema.md`.
2. Documentation cards are used only for product intent and terminology when not contradicted by configuration. Documentation cards: `README.md`, `docs/PLAN.md`, `docs/WHY.md`, `docs/plans/*.md`.
3. Claims requiring implementation proof, such as exact CLI commands, exported package entrypoints, or compiler internals, are marked as unverified when no implementation source cards are present.

### Process governance

Issue templates, PR templates, agent instructions, and skills form a governance layer around the technical system. Evidence: `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`, `.github/agents/*.agent.md`, `.github/skills/*.md`, `.pi/AGENTS.md`.

These files suggest the repository is designed to support structured issue planning, role-based contribution, review discipline, changelog maintenance, and wiki navigation.

## Caveats and Open Questions

### Caveats

- **No implementation source cards were provided.** This page cannot verify internal application modules, imports, class/function boundaries, CLI implementation, package exports, or runtime call graphs. Evidence gap: source cards include configuration, workflows, docs, schema, and templates, but no `src/**`, package manifest, test files, or implementation entrypoint cards.
- **Workflow internals are only partially visible.** The source cards identify workflow files, environment variables, and runtime hints, but not complete jobs, triggers, permissions, shell commands, or artifacts. Evidence: `.github/workflows/*.yml`.
- **README package claims are not fully verified here.** The README card claims an extension entrypoint published as `@mfittko/repo-wiki/extension`, but no package manifest or source entrypoint card is available in this evidence set. Documentation card: `README.md` (`partially_validated`).
- **Architecture diagrams are structural/operational, not implementation call graphs.** Diagrams in this page are supported by repository structure and workflow/configuration evidence, but they do not prove internal runtime dependencies.
- **The LLM provider boundary is inferred from configuration key names.** `LLMWIKI_LLM_API_KEY` strongly indicates an LLM provider/API integration, but the provider, protocol, and request/response flow are not verified from implementation code. Evidence: `.env.example`.

### Open questions

1. What are the actual runtime entry points: CLI, library API, GitHub Action, extension, or all of these?
   - Needs evidence from package manifest and implementation source files.
2. What commands does `.github/workflows/ci.yml` run for build, lint, and tests?
   - Needs full workflow contents and package/test files.
3. What commands does `.github/workflows/wiki.yml` run, and what artifacts or branches/remotes does it publish?
   - Needs full workflow contents and implementation source.
4. What schema constraints are defined in `.llmwiki/schema.md`, and are they enforced by code or only documented?
   - Needs schema details and compiler implementation.
5. How does the project interact with the LLM API?
   - Needs implementation source for provider abstraction, request construction, retry/error handling, and secret handling.
6. Is npm publishing tied to tags, releases, manual dispatch, or another trigger?
   - Needs full `.github/workflows/npm-publish.yml` contents.
7. How are changelog updates generated and validated?
   - Needs full changelog workflow contents and related scripts.
8. What is the relationship between `.github/agents`, `.github/skills`, `.pi/AGENTS.md`, and actual automated execution?
   - Needs tooling or workflow evidence showing whether these files are consumed by automation or only by contributors/agents.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
