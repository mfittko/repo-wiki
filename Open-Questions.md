---
source_repo: "https://github.com/mfittko/repo-wiki"
source_commit: "469431f15e65f59ccd0967134b18601859087515"
compiled_at: "2026-12-26T02:41:43.493Z"
kind: "open_questions"
claim_status: "review-needed"
confidence: "low"
source_paths: [".github/agents/coordinator.agent.md",".github/agents/developer.agent.md",".github/agents/docs.agent.md",".github/agents/fixer.agent.md",".github/agents/quality.agent.md",".github/agents/review.agent.md",".github/copilot-review-instructions.md",".github/pull_request_template.md","docs/PLAN.md","docs/plans/agent-integration.md","docs/plans/ci-publishing.md","docs/plans/doc-validation.md","docs/plans/github-action.md","docs/plans/incremental-mode.md","docs/plans/karpathy-llm-wiki-alignment.md","docs/plans/llm-compiler.md","docs/plans/production-scanner.md","docs/plans/query-and-file-back.md","docs/plans/search-index.md","docs/plans/trust-hardening.md","docs/plans/wiki-graph.md","docs/plans/wiki-health.md","docs/WHY.md","README.md"]
page_state: "generated"
---
# Open Questions

- What pages should be human-owned versus generated?
- Which source paths should be excluded from wiki compilation?
- Which modules require deeper AST-level extraction?
- Which package manager and CI commands should be treated as canonical?
- How should large files and generated files be summarized?
- What confidence threshold should block publishing?

## Documentation review queue

Documentation cards listed below are secondary evidence and require review. Do not promote these items as authoritative wiki claims until validated against source, tests, CI, config, or generated schemas.

- `.github/agents/coordinator.agent.md` - stale (225 days old).
- `.github/agents/developer.agent.md` - stale (231 days old).
- `.github/agents/docs.agent.md` - stale (231 days old).
- `.github/agents/fixer.agent.md` - stale (229 days old).
- `.github/agents/quality.agent.md` - stale (231 days old).
- `.github/agents/review.agent.md` - stale (226 days old).
- `.github/copilot-review-instructions.md` - stale (232 days old).
- `.github/pull_request_template.md` - stale (232 days old).
- `docs/PLAN.md` - claims need validation.
- `docs/plans/agent-integration.md` - stale (232 days old).
- `docs/plans/ci-publishing.md` - claims need validation, stale (232 days old).
- `docs/plans/doc-validation.md` - stale (232 days old).
- `docs/plans/github-action.md` - claims need validation, stale (229 days old).
- `docs/plans/incremental-mode.md` - claims need validation, stale (230 days old).
- `docs/plans/karpathy-llm-wiki-alignment.md` - stale (229 days old).
- `docs/plans/llm-compiler.md` - claims need validation, stale (230 days old).
- `docs/plans/production-scanner.md` - stale (231 days old).
- `docs/plans/query-and-file-back.md` - stale (196 days old).
- `docs/plans/search-index.md` - claims need validation, stale (223 days old).
- `docs/plans/trust-hardening.md` - unvalidated status.
- `docs/plans/wiki-graph.md` - claims need validation, stale (196 days old).
- `docs/plans/wiki-health.md` - stale (229 days old).
- `docs/WHY.md` - claims need validation, stale (230 days old).
- `README.md` - claims need validation.

## Bootstrap gaps

- This first-pass compiler uses repository structure, not an LLM synthesis pass.
- Existing human wiki reconciliation is not implemented yet.
- GitHub Wiki publishing is a placeholder.
