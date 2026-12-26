import { execFile } from 'node:child_process';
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

export async function getGitCommit(repoPath: string, fallback = 'unknown', ref = 'HEAD') {
  try {
    const { stdout } = await runGit(['rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`], { cwd: repoPath });
    return stdout || fallback;
  } catch {
    return fallback;
  }
}

/** Lists the tracked paths below repoPath. The list is empty in a folder without Git. */
export async function listTrackedPaths(repoPath: string, includeSubmodules: boolean): Promise<string[]> {
  try {
    return await listGitPaths(repoPath, ['ls-files', '-z', ...(includeSubmodules ? ['--recurse-submodules'] : [])]);
  } catch (error: any) {
    if (error?.code === 'ENOENT' || /not a git repository/.test(error?.stderr)) {
      return [];
    }
    // A repository that Git cannot read must not fall back to a folder walk, which also finds ignored files.
    throw error;
  }
}

/** Lists the tracked paths below repoPath that differ from the checked-out commit. */
export async function listChangedPaths(repoPath: string, includeSubmodules: boolean): Promise<string[]> {
  // Untracked files in a submodule are not scanned. Without --no-renames, a move lists only the new path.
  const ignoredSubmoduleChanges = includeSubmodules ? 'untracked' : 'all';
  return listGitPaths(repoPath, ['diff', '--name-only', '--no-renames', '--relative', '-z', `--ignore-submodules=${ignoredSubmoduleChanges}`, 'HEAD']);
}

async function listGitPaths(repoPath: string, args: string[]): Promise<string[]> {
  // runGit removes white space at the start of the output, which can be a part of the first path.
  const { stdout } = await execFileAsync('git', args, { cwd: repoPath, env: { ...process.env, LC_ALL: 'C' }, maxBuffer: Infinity });
  return stdout.split('\0').filter(Boolean);
}

export async function getGitRemote(repoPath: string, fallback = 'unknown') {
  try {
    const { stdout } = await runGit(['config', '--get', 'remote.origin.url'], { cwd: repoPath });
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
