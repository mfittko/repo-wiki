---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "a7d0a546adac5131f20e942593125f6c459b9736"
page_state: "generated"
source_paths: [".devloops",".env.example",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml"]
arch_inputs_fingerprint: "2c04dd50b0dde671"
compiled_at: "2026-12-25T00:00:00Z"
kind: "architecture"
confidence: "low_to_medium"
claim_status: "source-card-limited; architecture inferred primarily from repository configuration, CI, schemas, and documentation cards"
---

# Architecture

## Executive Architecture Summary

`repo-wiki` is organized around generating and maintaining a repository wiki/knowledge base, with evidence of wiki schema documentation, GitHub Actions automation, agent/skill guidance, issue templates, and environment-based configuration. The strongest architectural evidence available in the provided source cards is repository operations and automation rather than application source imports or runtime code. The repository includes a documented wiki schema surface at `.llmwiki/schema.md`, operational CI/publishing workflows under `.github/workflows/`, environment configuration examples in `.env.example`, and multiple GitHub agent/skill instruction files under `.github/agents/` and `.github/skills/` (`.llmwiki/schema.md`, `.github/workflows/wiki.yml`, `.github/workflows/ci.yml`, `.env.example`, `.github/agents/coordinator.agent.md`, `.github/skills/repo-wiki-navigation/SKILL.md`).

The repository appears to have these major architectural areas:

| Area | Evidence | Responsibility |
| --- | --- | --- |
| Wiki/schema model | `.llmwiki/schema.md` | Defines or documents the wiki knowledge-base schema/data model surface. |
| CI and automation | `.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml` | Runs validation, wiki generation/publishing, package publishing, changelog automation, and review-context automation. |
| Configuration | `.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/review-context.yml`, `.github/workflows/changelog-on-merge.yml` | Uses environment variables for GitHub integration, compiler mode, LLM API access, publishing remotes, and workflow GitHub tokens. |
| Collaboration and governance | `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`, `.github/copilot-review-instructions.md` | Provides issue/PR/review structures and contribution guidance. |
| Agent and skill guidance | `.github/agents/*.agent.md`, `.github/skills/*/SKILL.md`, `.pi/AGENTS.md` | Documents role-specific agent behavior and reusable skills for repo-wiki navigation/changelog work. |

Key design decisions visible from the source cards are:

- The project relies on GitHub-native automation and repository metadata as operational surfaces, because all listed workflows are under `.github/workflows/` and include CI, wiki, publishing, changelog, and review-context jobs (`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`).
- Runtime/operation configuration is environment-variable driven, with example variables for repository selection, GitHub authentication, compiler mode, and LLM API access (`.env.example`).
- Wiki generation has an explicit schema/documentation model surface in `.llmwiki/schema.md` (`.llmwiki/schema.md`).
- Human/AI collaboration is a first-class repository concern through agent instructions, skills, issue templates, PR templates, and Copilot review instructions (`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`, `.github/skills/repo-wiki-navigation/SKILL.md`, `.github/skills/keep-a-changelog/SKILL.md`, `.github/copilot-review-instructions.md`, `.github/pull_request_template.md`).

## System and Repository Context

The available source cards describe the repository boundary mostly through configuration and GitHub metadata. The repository exposes operational surfaces through GitHub Actions workflows and environment variables, and it includes documentation/agent instruction assets for contributors and AI-assisted workflows (`.github/workflows/wiki.yml`, `.github/workflows/ci.yml`, `.github/workflows/review-context.yml`, `.env.example`, `.github/agents/coordinator.agent.md`, `.github/skills/repo-wiki-navigation/SKILL.md`).

### Repository boundary and external surfaces

| External surface | Evidence | Architectural role |
| --- | --- | --- |
| GitHub repository identity | `.env.example` lists `GITHUB_REPOSITORY` | Identifies the target repository for local or automated wiki operations. |
| GitHub API/authentication | `.env.example` lists `GITHUB_TOKEN`; workflow cards list `GH_TOKEN` for selected automation | Enables authenticated GitHub operations such as repository/wiki/review/changelog automation. |
| LLM provider/API | `.env.example` lists `LLMWIKI_LLM_API_KEY` | Indicates LLM-backed compilation/generation is configurable via an API key. |
| Compiler mode | `.env.example` and `.github/workflows/wiki.yml` list `LLMWIKI_COMPILER_MODE` | Selects compiler behavior/mode for local or CI wiki workflows. |
| Wiki publishing remote | `.github/workflows/wiki.yml` lists `LLMWIKI_PUBLISH_REMOTE` | Configures wiki publish destination/remote in the wiki workflow. |
| GitHub Actions | `.github/workflows/*.yml` | Runs CI, wiki generation/publishing, publishing, changelog, and review-context workflows. |
| GitHub issue and PR UI | `.github/ISSUE_TEMPLATE/*.yml`, `.github/pull_request_template.md` | Structures planning and contribution workflows. |
| Agent/assistant tooling | `.github/agents/*.agent.md`, `.github/skills/*/SKILL.md`, `.pi/AGENTS.md` | Provides guidance for role-based AI-assisted repository work. |

### Context diagram

The diagram below is based on verified repository structure and environment-variable surfaces from the source cards. It intentionally does **not** show application-internal source modules because import/runtime evidence was not provided.

```mermaid
flowchart LR
  Maintainer["Maintainer / Contributor"]
  GitHub["GitHub Repository"]
  Actions["GitHub Actions Workflows"]
  Wiki["Wiki / Knowledge Base"]
  LLM["LLM Provider API"]
  NPM["npm Publishing Surface"]
  Agents["Agent & Skill Guidance"]

  Maintainer -->|"issues, PRs, review workflow"| GitHub
  GitHub -->|"workflow triggers/config"| Actions
  Actions -->|"wiki workflow uses compiler mode and publish remote"| Wiki
  Actions -->|"publish workflow"| NPM
  Actions -->|"LLMWIKI_LLM_API_KEY / compiler mode"| LLM
  Agents -->|"instructions and navigation skills"| Maintainer
  Agents -->|"repository work guidance"| GitHub
```

Evidence for this diagram: workflows are present under `.github/workflows/`, the wiki workflow declares `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`, `.env.example` declares `LLMWIKI_LLM_API_KEY`, issue/PR metadata exists under `.github/ISSUE_TEMPLATE/` and `.github/pull_request_template.md`, and agent/skill files exist under `.github/agents/` and `.github/skills/` (`.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.env.example`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`, `.github/agents/coordinator.agent.md`, `.github/skills/repo-wiki-navigation/SKILL.md`).

## Major Modules and Responsibilities

### Wiki schema and knowledge-base model

The `.llmwiki/schema.md` file is the repository’s explicit schema/data-model documentation surface for the wiki system (`.llmwiki/schema.md`). Because the available source card identifies it as `data-model` documentation, it should be treated as a high-level model contract or schema reference, but exact schema fields and enforcement behavior are not visible from the provided excerpts (`.llmwiki/schema.md`).

Responsibilities:

- Describe the expected structure of generated wiki knowledge-base content (`.llmwiki/schema.md`).
- Provide a stable model reference for compiler/output behavior where implemented by source code not present in the provided source cards (`.llmwiki/schema.md`).

### Wiki workflow automation

The repository contains a dedicated wiki workflow at `.github/workflows/wiki.yml` (`.github/workflows/wiki.yml`). Its source card shows configuration/runtime hints for background work and environment-variable use, including `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE` (`.github/workflows/wiki.yml`).

Responsibilities:

- Run wiki-related automation in GitHub Actions (`.github/workflows/wiki.yml`).
- Configure compiler mode for workflow execution through `LLMWIKI_COMPILER_MODE` (`.github/workflows/wiki.yml`).
- Configure publishing through `LLMWIKI_PUBLISH_REMOTE` (`.github/workflows/wiki.yml`).

### CI workflow

The repository has a CI workflow at `.github/workflows/ci.yml` (`.github/workflows/ci.yml`). The available card indicates it is a CI YAML file with background-work hints, but it does not expose job names, script commands, or test matrices (`.github/workflows/ci.yml`).

Responsibilities:

- Run repository CI checks in GitHub Actions (`.github/workflows/ci.yml`).
- Provide automated quality gates before or during integration, subject to the exact workflow definition not visible in the source card (`.github/workflows/ci.yml`).

### Package publishing workflow

The repository has an npm publishing workflow at `.github/workflows/npm-publish.yml` (`.github/workflows/npm-publish.yml`). The file name and CI card identify this as the publishing automation surface, but package contents, package name, triggers, and registry configuration are not visible from the provided excerpt (`.github/workflows/npm-publish.yml`).

Responsibilities:

- Automate npm publishing through GitHub Actions (`.github/workflows/npm-publish.yml`).
- Participate in release/deployment operations, subject to the concrete workflow configuration (`.github/workflows/npm-publish.yml`).

### Changelog workflows and changelog skill

The repository contains changelog automation workflows and a related skill file: `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, and `.github/skills/keep-a-changelog/SKILL.md` (`.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/skills/keep-a-changelog/SKILL.md`). The `changelog-on-merge` workflow uses `GH_TOKEN` according to the source card (`.github/workflows/changelog-on-merge.yml`).

Responsibilities:

- Maintain changelog content during merge/release processes (`.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`).
- Provide skill guidance for changelog conventions or operations (`.github/skills/keep-a-changelog/SKILL.md`).
- Use GitHub authentication for changelog automation where required (`.github/workflows/changelog-on-merge.yml`).

### Review-context workflow and review guidance

The repository has review-context automation at `.github/workflows/review-context.yml`, plus review guidance in `.github/copilot-review-instructions.md`, `.github/pull_request_template.md`, and `.github/agents/review.agent.md` (`.github/workflows/review-context.yml`, `.github/copilot-review-instructions.md`, `.github/pull_request_template.md`, `.github/agents/review.agent.md`). The workflow card lists `GH_TOKEN` as an environment variable (`.github/workflows/review-context.yml`).

Responsibilities:

- Generate or maintain review context through a GitHub Actions workflow (`.github/workflows/review-context.yml`).
- Provide review instructions for Copilot or similar review tooling (`.github/copilot-review-instructions.md`).
- Structure pull requests through a PR template (`.github/pull_request_template.md`).
- Provide role-specific review-agent guidance (`.github/agents/review.agent.md`).

### Agent role guidance

The `.github/agents/` directory contains role-specific agent documentation for coordinator, developer, docs, fixer, quality, and review roles (`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`). The coordinator card includes a background-work hint (`.github/agents/coordinator.agent.md`).

Responsibilities:

- Define expected behavior for role-oriented AI-assisted repository work (`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`).
- Support coordination, development, documentation, fixing, quality, and review activities as separate documented roles (`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`).

### Skills and repository navigation guidance

The repository includes skills for changelog work and repo-wiki navigation: `.github/skills/keep-a-changelog/SKILL.md` and `.github/skills/repo-wiki-navigation/SKILL.md` (`.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`).

Responsibilities:

- Provide reusable instructions for maintaining changelogs (`.github/skills/keep-a-changelog/SKILL.md`).
- Provide reusable navigation instructions for the repo-wiki system (`.github/skills/repo-wiki-navigation/SKILL.md`).

### Issue and planning templates

The repository includes GitHub issue template configuration plus epic and task templates (`.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`).

Responsibilities:

- Structure work intake and planning in GitHub Issues (`.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`).
- Separate larger epics from task-level work items (`.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`).

### Component/module diagram

This component diagram is based on repository structure and workflow/configuration surfaces, not verified runtime imports.

```mermaid
flowchart TB
  Config["Configuration\n.env.example"]
  Schema["Wiki Schema\n.llmwiki/schema.md"]
  Workflows["GitHub Actions\n.github/workflows/"]
  WikiWF["Wiki Workflow\nwiki.yml"]
  CI["CI Workflow\nci.yml"]
  Publish["npm Publish\nnpm-publish.yml"]
  Changelog["Changelog Automation\nchangelog-*.yml"]
  ReviewCtx["Review Context\nreview-context.yml"]
  Governance["Issue / PR / Review Templates\n.github/ISSUE_TEMPLATE + PR template"]
  Agents["Agents\n.github/agents/*.agent.md"]
  Skills["Skills\n.github/skills/*/SKILL.md"]

  Workflows --> WikiWF
  Workflows --> CI
  Workflows --> Publish
  Workflows --> Changelog
  Workflows --> ReviewCtx

  Config -. "env variables configure" .-> WikiWF
  Config -. "GitHub/LLM credentials examples" .-> Workflows
  Schema -. "model reference for wiki content" .-> WikiWF
  Governance -. "structures work" .-> Workflows
  Agents -. "role guidance" .-> Governance
  Skills -. "task guidance" .-> Agents
```

Evidence: `.env.example`, `.llmwiki/schema.md`, `.github/workflows/wiki.yml`, `.github/workflows/ci.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`, `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`, `.github/agents/*.agent.md`, `.github/skills/*/SKILL.md`.

## Runtime, Data, and Control-Flow Relationships

The provided source cards do not include application source files with imports, call graphs, class/function symbols, or package scripts. Therefore, runtime relationships can only be stated for environment-driven workflow/configuration surfaces and repository automation (`.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`).

### Environment-driven operation

The repository defines example environment variables for local or automated operation:

| Variable | Evidence | Inferred architectural purpose |
| --- | --- | --- |
| `GITHUB_REPOSITORY` | `.env.example` | Selects/identifies a GitHub repository target. |
| `GITHUB_TOKEN` | `.env.example` | Provides GitHub authentication for local or tool-driven operations. |
| `LLMWIKI_COMPILER_MODE` | `.env.example`, `.github/workflows/wiki.yml` | Selects wiki compiler behavior/mode. |
| `LLMWIKI_LLM_API_KEY` | `.env.example` | Authenticates to an LLM provider/API for LLM-backed wiki compilation. |
| `LLMWIKI_PUBLISH_REMOTE` | `.github/workflows/wiki.yml` | Configures the wiki publishing remote/destination. |
| `GH_TOKEN` | `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml` | Provides GitHub authentication inside selected workflows. |

No secret values are included in the repository source cards, and this page intentionally records only variable names, not values (`.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`).

### Control-flow evidence from workflows

Workflow files indicate background automation for CI, wiki, publishing, changelog, and review context, but the source cards do not expose triggers, jobs, commands, or artifact paths (`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`). Consequently, the control-flow below is limited to verified workflow categories and known configuration variables.

```mermaid
flowchart LR
  RepoEvent["Repository Event\n(trigger not visible in cards)"]
  CI["ci.yml\nCI checks"]
  Wiki["wiki.yml\nwiki automation"]
  Publish["npm-publish.yml\nnpm publish automation"]
  Changelog["changelog-on-merge.yml / changelog-release.yml\nchangelog automation"]
  Review["review-context.yml\nreview context automation"]
  Env["Environment variables\n.env.example / workflow env"]

  RepoEvent --> CI
  RepoEvent --> Wiki
  RepoEvent --> Publish
  RepoEvent --> Changelog
  RepoEvent --> Review

  Env --> Wiki
  Env --> Changelog
  Env --> Review
```

This diagram is deliberately high-level. The existence of the workflow files is verified, but the exact event triggers and internal job dependencies are not visible in the provided source cards (`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`).

## Build, Test, Deployment, and Operational Surfaces

The source cards identify CI and deployment-related workflows but do not include `package.json`, build scripts, test scripts, lockfiles, or source-code entrypoints. This section therefore treats GitHub Actions workflows as the verified build/test/deploy surfaces (`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`).

### Verified operational workflow surfaces

| Workflow | Evidence | Operational category | Known configuration |
| --- | --- | --- | --- |
| CI | `.github/workflows/ci.yml` | Build/test/validation automation | No environment variables visible in card. |
| Wiki | `.github/workflows/wiki.yml` | Wiki generation/publishing automation | `LLMWIKI_COMPILER_MODE`, `LLMWIKI_PUBLISH_REMOTE`. |
| npm publish | `.github/workflows/npm-publish.yml` | Package publishing/deployment automation | No environment variables visible in card. |
| Changelog on merge | `.github/workflows/changelog-on-merge.yml` | Changelog automation | `GH_TOKEN`. |
| Changelog release | `.github/workflows/changelog-release.yml` | Release/changelog automation | No environment variables visible in card. |
| Review context | `.github/workflows/review-context.yml` | Review support automation | `GH_TOKEN`. |

### Build/test/deploy flow diagram

This diagram is based on workflow filenames/categories and visible environment-variable surfaces. It does not assert exact workflow triggers or job ordering.

```mermaid
flowchart TD
  Change["Repository change / release activity\n(trigger details not visible)"]
  CI["CI workflow\n.github/workflows/ci.yml"]
  Wiki["Wiki workflow\n.github/workflows/wiki.yml"]
  Npm["npm publish workflow\n.github/workflows/npm-publish.yml"]
  ChangelogMerge["Changelog on merge\n.github/workflows/changelog-on-merge.yml"]
  ChangelogRelease["Changelog release\n.github/workflows/changelog-release.yml"]
  ReviewContext["Review context\n.github/workflows/review-context.yml"]

  Change --> CI
  Change --> Wiki
  Change --> ReviewContext
  Change --> ChangelogMerge
  Change --> ChangelogRelease
  Change --> Npm

  Wiki -->|"LLMWIKI_COMPILER_MODE / LLMWIKI_PUBLISH_REMOTE"| WikiOut["Wiki output or publish remote"]
  Npm --> NpmOut["npm package publishing surface"]
  ChangelogMerge --> ChangelogOut["Changelog updates"]
  ChangelogRelease --> ChangelogOut
  ReviewContext --> ReviewOut["Review context artifacts or comments\n(exact output not visible)"]
```

Evidence: workflow cards for `.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, and `.github/workflows/review-context.yml`.

## Cross-Cutting Concerns

### Configuration

Configuration is environment-variable based for local/example execution and workflow execution. `.env.example` lists `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_LLM_API_KEY`; the wiki workflow lists `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`; changelog and review-context workflows list `GH_TOKEN` (`.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`).

### Security and secret handling

The repository surfaces authentication through variable names rather than hard-coded values in the provided cards. Sensitive variables include GitHub tokens and LLM API keys; these should be supplied through local environment files or GitHub Actions secrets rather than committed values (`.env.example`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/review-context.yml`). This generated page intentionally does not include any token or API-key values (`.env.example`).

### Data model and schema

The wiki data model/schema is documented under `.llmwiki/schema.md`, which is tagged as a data-model documentation source in the source cards (`.llmwiki/schema.md`). Exact schema fields, validation rules, and compatibility guarantees are not visible in the supplied card excerpt and should be validated against the file content before making stronger claims (`.llmwiki/schema.md`).

### Documentation and source-of-truth hierarchy

Operational claims in this page prefer CI/configuration/source-card evidence over secondary planning documentation. The source cards include many documentation files, including agents, skills, PR templates, and plans, but no application source implementation files or import graphs were provided (`.github/agents/coordinator.agent.md`, `.github/skills/repo-wiki-navigation/SKILL.md`, `.github/pull_request_template.md`, `.llmwiki/schema.md`). As a result, this architecture page treats runtime implementation details as uncertain unless represented by environment variables, workflow files, or schema documentation (`.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/ci.yml`, `.llmwiki/schema.md`).

### Governance and contribution workflow

The repository includes issue templates for epics and tasks, a pull request template, and Copilot review instructions, indicating that repository governance and contribution workflow are intentionally structured (`.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/pull_request_template.md`, `.github/copilot-review-instructions.md`).

### AI-assisted work patterns

The repository includes multiple role-specific agent documents and skill documents, indicating explicit support for AI-assisted or agent-guided work across coordination, development, documentation, fixing, quality, review, changelog, and repo-wiki navigation tasks (`.github/agents/coordinator.agent.md`, `.github/agents/developer.agent.md`, `.github/agents/docs.agent.md`, `.github/agents/fixer.agent.md`, `.github/agents/quality.agent.md`, `.github/agents/review.agent.md`, `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`, `.pi/AGENTS.md`).

## Caveats and Open Questions

- **Application source code was not included in the provided source cards.** No imports, symbols, package scripts, runtime entrypoints, or implementation modules were available, so this page cannot verify internal compiler architecture, function/class boundaries, package exports, or concrete dependency chains (`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.llmwiki/schema.md`).
- **Workflow internals are not visible from the cards.** The page can identify workflow files and visible environment variables, but cannot assert exact triggers, jobs, commands, runners, artifacts, permissions, or ordering without reading the full workflow YAML (`.github/workflows/ci.yml`, `.github/workflows/wiki.yml`, `.github/workflows/npm-publish.yml`, `.github/workflows/changelog-on-merge.yml`, `.github/workflows/changelog-release.yml`, `.github/workflows/review-context.yml`).
- **Diagrams are structure-based and conservative.** The context, component, and operational diagrams are inferred from repository paths, workflow names, and environment-variable surfaces, not from runtime traces or import graphs (`.env.example`, `.github/workflows/wiki.yml`, `.github/workflows/ci.yml`, `.github/workflows/npm-publish.yml`).
- **Schema details are not expanded.** `.llmwiki/schema.md` is identified as the wiki data-model surface, but its concrete fields and validation rules are not available in the source-card excerpt (`.llmwiki/schema.md`).
- **Package/public API claims require validation.** Documentation cards mention package and extension concepts, but no package manifest or source entrypoint was included in the source cards; this page therefore does not assert package names, exports, commands, or public API details beyond the npm publishing workflow surface (`.github/workflows/npm-publish.yml`).
- **LLM provider behavior is only indicated by configuration.** `LLMWIKI_LLM_API_KEY` suggests an LLM-backed operation surface, but provider selection, request shape, retries, caching, and model behavior are not verifiable from the available source cards (`.env.example`).
- **Publishing destination semantics are uncertain.** `LLMWIKI_PUBLISH_REMOTE` indicates a configurable publishing remote in the wiki workflow, but the exact remote format, authentication model, and publish mechanism require direct inspection of `.github/workflows/wiki.yml` and implementation code (`.github/workflows/wiki.yml`).
- **Agent and skill files are documentation guidance, not implementation.** They are useful for understanding intended work patterns, but they do not prove runtime behavior unless tied to executable tooling or workflows (`.github/agents/coordinator.agent.md`, `.github/skills/repo-wiki-navigation/SKILL.md`, `.pi/AGENTS.md`).

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
