---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "3f31dbf0c428db0fdc5dc9d19f699ecdab9fdaf8"
page_state: "generated"
source_paths: [".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml"]
compiled_at: "2024-06-01T00:00:00Z"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# CI and Automation Module

## Purpose

This module provides comprehensive continuous integration (CI) and automation infrastructure for the repository. It includes configuration files, workflow definitions, issue and pull request templates, and documentation agents that collectively support automated testing, release management, changelog generation, code quality assurance, and documentation publishing.

The module's workflows automate key development lifecycle tasks such as:

- Running CI pipelines on code changes (`ci.yml`)
- Publishing npm packages (`npm-publish.yml`)
- Generating and updating changelogs on merges and releases (`changelog-on-merge.yml`, `changelog-release.yml`)
- Managing review contexts and pull request metadata (`review-context.yml`)
- Publishing and updating the project wiki (`wiki.yml`)

Additionally, the module defines GitHub issue templates (`config.yml`, `epic.yml`, `task.yml`) and pull request templates to standardize contribution processes.

The `.github/agents` markdown documents describe specialized automation agents responsible for coordinating workflows, developer interactions, documentation generation, fixing issues, quality assurance, and code review processes. These agents encapsulate roles and responsibilities that guide the automated and human-assisted parts of the CI and automation system.

Supporting skills such as "keep-a-changelog" and "repo-wiki-navigation" provide structured guidance for maintaining changelogs and navigating the repository wiki, enhancing automation and documentation quality.

## Source File List

- `.github/ISSUE_TEMPLATE/config.yml`
- `.github/ISSUE_TEMPLATE/epic.yml`
- `.github/ISSUE_TEMPLATE/task.yml`
- `.github/agents/coordinator.agent.md`
- `.github/agents/developer.agent.md`
- `.github/agents/docs.agent.md`
- `.github/agents/fixer.agent.md`
- `.github/agents/quality.agent.md`
- `.github/agents/review.agent.md`
- `.github/copilot-review-instructions.md`
- `.github/pull_request_template.md`
- `.github/skills/keep-a-changelog/SKILL.md`
- `.github/skills/repo-wiki-navigation/SKILL.md`
- `.github/workflows/changelog-on-merge.yml`
- `.github/workflows/changelog-release.yml`
- `.github/workflows/ci.yml`
- `.github/workflows/npm-publish.yml`
- `.github/workflows/review-context.yml`
- `.github/workflows/wiki.yml`

## Key Symbols and Entry Points

- **Workflows:**
  - `ci.yml`: Main continuous integration pipeline triggered on code changes.
  - `npm-publish.yml`: Automates publishing npm packages.
  - `changelog-on-merge.yml`: Updates changelog automatically on merges.
  - `changelog-release.yml`: Manages changelog updates during releases.
  - `review-context.yml`: Sets up review context and metadata for pull requests.
  - `wiki.yml`: Automates wiki compilation and publishing.

- **Agents:**
  - `coordinator.agent.md`: Defines the coordinator agent managing workflow orchestration.
  - `developer.agent.md`: Describes developer agent roles and engineering principles.
  - `docs.agent.md`: Covers documentation generation and expectations.
  - `fixer.agent.md`: Details the fixer agent's purpose and review workflow.
  - `quality.agent.md`: Defines quality assurance agent responsibilities.
  - `review.agent.md`: Explains the review agent's scope and inputs.

- **Templates:**
  - Issue templates (`config.yml`, `epic.yml`, `task.yml`) for standardized issue reporting.
  - Pull request template (`pull_request_template.md`) for consistent PR descriptions.

- **Skills:**
  - `keep-a-changelog/SKILL.md`: Guidance on maintaining changelogs.
  - `repo-wiki-navigation/SKILL.md`: Instructions for navigating the repository wiki.

## Dependencies and Imports

This module primarily consists of YAML and Markdown configuration and documentation files designed for GitHub Actions and GitHub repository automation. It depends on:

- GitHub Actions environment and runner infrastructure.
- Environment variables such as `GH_TOKEN`, `PR_NUMBER`, `INPUT_VERSION`, `VERSION`, `LLMWIKI_COMPILER_MODE`, `LLMWIKI_PUBLISH_REMOTE`, and `MODE` for workflow execution.
- GitHub repository features like issue templates, pull request templates, and wiki pages.

No external code libraries or imports are directly referenced within the source files.

## Related Tests

No explicit test files or test suites are included in this module. Testing of workflows and automation is likely performed via GitHub Actions runs and manual verification of automation outcomes.

## Known Gaps or Open Questions

- The documentation agent markdown files are marked as unvalidated, indicating that their content may require review or updates.
- There is no explicit mention of automated test coverage or validation workflows for the CI and automation configurations themselves.
- The source repository URL and commit SHA are unknown, limiting traceability.
- The integration details between agents and workflows are described in documentation but lack executable code references.
- The extent of human versus automated intervention in the agents' workflows is not fully detailed.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
