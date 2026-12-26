# Epic: Search Index

## Summary

Ship the first built-in local search path over compiled wiki pages so that `repo-wiki search` works fully offline today. Preserve enough metadata for later query/runtime routing, but defer external adapters until after the built-in page-first contract is stable.

## Shipped built-in slice

The shipped slice is intentionally bounded:

- deterministic index artifact: `.llmwiki/search/index.json`
- inputs: compiled wiki pages plus local metadata already present in page frontmatter and internal wiki links
- ranking: deterministic page-first lexical scoring with evidence-oriented results
- CLI: `repo-wiki search <query>` with text output for humans and `--json` for tools/agents
- rebuild path: compile refreshes the search artifact, and `search` can rebuild it on demand from local wiki pages

### Word rule and ranking

The index and the question use the same word rule:

- Split a name between a lower-case letter or a digit and a following capital letter. `scanRepository` gives `scan` and `repository`.
- Use lower case.
- Split at each character that is not a letter or a digit.

A word of the question matches the same whole word on a page. It also matches neighbouring words on the page that give exactly this word together. `typescript` finds `TypeScript`, which the index holds as `type script`, and `reviewcontext` finds `review-context`. Part of a word does not match: `port` does not find `import`, and `published` does not find `publish`. The rule applies in one direction: `TypeScript` in a question becomes `type` and `script`, and does not find a page that holds only `typescript`.

`searchText` holds the page body once and the source paths once, as words. Repeated words stay, because the score counts them. It leaves out the targets of markdown links, because they repeat the repository name and the commit on every line.

The search drops common English stop words from the question. The stop words include the parts of short forms with a straight or a curly apostrophe, such as `doesn` and `t` from "doesn't", `s` from "what's" and `ve` from "I've". The parts `d` and `re` stay words, because they are also names, for example in `extension.d.ts` and in the Python module `re`. Short forms such as "you're" therefore still add a word to the question.

For each remaining word:

- The weight is `ln(1 + pages / pages with the word)`. A word that no page holds counts as half a page.
- The page gets `weight * count / (count + 0.3 + 0.9 * page length / average length)`. `count` is the number of places on the page that match the word.

The score of a page is the sum over all words.

### Empty result

A page is a result only when it holds words with at least 30 percent of the total weight of the question. The result is empty when no page reaches this limit, or when the question holds only stop words.

[`test/search-questions.test.ts`](../../test/search-questions.test.ts) checks the ranking and the empty result with stored questions about the wiki of this repository.

### Result contract

Each result includes:

- page title and page path
- page `kind` / `page_state` when available
- summary/snippet for quick routing
- `source_paths` when available
- lightweight graph context from inbound/outbound internal wiki links

## Deferred after the shipped slice

These remain explicitly deferred:

- source-card/documentation-card indexing beyond what is already promoted into compiled wiki pages
- section-level ranking as a primary retrieval contract
- qmd, MCP, embedding, or hosted adapters
- answer synthesis / `query` / file-back workflows

## Architecture

```mermaid
flowchart TD
  Wiki["Wiki pages (.llmwiki/wiki)"] --> Indexer["Index builder"]
  Cards["Source + doc cards (.llmwiki/run)"] --> Indexer
  Indexer --> Index["Local search index (.llmwiki/search/)"]
  Index --> Simple["Built-in ranked text search"]
  Index --> Adapter["Optional adapter layer"]
  Adapter --> qmd["qmd backend (optional)"]
  Adapter --> MCP["MCP endpoint (optional)"]
  Simple --> Results["Ranked results<br/>(page, section, source paths)"]
  qmd --> Results
  MCP --> Results
```

```mermaid
flowchart LR
  subgraph Index entry
    Title["page title"]
    Category["page category"]
    Summary["one-line summary"]
    Body["searchable body text"]
    Sources["source paths"]
    Commit["source_commit"]
  end
```

## Key Deliverables

- Local index builder that runs after `compile` and indexes compiled wiki pages.
- Built-in ranked text search with no external dependencies.
- Index stored under `.llmwiki/search/` alongside run artifacts.
- `repo-wiki search <query>` CLI command that returns ranked results with page title, category/kind, snippet, graph context, and source paths.
- Deterministic full rebuilds that are compatible with later incremental indexing.
- Index entries include page metadata: `kind`, `source_commit`, `source_paths`, `page_state`, and internal-link adjacency.

## Success Criteria

- `repo-wiki search "query"` returns ranked results without network access.
- Search results include source paths so callers can drill into evidence.
- The built-in shipped contract is stable enough for later query/runtime work to consume directly.
- Index rebuild is fast enough to run after every compile in a typical repository.

## Acceptance Criteria (from PLAN.md)

- `repo-wiki search "query"` returns ranked wiki pages and evidence paths.
- Search can run without external services.
- Optional provider integrations do not change core scan/compile behavior.

## Index Format

```json
{
  "version": 1,
  "wikiDir": "/repo/.llmwiki/wiki",
  "sourceCommits": ["abc1234"],
  "entries": [
    {
      "pagePath": "Architecture.md",
      "title": "Architecture",
      "kind": "foundation",
      "pageState": "generated",
      "summary": "High-level system design and data flow.",
      "sourcePaths": ["src/compiler.ts", "src/scanner.ts"],
      "outboundLinks": ["Module-scanner-ts.md"],
      "inboundLinks": [],
      "searchText": "architecture high level system design and data flow src compiler ts src scanner ts"
    }
  ]
}
```

## Dependencies

- Upstream: wiki compiler (produces pages to index), scanner (provides source card metadata).
- Downstream: query and file-back (uses search index for candidate routing).

## Open Questions

- When incremental mode becomes diff-minimal, what is the narrowest safe page-level reindex contract?
- Should section-level ranking be added on top of the page-first contract, or remain a downstream concern for `query`?
- If optional adapters arrive later, should qmd or MCP be the first external backend to implement?
