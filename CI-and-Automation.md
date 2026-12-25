---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "15a87785620ac6ef4fc70bcefd962ceb20f48eb1"
page_state: "generated"
source_paths: [".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# CI and Automation Module

## Purpose

This module provides comprehensive continuous integration (CI) and automation infrastructure for the repository. It includes configuration files, workflow definitions, issue and pull request templates, and documentation agents that collectively support automated testing, code quality checks, changelog management, publishing, and wiki compilation.

Key goals and responsibilities reflected in the source include:

- **Issue and PR Management:** Standardized issue templates (`config.yml`, `epic.yml`, `task.yml`) and a pull request template to ensure consistent reporting and review processes.
- **Agent Roles:** Documentation describing specialized agents (`coordinator.agent.md`, `developer.agent.md`, `docs.agent.md`, `fixer.agent.md`, `quality.agent.md`, `review.agent.md`) that automate or assist in various aspects of the development lifecycle, such as coordination, development, documentation, fixing, quality assurance, and review.
- **Automated Workflows:** YAML workflow files (`ci.yml`, `changelog-on-merge.yml`, `changelog-release.yml`, `npm-publish.yml`, `review-context.yml`, `wiki.yml`) that automate CI pipelines, changelog generation, npm package publishing, review context setup, and wiki compilation.
- **Skills Documentation:** Guides on repository skills like changelog maintenance and wiki navigation to support contributors in following best practices.
- **Copilot Integration:** Instructions for using Copilot in pull request reviews to enhance automation and developer assistance.

Together, these components form a robust automation backbone that improves code quality, streamlines collaboration, and maintains up-to-date documentation.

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

- **Issue Templates:** `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/epic.yml`, `.github/ISSUE_TEMPLATE/task.yml` define structured issue reporting formats.
- **Pull Request Template:** `.github/pull_request_template.md` guides contributors on PR content and acceptance criteria.
- **Agents:** Markdown documents describing roles and workflows for automation agents:
  - `coordinator.agent.md` — orchestrates workflows and constraints.
  - `developer.agent.md` — outlines developer expectations and principles.
  - `docs.agent.md` — manages documentation output.
  - `fixer.agent.md` — handles fixes and review workflows.
  - `quality.agent.md` — ensures quality standards.
  - `review.agent.md` — manages review inputs and follow-ups.
- **Copilot Review Instructions:** `.github/copilot-review-instructions.md` provides guidance for AI-assisted code reviews.
- **Skills Documentation:** `.github/skills/keep-a-changelog/SKILL.md` and `.github/skills/repo-wiki-navigation/SKILL.md` describe repository best practices.
- **Workflows:**
  - `ci.yml` — main continuous integration pipeline.
  - `changelog-on-merge.yml` and `changelog-release.yml` — automate changelog updates.
  - `npm-publish.yml` — automates npm package publishing.
  - `review-context.yml` — sets up environment for review automation.
  - `wiki.yml` — automates wiki compilation and publishing.

## Dependencies and Imports

- The workflows rely on environment variables such as `GH_TOKEN` for authentication and `LLMWIKI_COMPILER_MODE`, `LLMWIKI_PUBLISH_REMOTE` for wiki compilation and publishing.
- No explicit external imports are declared in the YAML workflows or Markdown documentation.
- The module integrates tightly with GitHub Actions infrastructure and GitHub repository settings.

## Related Tests

- No explicit test files or test suites are included in this module.
- Testing is implicitly handled via the CI workflows defined in `.github/workflows/ci.yml` and related YAML files.
- Quality and review agents suggest automated checks and review processes that contribute to validation.

## Known Gaps or Open Questions

- The documentation agent files are marked as unvalidated; further review may be needed to confirm completeness and accuracy.
- No explicit test coverage or unit tests are referenced; the extent of automated testing beyond CI pipeline execution is unclear.
- The exact implementation details and runtime behavior of the agents described in Markdown are not detailed in source code form.
- Environment variable requirements for workflows imply external secrets management but details are not provided.
- The interaction between Copilot review instructions and automated workflows could be further elaborated.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
