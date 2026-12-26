import { promises as fs } from 'node:fs';
import type { Dirent } from 'node:fs';
import path from 'node:path';

type WalkFile = { absolute: string; relative: string };
type WalkFilesOptions = {
  /** Replace the built-in traversal excludes. */
  exclude?: string[];
  /** Append excludes to the active list (either `exclude` or the defaults). */
  additionalExclude?: string[];
  /** Skip nested Git repository/worktree roots discovered below rootDir. */
  suppressNestedRepositories?: boolean;
  /** Observe nested repository/worktree roots that were suppressed. */
  onSuppressNestedRepository?: (relativePath: string) => void;
};

export async function walkFiles(rootDir: string, options: WalkFilesOptions = {}): Promise<WalkFile[]> {
  const exclude = [...new Set([...(options.exclude || DEFAULT_WALK_EXCLUDES), ...(options.additionalExclude || [])])];
  const files: WalkFile[] = [];
  const absoluteRoot = path.resolve(rootDir);

  async function walk(current: string) {
    const entries = await fs.readdir(current, { withFileTypes: true });

    if (options.suppressNestedRepositories && path.resolve(current) !== absoluteRoot && hasGitMarker(entries)) {
      options.onSuppressNestedRepository?.(path.relative(rootDir, current).replaceAll(path.sep, '/'));
      return;
    }

    for (const entry of entries) {
      const absolute = path.join(current, entry.name);
      const relative = path.relative(rootDir, absolute).replaceAll(path.sep, '/');

      if (shouldExclude(relative, exclude)) {
        continue;
      }

      if (entry.isDirectory()) {
        await walk(absolute);
      } else if (entry.isFile()) {
        files.push({ absolute, relative });
      }
    }
  }

  await walk(rootDir);
  files.sort((a, b) => a.relative.localeCompare(b.relative));
  return files;
}

/** Keeps the paths that are regular files on disk and not excluded, once each and in the order of walkFiles. */
export async function selectFiles(rootDir: string, paths: string[], exclude: string[]): Promise<WalkFile[]> {
  const files: WalkFile[] = [];
  const folders = new Map<string, boolean>();

  // Git lists a path below a folder that is now a symbolic link. The link can point out of rootDir.
  async function isRealFolder(folder: string): Promise<boolean> {
    if (folder === '.') {
      return true;
    }
    let isReal = folders.get(folder);
    if (isReal === undefined) {
      isReal = await isRealFolder(path.posix.dirname(folder)) && (await fs.lstat(path.join(rootDir, folder))).isDirectory();
      folders.set(folder, isReal);
    }
    return isReal;
  }

  for (const relative of new Set(paths)) {
    if (shouldExclude(relative, exclude)) {
      continue;
    }
    const absolute = path.join(rootDir, relative);
    try {
      // The folder check comes first, because lstat follows links in the parent folders.
      if (await isRealFolder(path.posix.dirname(relative)) && (await fs.lstat(absolute)).isFile()) {
        files.push({ absolute, relative });
      }
    } catch (error: any) {
      if (error?.code !== 'ENOENT' && error?.code !== 'ENOTDIR') {
        throw error;
      }
    }
  }

  files.sort((a, b) => a.relative.localeCompare(b.relative));
  return files;
}

function hasGitMarker(entries: Dirent[]): boolean {
  return entries.some((entry) => entry.name === '.git' && (entry.isDirectory() || entry.isFile() || entry.isSymbolicLink()));
}

export const DEFAULT_WALK_EXCLUDES = [
  '.git',
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.next',
  '.turbo',
  '.cache',
  '.llmwiki/run',
  '.llmwiki/wiki',
  '.llmwiki/graph.json',
  '.llmwiki/search',
  '.llmwiki/bootstrap-plan.json',
  '.llmwiki/incremental-plan.json',
  'tmp/**'
];

export function shouldExclude(relative: string, exclude: string[]) {
  if (relative.split('/').some((name) => exclude.includes(name))) {
    return true;
  }

  return exclude.some((pattern) => {
    if (pattern.endsWith('/**')) {
      const base = pattern.slice(0, -3).replace(/\/+$/, '');
      return relative === base || relative.startsWith(`${base}/`);
    }
    return relative === pattern || relative.startsWith(`${pattern}/`);
  });
}
