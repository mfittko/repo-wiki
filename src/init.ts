import path from 'node:path';
import { DEFAULT_CONFIG } from './config.js';
import { promises as fs } from 'node:fs';

const DEFAULT_SCHEMA = `# LLM Wiki Schema\n\nThis file defines how this repository is compiled into GitHub Wiki pages by repo-wiki.\n\n## Source of truth\n\nThe repository at the pinned Git commit is authoritative. Generated wiki pages are derived artifacts.\n\n## Required generated pages\n\n- Home.md\n- _Sidebar.md\n- Index.md\n- Log.md\n- Agent-Context-Pack.md\n- Repository-Overview.md\n- Architecture.md\n- Build-Test-and-Run.md\n- Open-Questions.md\n- Documentation-Debt-Report.md\n\n## Source traversal\n\n- \`source.exclude\` is a path-oriented filter, not a full glob engine.\n- Exact paths and directory-style patterns such as \`tmp/**\` are supported.\n- Submodules and nested Git repository/worktree roots are suppressed by default. In a Git repository, \`source.suppress_nested_repositories=false\` includes submodules. In a folder without Git, it includes nested repositories.\n\n## Documentation ingestion\n\nMarkdown documentation is ingested as secondary evidence by default. It can reveal intent and terminology, but operational or behavioral claims should be validated against code, tests, CI, configuration, or generated schemas. Stale markdown is reported by \`repo-wiki lint-docs\`.\n\n## Rules\n\n- Prefer updating existing pages over creating new pages.\n- Preserve marked human-maintained sections.\n- Add uncertain claims to Open-Questions.md.\n- Cite source paths for material claims.\n- Do not copy secrets, tokens, private keys, or .env values.\n`;

const AGENT_POINTER = `# Repository Wiki Knowledge Base\n\nThis repository can be compiled into a GitHub Wiki knowledge base with repo-wiki.\n\nRecommended local bootstrap:\n\n\`\`\`bash\nnpx repo-wiki run --mode bootstrap --repo . --scan .llmwiki/run --plan .llmwiki/bootstrap-plan.json --wiki .llmwiki/wiki\n\`\`\`\n\nBefore non-trivial changes, read the generated wiki entry points when available:\n\n1. .llmwiki/wiki/Agent-Context-Pack.md\n2. .llmwiki/wiki/Index.md\n3. The relevant module page\n4. .llmwiki/wiki/Documentation-Debt-Report.md when docs influenced an answer\n\nSource code at the current commit is authoritative if the wiki is stale.\n`;

export async function initProject({ repoPath = '.', force = false, writeAgents = false }) {
  const absoluteRepo = path.resolve(repoPath);
  const llmwikiDir = path.join(absoluteRepo, '.llmwiki');
  const configPath = path.join(llmwikiDir, 'config.json');
  const schemaPath = path.join(llmwikiDir, 'schema.md');
  const agentsPath = path.join(absoluteRepo, 'AGENTS.repo-wiki.md');
  const written = [];
  const skipped = [];

  await fs.mkdir(llmwikiDir, { recursive: true });

  if (force || !(await fs.access(configPath).then(() => true).catch(() => false))) {
    await fs.writeFile(configPath, `${JSON.stringify(DEFAULT_CONFIG, null, 2)}\n`, 'utf8');
    written.push(path.relative(absoluteRepo, configPath));
  } else {
    skipped.push(path.relative(absoluteRepo, configPath));
  }

  if (force || !(await fs.access(schemaPath).then(() => true).catch(() => false))) {
    await fs.writeFile(schemaPath, DEFAULT_SCHEMA.endsWith('\n') ? DEFAULT_SCHEMA : `${DEFAULT_SCHEMA}\n`, 'utf8');
    written.push(path.relative(absoluteRepo, schemaPath));
  } else {
    skipped.push(path.relative(absoluteRepo, schemaPath));
  }

  if (writeAgents) {
    if (force || !(await fs.access(agentsPath).then(() => true).catch(() => false))) {
      await fs.writeFile(agentsPath, AGENT_POINTER.endsWith('\n') ? AGENT_POINTER : `${AGENT_POINTER}\n`, 'utf8');
      written.push(path.relative(absoluteRepo, agentsPath));
    } else {
      skipped.push(path.relative(absoluteRepo, agentsPath));
    }
  }

  return {
    summary: {
      repoPath: absoluteRepo,
      written,
      skipped,
      next_step: 'Run repo-wiki run --mode bootstrap --repo . --scan .llmwiki/run --plan .llmwiki/bootstrap-plan.json --wiki .llmwiki/wiki'
    }
  };
}
