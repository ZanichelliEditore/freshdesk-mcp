// The refusals of `make mcpb-internal` (RFC 2026-11-27-mcpb-bundle decisions
// 6 to 8, T-095), checked before any bundle is touched. `checkTeamConfig`
// throws a RefusalError on the first refusal and returns the validated
// config otherwise:
//   1. GIT_DIR or GIT_WORK_TREE set in the caller's env: refused.
//   2. TEAM_CONFIG's real path (symlinks followed) inside a git working tree:
//      refused. Only git's answer for a search that reached the root with
//      nothing found (exit 128, exactly ROOT_REACHED) counts as outside; any
//      other answer refuses: exit 0 (a work tree, a .git directory, a bare
//      repository), another "not a git repository" form (a broken gitfile,
//      which older git reports as "not a git repository: <gitdir>"; a mount
//      point), and any error (git missing, dubious ownership).
//   3. A file with more than one hard link: refused, since another name of
//      it may sit inside a working tree.
//   4. The file the server's own schema (src/config.ts) rejects: refused.
//   5. A `toolsets` entry outside the tracked list (./toolsets.ts, OD-40):
//      refused. Changing that list is a reviewed commit, not a build option.
// Git is started by the injected `git` (./git.ts in the real run), so this
// module starts no process. Not seen, by design of a search from the file's
// directory: a work tree whose repository lives elsewhere and that holds no
// .git (`git --git-dir=~/.cfg --work-tree=~`, `core.worktree`); a .git
// directory git does not accept (no HEAD: git skips it and answers
// root-reached); a Linux bind mount of part of a work tree. Git is the first
// `git` on the caller's PATH.

import { lstatSync, realpathSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { ConfigError, loadTeamConfig, type TeamConfig } from "../../src/config.js";

export class RefusalError extends Error {
  override name = "RefusalError";
}

/** What one `git rev-parse --git-dir` gave: its exit status and stderr, or a spawn error code. */
export interface GitRun {
  status: number | null;
  stderr: string;
  error?: string;
}

export type Git = (cwd: string, env: NodeJS.ProcessEnv) => GitRun;

const MOVED_SEARCH = ["GIT_DIR", "GIT_WORK_TREE"];
/** Git's whole stderr, in the C locale, when its search reached the root and found no repository. */
const ROOT_REACHED = "fatal: not a git repository (or any of the parent directories): .git\n";

/** TEAM_CONFIG's real path; refused when it is inside a git working tree or git cannot say. */
export function checkOutsideGit(path: string, env: NodeJS.ProcessEnv, git: Git): string {
  const set = MOVED_SEARCH.filter((name) => env[name] !== undefined);
  if (set.length > 0) {
    throw new RefusalError(`Refused: ${set.join(" and ")} set; unset it and run again.`);
  }
  let real: string;
  try {
    real = realpathSync(path);
  } catch (err) {
    const code = /^E[A-Z]+$/.exec(String((err as NodeJS.ErrnoException).code))?.[0];
    throw new RefusalError(
      `Refused: cannot resolve TEAM_CONFIG ${path}${code ? `: ${code}` : ""}.`,
    );
  }
  if (statSync(real).nlink > 1) {
    throw new RefusalError(
      `Refused: TEAM_CONFIG ${real} has more than one hard link; keep one copy outside any git working tree.`,
    );
  }
  gitSaysOutside(`TEAM_CONFIG ${real}`, dirname(real), env, git);
  return real;
}

/** Throws unless git, searching from `dir`, reached the root and found no repository. */
function gitSaysOutside(what: string, dir: string, env: NodeJS.ProcessEnv, git: Git): void {
  const run = git(dir, env);
  if (run.status === 128 && run.stderr === ROOT_REACHED) return;
  if (run.status === 0) {
    throw new RefusalError(
      `Refused: ${what} is inside a git working tree; keep it outside any (OD-39).`,
    );
  }
  const why = run.error ?? `git exit ${run.status ?? "none"}: ${run.stderr.split("\n")[0]}`;
  throw new RefusalError(
    `Refused: cannot tell whether ${what} is outside any git working tree (${why}).`,
  );
}

/**
 * T-103: a staging directory or the output bundle, which may not exist yet,
 * refused like TEAM_CONFIG when its nearest existing ancestor (real path,
 * symlinks followed) is inside a git working tree or git cannot say. A
 * dangling symlink on the way is refused: writing through it would land
 * wherever it points. `name` is how the refusal names the path.
 */
export function checkPathOutsideGit(
  name: string,
  path: string,
  env: NodeJS.ProcessEnv,
  git: Git,
): void {
  const set = MOVED_SEARCH.filter((variable) => env[variable] !== undefined);
  if (set.length > 0) {
    throw new RefusalError(`Refused: ${set.join(" and ")} set; unset it and run again.`);
  }
  let at = resolve(path);
  for (;;) {
    let real: string;
    try {
      real = realpathSync(at);
    } catch (err) {
      const code = /^E[A-Z]+$/.exec(String((err as NodeJS.ErrnoException).code))?.[0];
      const dangling = code === "ENOENT" && lstatSync(at, { throwIfNoEntry: false }) !== undefined;
      const up = dirname(at);
      if (code !== "ENOENT" || dangling || up === at) {
        throw new RefusalError(
          `Refused: cannot resolve ${name} ${path} at ${at}${dangling ? ": a dangling symlink" : code ? `: ${code}` : ""}.`,
        );
      }
      at = up;
      continue;
    }
    gitSaysOutside(
      `${name} ${path}`,
      statSync(real).isDirectory() ? real : dirname(real),
      env,
      git,
    );
    return;
  }
}

/** The file validated with the server's schema, its toolsets within `allowed`. */
export function checkSchemaAndToolsets(path: string, allowed: readonly string[]): TeamConfig {
  let team: TeamConfig;
  try {
    team = loadTeamConfig(path);
  } catch (err) {
    if (err instanceof ConfigError) throw new RefusalError(`Refused: ${err.message}`);
    throw err;
  }
  const outside = team.toolsets.filter((name) => !allowed.includes(name));
  if (outside.length > 0) {
    throw new RefusalError(
      `Refused: toolsets ${outside.join(", ")} not in scripts/mcpb-internal/toolsets.ts.`,
    );
  }
  return team;
}

/** Every refusal, in order; the validated config of the real path when none applies. */
export function checkTeamConfig(
  path: string,
  env: NodeJS.ProcessEnv,
  git: Git,
  allowed: readonly string[],
): TeamConfig {
  return checkSchemaAndToolsets(checkOutsideGit(path, env, git), allowed);
}
