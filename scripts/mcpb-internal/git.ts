// The one place `make mcpb-internal` starts git (RFC 2026-11-27-mcpb-bundle
// decision 6). `git rev-parse --git-dir` in `cwd`, with an env of PATH, HOME,
// LC_ALL=C and GIT_DISCOVERY_ACROSS_FILESYSTEM=1 only: no GIT_* variable from
// the caller can move or stop git's search (GIT_DIR, GIT_WORK_TREE,
// GIT_CEILING_DIRECTORIES), the search crosses mount points, and the C locale
// keeps "not a git repository" in English, the one answer guards.ts reads as
// outside. Tests reach it only through test/support/cli-process.ts.

import { spawnSync } from "node:child_process";
import type { GitRun } from "./guards.js";

export function runGit(cwd: string, env: NodeJS.ProcessEnv): GitRun {
  const gitEnv: Record<string, string> = { LC_ALL: "C", GIT_DISCOVERY_ACROSS_FILESYSTEM: "1" };
  if (env.PATH !== undefined) gitEnv.PATH = env.PATH;
  if (env.HOME !== undefined) gitEnv.HOME = env.HOME;
  const run = spawnSync("git", ["rev-parse", "--git-dir"], {
    cwd,
    env: gitEnv,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 20_000,
  });
  if (run.error !== undefined) {
    const code = /^E[A-Z]+$/.exec(String((run.error as NodeJS.ErrnoException).code))?.[0];
    return { status: null, stderr: "", error: code ?? "spawn failed" };
  }
  return { status: run.status, stderr: run.stderr };
}
