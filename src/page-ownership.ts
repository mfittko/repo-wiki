/**
 * Page ownership detection and human-notes preservation for wiki pages.
 *
 * Four page states:
 *  - generated    : produced by the compiler, no human annotations yet.
 *  - mixed        : compiler-generated page that also contains non-empty HUMAN_NOTES.
 *  - human-owned  : page explicitly marked as human-owned (page_state: "human-owned" in
 *                   frontmatter), or carries owned_by: "human".  The compiler skips it.
 *  - unmanaged    : page that exists on disk but was not produced by repo-wiki
 *                   (no source_commit frontmatter field).
 */

import { createHash } from 'node:crypto';

export type PageState = 'generated' | 'mixed' | 'human-owned' | 'unmanaged';

const HUMAN_NOTES_START = '<!-- HUMAN_NOTES_START -->';
const HUMAN_NOTES_END = '<!-- HUMAN_NOTES_END -->';

/**
 * Inspect a wiki page's content and return its ownership state.
 *
 * Decision order:
 * 1. Explicit `page_state: "human-owned"` or `owned_by: "human"` in frontmatter → human-owned.
 * 2. No `source_commit:` field in frontmatter → unmanaged.
 * 3. Non-empty content between HUMAN_NOTES markers → mixed.
 * 4. Otherwise → generated.
 */
export function detectPageState(content: string): PageState {
  const frontmatter = extractFrontmatter(content);

  // Explicit human-ownership declarations take the highest priority.
  if (/^page_state:\s*['"]?human-owned['"]?\s*$/m.test(frontmatter) || /^owned_by:\s*['"]?human['"]?\s*$/m.test(frontmatter)) {
    return 'human-owned';
  }

  // Must have a source_commit field in frontmatter to be considered a repo-wiki page.
  if (!/^source_commit:/m.test(frontmatter)) {
    return 'unmanaged';
  }

  // Has source_commit – was produced by the compiler.  Check for human notes.
  if (extractHumanNotes(content).trim().length > 0) {
    return 'mixed';
  }

  return 'generated';
}

/**
 * Return the raw text between HUMAN_NOTES_START and HUMAN_NOTES_END markers.
 * Returns an empty string when neither or only one marker is present.
 */
export function extractHumanNotes(content: string): string {
  const block = findNotesBlock(content);
  return block ? content.slice(block.notesStart, block.notesEnd) : '';
}

/** Locate the text of the first complete HUMAN_NOTES block. */
function findNotesBlock(content: string): { notesStart: number; notesEnd: number } | null {
  const start = content.indexOf(HUMAN_NOTES_START);
  if (start === -1) {
    return null;
  }

  const notesStart = start + HUMAN_NOTES_START.length;
  const notesEnd = content.indexOf(HUMAN_NOTES_END, notesStart);
  return notesEnd === -1 ? null : { notesStart, notesEnd };
}

/**
 * Replace the empty slot between HUMAN_NOTES markers in `content` with `notes`.
 * If `content` does not contain both markers in the correct order the original
 * content is returned unchanged.
 */
export function injectHumanNotes(content: string, notes: string): string {
  const block = findNotesBlock(content);
  return block ? content.slice(0, block.notesStart) + notes + content.slice(block.notesEnd) : content;
}

/**
 * Preserve notes in generated content. If the renderer did not include a human
 * notes block, append one so non-module pages can still retain human content.
 */
export function preserveHumanNotes(content: string, notes: string): string {
  if (content.includes(HUMAN_NOTES_START) && content.includes(HUMAN_NOTES_END)) {
    return injectHumanNotes(content, notes);
  }

  const suffix = content.endsWith('\n') ? '' : '\n';
  return `${content}${suffix}\n${HUMAN_NOTES_START}${notes}${HUMAN_NOTES_END}\n`;
}

/**
 * Hash the text of a published page. The first notes block with its markers, the
 * line-ending style and white space at the end of the file do not change the hash.
 */
export function hashPageText(content: string): string {
  return createHash('sha256').update(removeNotesBlock(content).replace(/\r\n?/g, '\n').trimEnd()).digest('hex');
}

/** Return true when a notes marker is outside the first complete notes block. Such a page can hold notes that `extractHumanNotes` does not return. */
export function hasStrayNotesMarker(content: string): boolean {
  const text = removeNotesBlock(content);
  return text.includes(HUMAN_NOTES_START) || text.includes(HUMAN_NOTES_END);
}

/** Remove the first complete HUMAN_NOTES block with its markers. */
function removeNotesBlock(content: string): string {
  const block = findNotesBlock(content);
  return block
    ? content.slice(0, block.notesStart - HUMAN_NOTES_START.length) + content.slice(block.notesEnd + HUMAN_NOTES_END.length)
    : content;
}

/** Return true for a compiler page, also after publish replaced its frontmatter with a provenance block. */
export function isGeneratedPage(content: string): boolean {
  const state = detectPageState(content);
  return state === 'generated' || state === 'mixed'
    || /^\uFEFF?(?:> .*\r?\n)*> \*\*Page state:\*\* `(?:generated|mixed)`/.test(content);
}

function extractFrontmatter(content: string): string {
  const normalized = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return '';
  }
  const end = normalized.indexOf('\n---', 4);
  if (end === -1) {
    return '';
  }
  return normalized.slice(4, end);
}
