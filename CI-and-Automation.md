---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "a7d0a546adac5131f20e942593125f6c459b9736"
page_state: "generated"
source_paths: [".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# CI and Automation Module

## Purpose

This module encompasses the continuous integration (CI) and automation infrastructure for the repository, including configuration files, workflow definitions, issue and pull request templates, and documentation agents. It is designed to streamline development processes such as issue tracking, code review, changelog management, publishing, and wiki maintenance through automated workflows and agent roles.

Key aspects include:

- **Issue and Pull Request Templates:** YAML configurations for issue templates (`config.yml`, `epic.yml`, `task.yml`) and a Markdown pull request template to standardize contributions.
- **Agent Documentation:** Markdown files describing various GitHub agents (`coordinator.agent.md`, `developer.agent.md`, `docs.agent.md`, `fixer.agent.md`, `quality.agent.md`, `review.agent.md`) that define roles and responsibilities in the automation and review processes.
- **Copilot Review Instructions:** Guidance for AI-assisted code review workflows.
- **Skills Documentation:** Markdown skill guides for changelog maintenance and repository wiki navigation.
- **GitHub Actions Workflows:** YAML files defining CI pipelines and automation tasks such as changelog updates on merge, release changelog generation, continuous integration runs, npm package publishing, review context setup, and wiki compilation and publishing. These workflows often run in the background and utilize environment variables like `GH_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_PUBLISH_REMOTE`.

Together, these components form a comprehensive automation framework to improve code quality, documentation, and release management.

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

- **Issue Templates:** `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml`
- **Pull Request Template:** `.github/pull_request_template.md`
- **Agent Roles and Responsibilities:** `.github/agents/*.agent.md` files define the purpose, expectations, and workflows for various automation agents.
- **Copilot Review Guidance:** `.github/copilot-review-instructions.md`
- **Skills Documentation:** `.github/skills/keep-a-changelog/SKILL.md`, `.github/skills/repo-wiki-navigation/SKILL.md`
- **CI and Automation Workflows:** `.github/workflows/*.yml` files, including:
  - `ci.yml` — main continuous integration pipeline
  - `changelog-on-merge.yml` and `changelog-release.yml` — changelog automation
  - `npm-publish.yml` — npm package publishing automation
  - `review-context.yml` — sets up review context environment
  - `wiki.yml` — automates wiki compilation and publishing

## Dependencies and Imports

- The workflows rely on GitHub Actions environment variables such as:
  - `GH_TOKEN` — for authentication in changelog and review context workflows
  - `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE` — for wiki compilation and publishing automation
- The module depends on GitHub Actions infrastructure and the repository's configured secrets.
- No explicit external imports are declared in the YAML or Markdown source files.

## Related Tests

- No explicit test files or test workflows are included in this module.
- Testing of workflows and automation likely occurs through GitHub Actions runs triggered by repository events.
- Validation of issue templates and agent documentation may be manual or integrated into broader repository quality checks.

## Known Gaps or Open Questions

- The agent documentation files are marked as unvalidated, indicating potential need for review or updates.
- There is no explicit mention of automated tests or validation workflows for the CI and automation configurations themselves.
- The exact implementation details and interactions of the agents within the automation framework are not fully detailed in the source excerpts.
- The integration and usage of skills documentation in automation workflows could be further clarified.
- The repository remote URL and commit SHA are placeholders and should be updated for accurate source tracking.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
