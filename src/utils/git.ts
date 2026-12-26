import { execFile } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

type RunGitOptions = { cwd?: string; env?: NodeJS.ProcessEnv; maxBuffer?: number };

export async function runGit(args: string[], options: RunGitOptions = {}) {
  const { stdout, stderr } = await execFileAsync('git', args, {
    cwd: options.cwd,
    env: options.env || process.env,
    maxBuffer: options.maxBuffer || 20 * 1024 * 1024
  });
  return { stdout: stdout.trim(), stderr: stderr.trim() };
}

/** These variables take precedence over the working directory and can name files of another repository. Git exports some of them to hooks. */
export function isolatedGitEnv(): NodeJS.ProcessEnv {
  const { GIT_DIR, GIT_INDEX_FILE, GIT_WORK_TREE, GIT_COMMON_DIR, GIT_OBJECT_DIRECTORY, GIT_CONFIG, ...env } = process.env;
  return env;
}

export async function getGitCommit(repoPath: string, fallback = 'unknown', ref = 'HEAD') {
  try {
    const { stdout } = await runGit(['rev-parse', '--verify', `${ref}^{commit}`], { cwd: repoPath, env: isolatedGitEnv() });
    return stdout || fallback;
  } catch {
    return fallback;
  }
}

/** Returns false if Git cannot read the branch, for example in a damaged repository. */
export async function isRepositoryWithoutCommit(repoPath: string): Promise<boolean> {
  try {
    const { stdout } = await runGit(['status', '--porcelain=v2', '--branch', '--untracked-files=no'], { cwd: repoPath, env: isolatedGitEnv() });
    return /^# branch\.oid \(initial\)\n# branch\.head (?!\(unknown\))/.test(stdout);
  } catch {
    return false;
  }
}

/** Lists the tracked paths below repoPath. The list is empty in a folder without Git. */
export async function listTrackedPaths(repoPath: string, includeSubmodules: boolean): Promise<string[]> {
  try {
    return await listGitPaths(repoPath, ['ls-files', '-z', ...(includeSubmodules ? ['--recurse-submodules'] : [])]);
  } catch (error: any) {
    const gitIsMissing = error?.code === 'ENOENT';
    // Git also reports "not a git repository" for a damaged .git folder.
    if ((gitIsMissing || /not a git repository \(or any/.test(error?.stderr)) && !(await hasGitEntry(repoPath))) {
      return [];
    }
    // A repository that Git cannot read must not fall back to a folder walk, which also finds ignored files.
    throw gitIsMissing
      ? new Error(`Cannot list the tracked files of ${repoPath}: the git program is missing. Install Git and scan again.`, { cause: error })
      : error;
  }
}

/** Returns true if repoPath or one of its parent folders has a .git entry. */
async function hasGitEntry(repoPath: string): Promise<boolean> {
  // Git searches the parents of the real folder, also when repoPath is a symbolic link.
  let folder = await fs.realpath(repoPath);
  while (true) {
    try {
      await fs.lstat(path.join(folder, '.git'));
      return true;
    } catch (error: any) {
      if (error?.code !== 'ENOENT') {
        throw error;
      }
    }
    const parent = path.dirname(folder);
    if (parent === folder) {
      return false;
    }
    folder = parent;
  }
}

/** Lists the tracked paths below repoPath that differ from the commit. */
export async function listChangedPaths(repoPath: string, includeSubmodules: boolean, commit: string): Promise<string[]> {
  // Untracked files in a submodule are not scanned. Without --no-renames, a move lists only the new path.
  const ignoredSubmoduleChanges = includeSubmodules ? 'untracked' : 'all';
  return listGitPaths(repoPath, ['diff', '--name-only', '--no-renames', '--relative', '-z', `--ignore-submodules=${ignoredSubmoduleChanges}`, commit, '--']);
}

async function listGitPaths(repoPath: string, args: string[]): Promise<string[]> {
  // runGit removes white space at the start of the output, which can be a part of the first path.
  const { stdout } = await execFileAsync('git', args, { cwd: repoPath, env: { ...isolatedGitEnv(), LC_ALL: 'C' }, maxBuffer: Infinity });
  return stdout.split('\0').filter(Boolean);
}

export async function getGitRemote(repoPath: string, fallback = 'unknown') {
  try {
    const { stdout } = await runGit(['config', '--get', 'remote.origin.url'], { cwd: repoPath, env: isolatedGitEnv() });
    return stdout || fallback;
  } catch {
    return fallback;
  }
}

export async function getGitStatus(repoPath: string, env?: NodeJS.ProcessEnv) {
  try {
    const { stdout } = await runGit(['status', '--porcelain'], { cwd: repoPath, env });
    return stdout;
  } catch {
    return '';
  }
}
