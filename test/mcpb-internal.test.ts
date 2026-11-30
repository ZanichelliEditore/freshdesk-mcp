// T-095: the refusals of `make mcpb-internal` (scripts/mcpb-internal/guards.ts;
// RFC 2026-11-27-mcpb-bundle decisions 6 to 8). Git answers are real (git
// started through test/support/cli-process.ts, in directories under
// os.tmpdir()) where a test can make git give them; the answers a test
// cannot provoke (dubious ownership, a signal) come from a fake runner.

import {
  linkSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  checkOutsideGit,
  checkSchemaAndToolsets,
  checkTeamConfig,
  RefusalError,
  type Git,
} from "../scripts/mcpb-internal/guards.js";
import { TRACKED_TOOLSETS as tracked } from "../scripts/mcpb-internal/toolsets.js";
import { gitInit, tmpGit } from "./support/cli-process.js";

const root = mkdtempSync(join(tmpdir(), "freshdesk-mcp-mcpb-internal-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const home = join(root, "home");
mkdirSync(home);
const git = tmpGit(home);
const env = {};

const VALID = { toolsets: ["core", "write", "send"], forward_allow_list: ["@example.com"] };

let count = 0;
/** A new directory under `root`, a git working tree when `repo`. */
function dir(repo = false): string {
  const path = join(root, `d${count++}`);
  mkdirSync(path);
  if (repo) gitInit(path, home);
  return path;
}

function file(where: string, content: unknown = VALID, name = "team.json"): string {
  const path = join(where, name);
  writeFileSync(path, typeof content === "string" ? content : JSON.stringify(content));
  return path;
}

function refusal(run: () => unknown): string {
  try {
    run();
  } catch (err) {
    expect(err).toBeInstanceOf(RefusalError);
    return (err as Error).message;
  }
  throw new Error("expected a RefusalError, none thrown");
}

const fake =
  (answer: ReturnType<Git>): Git =>
  () =>
    answer;

describe("the tracked toolsets list", () => {
  it("holds OD-40's answer: core, write and send", () => {
    expect(tracked).toEqual(["core", "write", "send"]);
  });
});

describe("TEAM_CONFIG inside a git working tree (real git)", () => {
  it("passes a valid file outside any git working tree", () => {
    const team = checkTeamConfig(file(dir()), env, git, tracked);
    expect(team.toolsets).toEqual(["core", "write", "send"]);
  });

  it("refuses a file at the top of a working tree", () => {
    expect(refusal(() => checkTeamConfig(file(dir(true)), env, git, tracked))).toMatch(
      /inside a git working tree/,
    );
  });

  it("refuses a file deeper in a working tree", () => {
    const repo = dir(true);
    mkdirSync(join(repo, "a", "b"), { recursive: true });
    expect(refusal(() => checkTeamConfig(file(join(repo, "a", "b")), env, git, tracked))).toMatch(
      /inside a git working tree/,
    );
  });

  it("refuses a file inside the .git directory", () => {
    expect(
      refusal(() => checkTeamConfig(file(join(dir(true), ".git")), env, git, tracked)),
    ).toMatch(/inside a git working tree/);
  });

  it("refuses a symlink outside any tree that points to a file inside one", () => {
    const target = file(dir(true));
    const link = join(dir(), "link.json");
    symlinkSync(target, link);
    expect(refusal(() => checkTeamConfig(link, env, git, tracked))).toMatch(
      /inside a git working tree/,
    );
  });

  it("refuses a file under a symlinked directory that points into a tree", () => {
    const repo = dir(true);
    file(repo);
    const linked = join(dir(), "linked");
    symlinkSync(repo, linked, "dir");
    expect(refusal(() => checkTeamConfig(join(linked, "team.json"), env, git, tracked))).toMatch(
      /inside a git working tree/,
    );
  });

  it("passes a symlink inside a tree that points to a file outside any", () => {
    const target = file(dir());
    const link = join(dir(true), "link.json");
    symlinkSync(target, link);
    expect(checkTeamConfig(link, env, git, tracked).toolsets).toEqual(["core", "write", "send"]);
  });

  it("refuses a file under GIT_CEILING_DIRECTORIES: the runner passes git no GIT_* variable", () => {
    const repo = dir(true);
    mkdirSync(join(repo, "sub"));
    const path = file(join(repo, "sub"));
    expect(refusal(() => checkOutsideGit(path, { GIT_CEILING_DIRECTORIES: repo }, git))).toMatch(
      /inside a git working tree/,
    );
  });

  it("returns the real path from the git check", () => {
    const target = file(dir());
    const link = join(dir(), "link.json");
    symlinkSync(target, link);
    expect(checkOutsideGit(link, env, git)).toMatch(/team\.json$/);
  });

  it("refuses a file under a broken gitfile inside a working tree", () => {
    const repo = dir(true);
    mkdirSync(join(repo, "sub"));
    writeFileSync(join(repo, "sub", ".git"), "gitdir: /nonexistent\n");
    expect(refusal(() => checkTeamConfig(file(join(repo, "sub")), env, git, tracked))).toMatch(
      /^Refused: /,
    );
  });

  it("refuses a file with a second hard link, before starting git", () => {
    const path = file(dir());
    linkSync(path, join(dir(true), "team.json"));
    let started = false;
    const spy: Git = () => {
      started = true;
      return {
        status: 128,
        stderr: "fatal: not a git repository (or any of the parent directories): .git\n",
      };
    };
    expect(refusal(() => checkOutsideGit(path, env, spy))).toMatch(/more than one hard link/);
    expect(started).toBe(false);
  });

  it("refuses a path that does not exist, naming no file content", () => {
    expect(refusal(() => checkTeamConfig(join(dir(), "absent.json"), env, git, tracked))).toMatch(
      /cannot resolve TEAM_CONFIG .*: ENOENT\.$/,
    );
  });
});

describe('git errors other than "not a git repository"', () => {
  it.each(["GIT_DIR", "GIT_WORK_TREE"])("refuses with %s set, before starting git", (name) => {
    let started = false;
    const spy: Git = () => {
      started = true;
      return {
        status: 128,
        stderr: "fatal: not a git repository (or any of the parent directories): .git\n",
      };
    };
    expect(
      refusal(() => checkTeamConfig(file(dir()), { [name]: "/elsewhere" }, spy, tracked)),
    ).toBe(`Refused: ${name} set; unset it and run again.`);
    expect(started).toBe(false);
  });

  it("refuses with GIT_DIR set even when empty", () => {
    expect(refusal(() => checkOutsideGit(file(dir()), { GIT_DIR: "" }, git))).toMatch(
      /GIT_DIR set/,
    );
  });

  it("refuses when git is missing (real runner, empty PATH)", () => {
    const noGit = tmpGit(home, dir());
    expect(refusal(() => checkTeamConfig(file(dir()), env, noGit, tracked))).toMatch(
      /cannot tell whether TEAM_CONFIG .* \(ENOENT\)\.$/,
    );
  });

  it("refuses dubious ownership (safe.directory)", () => {
    const dubious = fake({
      status: 128,
      stderr: "fatal: detected dubious ownership in repository at '/x'\n",
    });
    expect(refusal(() => checkOutsideGit(file(dir()), env, dubious))).toMatch(
      /cannot tell .*git exit 128: fatal: detected dubious ownership/,
    );
  });

  it.each([
    [
      "another exit status with the not-a-repo text",
      { status: 1, stderr: "fatal: not a git repository\n" },
    ],
    [
      "the not-a-repo text not at the start",
      { status: 128, stderr: "warning: x\nfatal: not a git repository\n" },
    ],
    [
      "an older git's broken gitfile (Apple git 2.54)",
      { status: 128, stderr: "fatal: not a git repository: (null)\n" },
    ],
    [
      "a broken gitfile naming its gitdir",
      { status: 128, stderr: "fatal: not a git repository: /old/repo/.git/worktrees/x\n" },
    ],
    [
      "a search stopped at a mount point",
      {
        status: 128,
        stderr:
          "fatal: not a git repository (or any parent up to mount point /m)\nStopping at filesystem boundary (GIT_DISCOVERY_ACROSS_FILESYSTEM not set).\n",
      },
    ],
    [
      "the root-reached message with more after it",
      {
        status: 128,
        stderr: "fatal: not a git repository (or any of the parent directories): .git\nhint: x\n",
      },
    ],
    ["a localised message", { status: 128, stderr: "fatal: n'est pas un dépôt git\n" }],
    ["a signal (no status)", { status: null, stderr: "" }],
    ["a spawn error", { status: null, stderr: "", error: "EACCES" }],
  ])("refuses %s", (_, answer) => {
    expect(refusal(() => checkOutsideGit(file(dir()), env, fake(answer)))).toMatch(/cannot tell/);
  });

  it("runs git in the real file's directory", () => {
    const real = dir();
    const target = file(real);
    const link = join(dir(), "link.json");
    symlinkSync(target, link);
    const seen: string[] = [];
    const spy: Git = (cwd) => {
      seen.push(cwd);
      return {
        status: 128,
        stderr: "fatal: not a git repository (or any of the parent directories): .git\n",
      };
    };
    checkOutsideGit(link, env, spy);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBe(realpathSync(real));
  });
});

describe("the file the server's schema rejects", () => {
  it.each([
    ["not JSON", "{", /is not valid JSON/],
    ["an unknown key", { toolsets: ["core"], export_dir: "/x" }, /"export_dir": unknown key/],
    ["an unknown toolset", { toolsets: ["admin"] }, /"toolsets\.0"/],
    ["empty toolsets", { toolsets: [] }, /"toolsets"/],
    ["a bad allow-list entry", { forward_allow_list: ["nobody"] }, /"forward_allow_list\.0"/],
  ])("refuses %s", (_, content, message) => {
    const text = refusal(() => checkTeamConfig(file(dir(), content), env, git, tracked));
    expect(text).toMatch(/^Refused: /);
    expect(text).toMatch(message);
  });

  it("quotes no value from the file", () => {
    const text = refusal(() =>
      checkSchemaAndToolsets(file(dir(), { forward_allow_list: ["secret-value"] }), tracked),
    );
    expect(text).not.toContain("secret-value");
  });
});

describe("toolsets outside the tracked list", () => {
  it("refuses send against a narrower list", () => {
    expect(
      refusal(() => checkTeamConfig(file(dir(), { toolsets: ["send"] }), env, git, ["core"])),
    ).toBe("Refused: toolsets send not in scripts/mcpb-internal/toolsets.ts.");
  });

  it("names every toolset outside the list", () => {
    expect(
      refusal(() =>
        checkSchemaAndToolsets(file(dir(), { toolsets: ["core", "write", "send"] }), ["core"]),
      ),
    ).toMatch(/toolsets write, send not in/);
  });

  it("refuses the default toolsets when core is outside the list", () => {
    expect(refusal(() => checkSchemaAndToolsets(file(dir(), {}), ["write"]))).toMatch(
      /toolsets core not in/,
    );
  });

  it("passes toolsets within a narrower list", () => {
    expect(checkSchemaAndToolsets(file(dir(), { toolsets: ["core"] }), ["core"]).toolsets).toEqual([
      "core",
    ]);
  });
});
