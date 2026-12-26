import path from 'node:path';
import { promises as fs } from 'node:fs';
import { extractFrontmatterBlock, parseSimpleYamlObject } from './frontmatter.js';

export const SEARCH_INDEX_VERSION = 1;
const DEFAULT_LIMIT = 10;
const MIN_MATCHED_WEIGHT = 0.3;
// The last two lines hold the parts of short forms such as "doesn't". `d` and `re` stay words, because they are also names.
const STOP_WORDS = new Set(('a an and are as at be by can do does for from how i in is it of on or that the this '
  + 'to what when where which who why with '
  + 'aren couldn didn doesn don hadn hasn haven isn ll m mustn s shouldn t ve wasn weren '
  + 'won wouldn').split(' '));
// The alternatives in each group start with different characters, so backtracking stays bounded.
const LINK_TEXT_CHAR = String.raw`[^\[\]\\]|\\[\s\S]`;
// shortcut: link text holds one level of brackets, use a parser when a wiki page needs more.
const LINK_TEXT_PART = String.raw`(?:${LINK_TEXT_CHAR}|\[(?:${LINK_TEXT_CHAR})*\])`;
// shortcut: a target is on one line with one level of parentheses, use a parser when a wiki page needs more.
const LINK_TARGET = String.raw`\((?:[^()\n]|\([^()\n]*\))+\)`;
// A code span ends at a backtick run of the same length as its first run, in the same paragraph.
const CODE_SPAN = '(`+)(?!`)' + String.raw`((?:[^\n]|\n(?![ \t\r]*\n))*?` + '[^`])\\2(?!`)';
// The first group matches text that starts no tag or link: an escaped character, a code span such as `a[b](c)`,
// or a backtick run that opens no code span. The second and third groups are the first run and the code.
// Without the escaped character, each escaped bracket starts a scan of the remaining page.
const LITERAL = String.raw`(\\[\s\S]|${CODE_SPAN}|` + '`+)';
const HTML_TAG = new RegExp(`${LITERAL}|<[^>]+>`, 'g');
const CODE_SPANS = new RegExp(LITERAL, 'g');
const MARKDOWN_IMAGE = new RegExp(`${LITERAL}|!\\[(${LINK_TEXT_PART}*)\\]${LINK_TARGET}`, 'g');
const MARKDOWN_LINK = new RegExp(`${LITERAL}|\\[(${LINK_TEXT_PART}+)\\]${LINK_TARGET}`, 'g');

type ParsedFrontmatter = {
  kind: string | null;
  pageState: string | null;
  sourceCommit: string | null;
  sourcePaths: string[];
};

export type SearchIndexEntry = {
  pagePath: string;
  title: string;
  kind: string | null;
  pageState: string | null;
  summary: string | null;
  snippet: string;
  sourceCommit: string | null;
  sourcePaths: string[];
  headings: string[];
  outboundLinks: string[];
  inboundLinks: string[];
  searchText: string;
};

export type SearchIndex = {
  version: number;
  wikiDir: string;
  sourceCommits: string[];
  entries: SearchIndexEntry[];
};

export type SearchResult = {
  rank: number;
  score: number;
  pagePath: string;
  title: string;
  kind: string | null;
  pageState: string | null;
  summary: string | null;
  snippet: string;
  sourcePaths: string[];
  graph: {
    outboundLinks: string[];
    inboundLinks: string[];
  };
};

export function defaultSearchDirForWiki(wikiDir: string) {
  return path.join(path.dirname(path.resolve(wikiDir)), 'search');
}

export async function buildSearchIndex({
  wikiDir,
  outDir = defaultSearchDirForWiki(wikiDir)
}: {
  wikiDir: string;
  outDir?: string;
}) {
  const resolvedWikiDir = path.resolve(wikiDir);
  const resolvedOutDir = path.resolve(outDir);
  const pageFiles = (await fs.readdir(resolvedWikiDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const drafts = [] as Array<{
    pagePath: string;
    title: string;
    kind: string | null;
    pageState: string | null;
    summary: string | null;
    snippet: string;
    sourceCommit: string | null;
    sourcePaths: string[];
    headings: string[];
    outboundRefs: string[];
    searchText: string;
  }>;

  for (const pagePath of pageFiles) {
    const filePath = path.join(resolvedWikiDir, pagePath);
    const content = await fs.readFile(filePath, 'utf8');
    drafts.push(parseSearchEntry(pagePath, content));
  }

  const pageRefIndex = new Map<string, string>();
  for (const entry of drafts) {
    pageRefIndex.set(normalizePageReference(entry.pagePath), entry.pagePath);
    pageRefIndex.set(normalizePageReference(entry.title), entry.pagePath);
  }

  const inboundMap = new Map<string, Set<string>>();
  const entries: SearchIndexEntry[] = drafts.map((entry) => {
    const outboundLinks = uniqueSorted(entry.outboundRefs
      .map((ref) => resolvePageReference(ref, pageRefIndex))
      .filter((ref): ref is string => Boolean(ref) && ref !== entry.pagePath));

    for (const target of outboundLinks) {
      if (!inboundMap.has(target)) {
        inboundMap.set(target, new Set());
      }
      inboundMap.get(target)!.add(entry.pagePath);
    }

    return {
      pagePath: entry.pagePath,
      title: entry.title,
      kind: entry.kind,
      pageState: entry.pageState,
      summary: entry.summary,
      snippet: entry.snippet,
      sourceCommit: entry.sourceCommit,
      sourcePaths: entry.sourcePaths,
      headings: entry.headings,
      outboundLinks,
      inboundLinks: [],
      searchText: entry.searchText
    };
  }).sort((a, b) => a.pagePath.localeCompare(b.pagePath));

  for (const entry of entries) {
    entry.inboundLinks = uniqueSorted([...(inboundMap.get(entry.pagePath) || new Set<string>())]);
  }

  const sourceCommits = uniqueSorted(entries
    .map((entry) => entry.sourceCommit)
    .filter((value): value is string => Boolean(value)));

  const index: SearchIndex = {
    version: SEARCH_INDEX_VERSION,
    wikiDir: normalizeStoredPath(path.relative(resolvedOutDir, resolvedWikiDir) || '.'),
    sourceCommits,
    entries
  };

  await fs.mkdir(resolvedOutDir, { recursive: true });
  const outFile = path.join(resolvedOutDir, 'index.json');
  await fs.writeFile(outFile, `${JSON.stringify(index, null, 2)}\n`, 'utf8');

  return {
    index,
    summary: {
      outDir: normalizeSummaryPath(path.relative(process.cwd(), resolvedOutDir) || '.'),
      outFile: normalizeSummaryPath(path.relative(process.cwd(), outFile) || path.basename(outFile)),
      pages: entries.length,
      sourceCommits
    }
  };
}

export async function searchWiki({
  query,
  wikiDir,
  outDir = defaultSearchDirForWiki(wikiDir),
  limit = DEFAULT_LIMIT
}: {
  query: string;
  wikiDir: string;
  outDir?: string;
  limit?: number;
}) {
  const normalizedLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : DEFAULT_LIMIT;
  const { index, summary: indexSummary } = await buildSearchIndex({ wikiDir, outDir });
  const results = searchIndex(index, query, normalizedLimit);

  return {
    index,
    results,
    summary: {
      query,
      limit: normalizedLimit,
      totalResults: results.length,
      index: indexSummary
    }
  };
}

export function searchIndex(index: SearchIndex, query: string, limit = DEFAULT_LIMIT): SearchResult[] {
  if (!Number.isFinite(limit) || limit <= 0) {
    return [];
  }

  const tokens = uniqueSorted(splitWords(query).filter((word) => !STOP_WORDS.has(word)));
  if (tokens.length === 0) {
    return [];
  }

  const scored = scoreEntries(index.entries, tokens)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      const titleCompare = left.entry.title.localeCompare(right.entry.title);
      if (titleCompare !== 0) {
        return titleCompare;
      }
      return left.entry.pagePath.localeCompare(right.entry.pagePath);
    })
    .slice(0, Math.max(1, Math.floor(limit)));

  return scored.map(({ entry, score }, indexPosition) => ({
    rank: indexPosition + 1,
    score,
    pagePath: entry.pagePath,
    title: entry.title,
    kind: entry.kind,
    pageState: entry.pageState,
    summary: entry.summary,
    snippet: buildResultSnippet(entry, tokens),
    sourcePaths: entry.sourcePaths,
    graph: {
      outboundLinks: entry.outboundLinks,
      inboundLinks: entry.inboundLinks
    }
  }));
}

export function formatSearchResults(query: string, results: SearchResult[]) {
  if (results.length === 0) {
    return `No results for: ${query}`;
  }

  const lines = [`Search results for: ${query}`, ''];
  for (const result of results) {
    lines.push(`${result.rank}. ${result.title} (${result.kind || 'page'})`);
    lines.push(`   page: ${result.pagePath}`);
    lines.push(`   score: ${result.score.toFixed(2)}`);
    lines.push(`   ${result.summary || result.snippet}`);
    if (result.sourcePaths.length > 0) {
      lines.push(`   source_paths: ${formatSourcePaths(result.sourcePaths)}`);
    }
    const graphBits = [] as string[];
    if (result.graph.inboundLinks.length > 0) {
      graphBits.push(`inbound ${result.graph.inboundLinks.length}`);
    }
    if (result.graph.outboundLinks.length > 0) {
      graphBits.push(`outbound ${result.graph.outboundLinks.length}`);
    }
    if (graphBits.length > 0) {
      lines.push(`   graph: ${graphBits.join(', ')}`);
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd();
}

function parseSearchEntry(pagePath: string, content: string) {
  const block = extractFrontmatterBlock(content);
  const frontmatter = parseFrontmatter(block?.yaml || '');
  const body = (block?.body || content).trim();
  const title = extractTitle(pagePath, body);
  const headings = extractHeadings(body);
  const cleanBody = normalizeWhitespace(markdownToText(body));
  const summary = extractSummary(body, cleanBody);
  const snippet = buildBaseSnippet(summary, cleanBody);
  const outboundRefs = extractWikiLinkReferences(body);
  const searchText = splitWords([cleanBody, ...frontmatter.sourcePaths].join(' ')).join(' ');

  return {
    pagePath,
    title,
    kind: frontmatter.kind,
    pageState: frontmatter.pageState,
    summary,
    snippet,
    sourceCommit: frontmatter.sourceCommit,
    sourcePaths: frontmatter.sourcePaths,
    headings,
    outboundRefs,
    searchText
  };
}

function parseFrontmatter(rawYaml: string): ParsedFrontmatter {
  const parsed = parseSimpleYamlObject(rawYaml) || {};
  return {
    kind: readOptionalFrontmatterString(parsed.kind),
    pageState: readOptionalFrontmatterString(parsed.page_state),
    sourceCommit: readOptionalFrontmatterString(parsed.source_commit),
    sourcePaths: uniqueSorted(readFrontmatterStringArray(parsed.source_paths))
  };
}

function readOptionalFrontmatterString(value: unknown) {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return null;
}

function readFrontmatterStringArray(value: unknown) {
  if (value === undefined || value === null) {
    return [];
  }
  if (!Array.isArray(value)) {
    return [];
  }
  const entries: string[] = [];
  for (const entry of value) {
    const normalized = readOptionalFrontmatterString(entry);
    if (normalized !== null) {
      entries.push(normalized);
    }
  }
  return entries;
}

function extractTitle(pagePath: string, body: string) {
  const headingMatch = /^#\s+(.+)$/m.exec(body);
  if (headingMatch) {
    return normalizeWhitespace(markdownToText(headingMatch[1]));
  }

  return pagePath
    .replace(/\.md$/i, '')
    .replace(/-/g, ' ')
    .trim();
}

function extractHeadings(body: string) {
  const headings = body
    .split('\n')
    .map((line) => /^#{2,6}\s+(.+)$/.exec(line.trim()))
    .filter((match): match is RegExpExecArray => Boolean(match))
    .map((match) => normalizeWhitespace(markdownToText(match[1])))
    .filter(Boolean);

  return uniqueSorted(headings);
}

function extractSummary(body: string, cleanBody: string) {
  const paragraphs = body
    .replace(/^#\s+.*$/m, '')
    .split(/\n\s*\n/)
    .map((part) => normalizeWhitespace(markdownToText(part)))
    .filter((part) => part && !part.startsWith('```'));

  const summary = paragraphs.find((paragraph) => paragraph.length > 0) || cleanBody;
  if (!summary) {
    return null;
  }

  return truncate(summary, 220);
}

function buildBaseSnippet(summary: string | null, cleanBody: string) {
  return truncate(summary || cleanBody, 220) || '';
}

function extractWikiLinkReferences(body: string) {
  const refs = new Set<string>();
  const markdownLink = /\[[^\]]+\]\(([^)]+)\)/g;
  for (const match of body.matchAll(markdownLink)) {
    const target = match[1]?.trim();
    if (!target || isExternalReference(target)) {
      continue;
    }
    refs.add(target);
  }

  const wikilink = /\[\[([^\]]+)\]\]/g;
  for (const match of body.matchAll(wikilink)) {
    const target = match[1]?.trim();
    if (target) {
      refs.add(target);
    }
  }

  return uniqueSorted([...refs]);
}

function isExternalReference(target: string) {
  return target.startsWith('http://') || target.startsWith('https://') || target.startsWith('#') || target.startsWith('mailto:');
}

function resolvePageReference(target: string, pageRefIndex: Map<string, string>) {
  const cleaned = target.split('#')[0].split('?')[0].trim();
  if (!cleaned) {
    return null;
  }

  const normalized = normalizePageReference(path.basename(cleaned));
  return pageRefIndex.get(normalized) || null;
}

function normalizePageReference(value: string) {
  return value
    .replace(/^\.\//, '')
    .replace(/\.md$/i, '')
    .replace(/\s+/g, '-')
    .toLowerCase();
}

// BM25 with k1 = 1.2 and b = 0.75, without the constant factor k1 + 1.
function scoreEntries(entries: SearchIndexEntry[], tokens: string[]) {
  const pages = entries.map((entry) => {
    const words = splitWords(entry.searchText);
    return { entry, length: words.length, counts: tokens.map((token) => countWord(words, token)) };
  });
  const averageLength = sum(pages.map((page) => page.length)) / pages.length;
  const weights = tokens.map((_token, position) => {
    const pagesWithWord = pages.filter((page) => page.counts[position] > 0).length;
    return Math.log(1 + pages.length / (pagesWithWord || 0.5));
  });
  const minimumWeight = MIN_MATCHED_WEIGHT * sum(weights);

  return pages
    .filter(({ counts }) => sum(weights.filter((_weight, position) => counts[position] > 0)) >= minimumWeight)
    .map(({ entry, length, counts }) => ({
      entry,
      score: sum(weights.map((weight, position) =>
        weight * counts[position] / (counts[position] + 0.3 + 0.9 * length / averageLength)))
    }));
}

// Counts each place where one word, or neighbouring words together, give the token: `type script` gives `typescript`.
function countWord(words: string[], token: string) {
  return words.filter((_word, start) => {
    let length = 0;
    for (let next = start; length < token.length && next < words.length && token.startsWith(words[next], length); next += 1) {
      length += words[next].length;
    }
    return length === token.length;
  }).length;
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function buildResultSnippet(entry: SearchIndexEntry, tokens: string[]) {
  const body = normalizeWhitespace(entry.summary || entry.snippet || entry.searchText);
  const lower = body.toLowerCase();

  for (const token of tokens) {
    const index = lower.indexOf(token);
    if (index >= 0) {
      const start = Math.max(0, index - 55);
      const end = Math.min(body.length, index + token.length + 85);
      const snippet = body.slice(start, end).trim();
      return `${start > 0 ? '…' : ''}${snippet}${end < body.length ? '…' : ''}`;
    }
  }

  return entry.snippet;
}

function markdownToText(body: string) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    // Remove tags and link targets before code spans are unwrapped: a code span is literal text.
    .replace(HTML_TAG, (_match, literal?: string) => literal ?? ' ')
    .replace(MARKDOWN_IMAGE, (_match, literal?: string, _run?: string, _code?: string, alt?: string) => literal ?? ` ${alt} `)
    .replace(MARKDOWN_LINK, (_match, literal?: string, _run?: string, _code?: string, text?: string) => literal ?? `${text}`)
    .replace(CODE_SPANS, (match, _literal: string, _run?: string, code?: string) => code ?? match)
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[|*_~]/g, ' ');
}

function splitWords(value: string) {
  return value
    .replace(/([\p{Ll}\p{N}])(?=\p{Lu})/gu, '$1 ')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function normalizeWhitespace(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function truncate(value: string, maxLength: number) {
  const normalized = normalizeWhitespace(value);
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

function normalizeStoredPath(value: string) {
  return value.replaceAll(path.sep, '/');
}

function normalizeSummaryPath(value: string) {
  return normalizeStoredPath(value);
}

function formatSourcePaths(sourcePaths: string[]) {
  const visible = sourcePaths.slice(0, 5);
  const hiddenCount = sourcePaths.length - visible.length;
  return hiddenCount > 0
    ? `${visible.join(', ')} (+${hiddenCount} more)`
    : visible.join(', ');
}

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}
