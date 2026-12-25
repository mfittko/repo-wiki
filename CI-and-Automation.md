---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "66a869071b9dedc658ecc057e34a10e956024450"
page_state: "generated"
source_paths: [".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# CI and Automation Module

## Purpose

This module encompasses the continuous integration (CI) and automation infrastructure for the repository, including configuration files, workflow definitions, issue and pull request templates, and documentation agents. It is designed to streamline development processes, enforce quality standards, automate changelog management, publishing, and wiki updates, and provide structured guidance for contributors and maintainers.

Key aspects include:

- **Issue and Pull Request Templates:** YAML configurations (`.github/ISSUE_TEMPLATE/*.yml`) and markdown templates (`.github/pull_request_template.md`) standardize issue reporting and PR submissions to improve clarity and consistency.
- **Agent Documentation:** Markdown files under `.github/agents/` describe roles and responsibilities of various automated agents (e.g., coordinator, developer, fixer, quality, review, docs) that assist in managing workflows, code quality, documentation, and reviews.
- **Skills Documentation:** Guides such as `keep-a-changelog` and `repo-wiki-navigation` provide best practices and instructions to maintain changelogs and navigate the repository wiki effectively.
- **CI Workflows:** YAML workflow files under `.github/workflows/` automate tasks such as running tests (`ci.yml`), managing changelogs on merges and releases (`changelog-on-merge.yml`, `changelog-release.yml`), publishing npm packages (`npm-publish.yml`), setting review contexts (`review-context.yml`), and updating the wiki (`wiki.yml`). These workflows often run in the background and utilize environment variables like `GH_TOKEN`, `LLMWIKI_COMPILER_MODE`, and `LLMWIKI_PUBLISH_REMOTE` for authentication and configuration.

Together, these components form a cohesive automation framework that supports continuous integration, quality assurance, documentation upkeep, and contributor guidance.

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

- **Issue Templates:** `config.yml`, `epic.yml`, `task.yml` define structured issue reporting formats.
- **Pull Request Template:** `pull_request_template.md` guides contributors on change summaries, acceptance criteria, and definition of done.
- **Agents:** Markdown documents describing automated roles:
  - `coordinator.agent.md` — manages workflow coordination and constraints.
  - `developer.agent.md` — outlines developer expectations and engineering principles.
  - `docs.agent.md` — focuses on documentation generation and maintenance.
  - `fixer.agent.md` — handles bug fixes and review workflows.
  - `quality.agent.md` — ensures code quality and output standards.
  - `review.agent.md` — manages review processes and follow-up scopes.
- **Copilot Review Instructions:** `copilot-review-instructions.md` provides guidance for AI-assisted code reviews.
- **Skills:** `keep-a-changelog/SKILL.md` and `repo-wiki-navigation/SKILL.md` offer procedural knowledge for changelog upkeep and wiki navigation.
- **Workflows:**
  - `ci.yml` — main continuous integration pipeline.
  - `changelog-on-merge.yml` and `changelog-release.yml` — automate changelog updates.
  - `npm-publish.yml` — automates npm package publishing.
  - `review-context.yml` — sets context for pull request reviews.
  - `wiki.yml` — automates wiki compilation and publishing.

## Dependencies and Imports

- The workflows rely on environment variables such as:
  - `GH_TOKEN` — GitHub authentication token for API access.
  - `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE` — control wiki compilation and publishing modes.
- The YAML workflow files do not explicitly import other files but are interconnected through GitHub Actions triggers and environment configurations.
- Markdown documentation files serve as references and guides rather than executable dependencies.

## Related Tests

- No explicit test files are included in this module.
- CI workflows (`ci.yml`) likely run tests defined elsewhere in the repository.
- Quality and review agents imply integration with testing and code quality tools, but no direct test scripts are part of this module.

## Known Gaps or Open Questions

- The documentation agent markdown files are marked as unvalidated; their completeness and accuracy may require review.
- No direct test scripts or test coverage reports are included, so the extent of automated testing integration is unclear.
- The exact implementation details of the agents and their interaction with workflows are not fully described in the source excerpts.
- The repository remote URL and commit SHA are placeholders and should be updated for accurate source tracking.
- The role of some environment variables (e.g., `LLMWIKI_COMPILER_MODE`) in the wiki workflow could benefit from further elaboration.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
