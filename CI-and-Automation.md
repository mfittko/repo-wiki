---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "7736e2a71834e339d7efc53944c277e4b571a02c"
page_state: "generated"
source_paths: [".github/ISSUE_TEMPLATE/config.yml",".github/ISSUE_TEMPLATE/epic.yml",".github/ISSUE_TEMPLATE/task.yml",".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/pull_request_template.md",".github/skills/keep-a-changelog/SKILL.md",".github/skills/repo-wiki-navigation/SKILL.md",".github/workflows/changelog-on-merge.yml",".github/workflows/changelog-release.yml",".github/workflows/ci.yml",".github/workflows/npm-publish.yml",".github/workflows/review-context.yml",".github/workflows/wiki.yml"]
compiled_at: "<ISO-8601 timestamp>"
kind: "module"
confidence: "medium"
claim_status: "source-grounded"
---

# CI and Automation Module

## Purpose

This module provides comprehensive continuous integration (CI) and automation infrastructure for the repository, combining configuration, documentation, and source code to streamline development workflows. It includes GitHub Actions workflows for CI pipelines, changelog management, npm publishing, and wiki compilation. The module also defines issue and pull request templates to standardize contributions and integrates specialized "agent" documentation describing automated roles such as coordinators, developers, fixers, quality assurance, reviewers, and documentation maintainers.

Key goals include:

- Automating build, test, and release processes via GitHub Actions workflows.
- Enforcing consistent issue and pull request formats through YAML templates.
- Supporting changelog generation and release note automation.
- Facilitating automated review and quality control with defined agent roles.
- Enabling wiki content automation and navigation skills.
- Providing guidance for Copilot-assisted code reviews.

This module is foundational for maintaining high-quality, automated, and well-documented project lifecycle management.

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

- **GitHub Actions workflows:**  
  - `ci.yml`: Main continuous integration pipeline.  
  - `changelog-on-merge.yml`: Automates changelog updates on merges, requires `GH_TOKEN`.  
  - `changelog-release.yml`: Manages changelog generation during releases.  
  - `npm-publish.yml`: Automates npm package publishing.  
  - `review-context.yml`: Provides contextual information for pull request reviews, requires `GH_TOKEN`.  
  - `wiki.yml`: Automates wiki compilation and publishing, uses `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE`.

- **Issue Templates:**  
  - `config.yml`, `epic.yml`, `task.yml`: Define structured issue templates for consistent issue reporting.

- **Pull Request Template:**  
  - `pull_request_template.md`: Standardizes pull request descriptions and acceptance criteria.

- **Agent Documentation:**  
  - `coordinator.agent.md`: Describes the coordinator agent's workflow and responsibilities.  
  - `developer.agent.md`: Defines developer agent purpose and engineering principles.  
  - `docs.agent.md`: Details documentation agent expectations and outputs.  
  - `fixer.agent.md`: Explains fixer agent's role and review workflow.  
  - `quality.agent.md`: Outlines quality agent's purpose and deliverables.  
  - `review.agent.md`: Covers review agent's scope and inputs.

- **Skills Documentation:**  
  - `keep-a-changelog/SKILL.md`: Guides changelog maintenance best practices.  
  - `repo-wiki-navigation/SKILL.md`: Provides instructions for navigating the repository wiki.

- **Copilot Review Instructions:**  
  - `copilot-review-instructions.md`: Guidance for using Copilot in pull request reviews.

## Dependencies and Imports

- The workflows depend on GitHub Actions environment variables such as `GH_TOKEN` for authentication and permissions in changelog updates and review context workflows.
- Wiki workflow depends on `LLMWIKI_COMPILER_MODE` and `LLMWIKI_PUBLISH_REMOTE` environment variables for controlling compilation and publishing behavior.
- No explicit external imports are declared in the YAML workflows or Markdown documentation.
- The module integrates tightly with GitHub's native CI/CD and issue management features.

## Related Tests

- No explicit test files or test suites are included in this module.
- Testing is implicitly handled via the CI workflows (`ci.yml`) which likely run build and test commands.
- Validation of issue templates and workflows occurs through GitHub's native validation mechanisms during issue creation and workflow execution.

## Known Gaps or Open Questions

- The agent documentation files are marked as unvalidated; their completeness and accuracy require verification.
- No direct references to automated test scripts or unit tests are present; the extent of automated testing coverage is unclear.
- The exact repository remote URL and commit SHA for this module's source are unspecified.
- The integration details of the Copilot review instructions with the automated review workflows could be further clarified.
- Environment variable usage hints at secrets management but does not specify setup instructions or security considerations.

<!-- HUMAN_NOTES_START -->
<!-- HUMAN_NOTES_END -->
