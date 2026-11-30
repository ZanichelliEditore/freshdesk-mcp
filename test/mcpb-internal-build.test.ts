// T-103: `make mcpb-internal TAG=` (scripts/mcpb-internal/build.ts,
// release.ts, zip.ts; RFC 2026-11-27-mcpb-bundle decision 6). The release is
// a fake built here (never the network): its bundle packed by the locked mcpb
// from a copy of the repository's manifest.json, or a zip written by hand for
// the entries mcpb would never make. Git answers are real (through
// test/support/cli-process.ts, under os.tmpdir()) except the git error, which
// comes from a fake runner.

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crc32, inflateRawSync } from "node:zlib";
import { packExtension } from "@anthropic-ai/mcpb";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  type BuildDeps,
  type BuildInput,
  buildInternal,
  INTERNAL_CONFIG_ENV,
  internalManifest,
} from "../scripts/mcpb-internal/build.js";
import { checkSchemaAndToolsets, type Git, RefusalError } from "../scripts/mcpb-internal/guards.js";
import { checkTag, notesSha256, type Release, sha256 } from "../scripts/mcpb-internal/release.js";
import { checkedEntryNames } from "../scripts/mcpb-internal/zip.js";
import { TRACKED_TOOLSETS } from "../scripts/mcpb-internal/toolsets.js";
import { gitInit, tmpGit } from "./support/cli-process.js";

// The real checks, recorded: which paths the schema check ran on.
vi.mock("../scripts/mcpb-internal/guards.js", async (original) => {
  const actual = await original<typeof import("../scripts/mcpb-internal/guards.js")>();
  return { ...actual, checkSchemaAndToolsets: vi.fn(actual.checkSchemaAndToolsets) };
});

// mcpb's real pack, recorded, so one test can make it fail after writing.
vi.mock("@anthropic-ai/mcpb", async (original) => {
  const actual = await original<typeof import("@anthropic-ai/mcpb")>();
  return { ...actual, packExtension: vi.fn(actual.packExtension) };
});

const ROOT = join(import.meta.dirname, "..");
const root = mkdtempSync(join(tmpdir(), "freshdesk-mcp-mcpb-build-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const home = join(root, "home");
mkdirSync(home);
const git = tmpGit(home);
const TAG = "v1.0.0";
const VALID = { toolsets: ["core", "write", "send"], forward_allow_list: ["@example.com"] };

let count = 0;
function dir(repo = false): string {
  const path = join(root, `d${count++}`);
  mkdirSync(path);
  if (repo) gitInit(path, home);
  return path;
}

function teamFile(where = dir(), content: unknown = VALID): string {
  const path = join(where, "team.json");
  writeFileSync(path, typeof content === "string" ? content : JSON.stringify(content));
  return path;
}

/** A zip with stored entries, written by hand; `mode` goes in the Unix external attributes. */
function zip(entries: { name: string; data?: string; mode?: number }[]): Uint8Array {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const { name, data = "x", mode = 0o100644 } of entries) {
    const nameBytes = Buffer.from(name, "utf8");
    const body = Buffer.from(data);
    const crc = crc32(body);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x800, 6);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(body.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE((3 << 8) | 20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x800, 8);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(body.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE((mode << 16) >>> 0, 38);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBytes, body);
    centrals.push(central, nameBytes);
    offset += 30 + nameBytes.length + body.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...locals, cd, eocd]));
}

const MANIFEST = readFileSync(join(ROOT, "manifest.json"), "utf8");

/** A public bundle packed by mcpb from the repository's manifest (or `manifest`) and a stub entry point. */
async function publicBundle(
  manifest = MANIFEST,
  extra: Record<string, string> = {},
): Promise<Uint8Array> {
  const src = dir();
  mkdirSync(join(src, "dist"));
  writeFileSync(join(src, "manifest.json"), manifest);
  writeFileSync(join(src, "dist", "cli.js"), "console.log('stub');\n");
  for (const [name, data] of Object.entries(extra)) writeFileSync(join(src, name), data);
  const out = join(dir(), "freshdesk-mcp.mcpb");
  expect(await packExtension({ extensionPath: src, outputPath: out, silent: true })).toBe(true);
  return new Uint8Array(readFileSync(out));
}

let BUNDLE: Uint8Array;
beforeAll(async () => {
  BUNDLE = await publicBundle();
});

/** A fake release serving `bundle` with `notes` (the right SHA-256 line by default), counting calls. */
function release(bundle: Uint8Array, notes = `freshdesk-mcp.mcpb SHA-256: ${sha256(bundle)}`) {
  const calls: string[] = [];
  const fake: Release & { calls: string[] } = {
    calls,
    async notes(tag) {
      calls.push(`notes ${tag}`);
      return notes;
    },
    async bundle(tag) {
      calls.push(`bundle ${tag}`);
      return bundle;
    },
  };
  return fake;
}

function input(over: Partial<BuildInput> = {}): BuildInput {
  return { tag: TAG, teamConfig: teamFile(), out: join(dir(), "internal.mcpb"), env: {}, ...over };
}

function deps(over: Partial<BuildDeps> = {}): BuildDeps {
  return { git, release: release(BUNDLE), stagingRoot: dir(), allowed: TRACKED_TOOLSETS, ...over };
}

/** The staging directories left under `root`. */
function staged(root: string): string[] {
  return readdirSync(root).filter((name) => name.startsWith("freshdesk-mcp-internal-"));
}

async function refusal(run: Promise<unknown>): Promise<string> {
  try {
    await run;
  } catch (err) {
    expect(err).toBeInstanceOf(RefusalError);
    return (err as Error).message;
  }
  throw new Error("expected a RefusalError, none thrown");
}

/** The refusal of a build with `over`, after checking OUT was not written and staging is gone. */
async function refused(over: Partial<BuildInput> = {}, depsOver: Partial<BuildDeps> = {}) {
  const i = input(over);
  const d = deps(depsOver);
  const message = await refusal(buildInternal(i, d));
  if (i.out?.endsWith(".mcpb") && !existsSync(`${i.out}.keep`))
    expect(existsSync(i.out)).toBe(false);
  if (existsSync(d.stagingRoot)) expect(staged(d.stagingRoot)).toEqual([]);
  return { message, release: d.release as ReturnType<typeof release> };
}

/** One entry's text, from a zip mcpb wrote (deflated or stored), via node:zlib. */
function readEntry(bytes: Uint8Array, name: string): string {
  const buf = Buffer.from(bytes);
  for (let at = 0; at + 30 < buf.length && buf.readUInt32LE(at) === 0x04034b50;) {
    const method = buf.readUInt16LE(at + 8);
    const size = buf.readUInt32LE(at + 18);
    const nameLength = buf.readUInt16LE(at + 26);
    const extra = buf.readUInt16LE(at + 28);
    const entry = buf.toString("utf8", at + 30, at + 30 + nameLength);
    const start = at + 30 + nameLength + extra;
    const data = buf.subarray(start, start + size);
    if (entry === name) {
      return (method === 8 ? inflateRawSync(data) : data).toString("utf8");
    }
    at = start + size;
  }
  throw new Error(`no entry ${name}`);
}

describe("TAG", () => {
  it.each(["v1.0.0", "v10.20.30", "v0.3.1"])("passes %s", (tag) => {
    expect(checkTag(tag)).toBe(tag);
  });

  it.each([
    undefined,
    "",
    "1.0.0",
    "v1.0",
    "v1.0.0-rc1",
    "v1.0.0\n",
    " v1.0.0",
    "v1.0.0/../x",
    "v1.0.0;id",
    "V1.0.0",
  ])("refuses %j", (tag) => {
    expect(() => checkTag(tag)).toThrow(/TAG must match/);
  });

  it("refuses a bad TAG before the release is asked anything", async () => {
    const { message, release: r } = await refused({ tag: "v1.0.0/../../x" });
    expect(message).toMatch(/TAG must match/);
    expect(r.calls).toEqual([]);
  });
});

describe("the release notes' SHA-256", () => {
  const hex = "a".repeat(64);

  it("reads the one line, also with CRLF", () => {
    expect(notesSha256(`intro\r\nfreshdesk-mcp.mcpb SHA-256: ${hex}\r\n`)).toBe(hex);
  });

  it.each([
    ["no line", "release v1.0.0"],
    ["only a bare hash", hex],
    ["another asset's line", `other.mcpb SHA-256: ${hex}`],
  ])("refuses notes with %s", (_label, notes) => {
    expect(() => notesSha256(notes)).toThrow(/no "freshdesk-mcp\.mcpb SHA-256:" line/);
  });

  it.each([
    ["63 hex", "a".repeat(63)],
    ["65 hex", "a".repeat(65)],
    ["uppercase", "A".repeat(64)],
    ["a trailing space", `${hex} `],
    ["empty", ""],
    ["non-hex", "g".repeat(64)],
  ])("refuses a malformed value: %s", (_label, value) => {
    expect(() => notesSha256(`freshdesk-mcp.mcpb SHA-256: ${value}`)).toThrow(
      /not 64 lowercase hex/,
    );
  });

  it("refuses two lines, even equal ones", () => {
    const line = `freshdesk-mcp.mcpb SHA-256: ${hex}`;
    expect(() => notesSha256(`${line}\n${line}`)).toThrow(/more than one/);
  });

  it("refuses a build whose notes have no SHA-256 line", async () => {
    const { message } = await refused({}, { release: release(BUNDLE, "no hash here") });
    expect(message).toMatch(/no "freshdesk-mcp\.mcpb SHA-256:" line/);
  });

  it("refuses a build whose notes' SHA-256 is malformed", async () => {
    const { message } = await refused(
      {},
      { release: release(BUNDLE, `freshdesk-mcp.mcpb SHA-256: ${sha256(BUNDLE).toUpperCase()}`) },
    );
    expect(message).toMatch(/not 64 lowercase hex/);
  });

  it("refuses a bundle whose SHA-256 differs from the notes'", async () => {
    const { message } = await refused(
      {},
      { release: release(BUNDLE, `freshdesk-mcp.mcpb SHA-256: ${hex}`) },
    );
    expect(message).toMatch(/SHA-256 [0-9a-f]{64} differs from the release notes' a{64}/);
  });

  it("checks the hash before reading any entry: a bad zip with a wrong hash is a hash refusal", async () => {
    const evil = zip([{ name: "../evil" }]);
    const { message } = await refused(
      {},
      { release: release(evil, `freshdesk-mcp.mcpb SHA-256: ${hex}`) },
    );
    expect(message).toMatch(/differs from the release notes/);
  });
});

describe("the bundle's zip entries", () => {
  it.each([
    ["a ../ entry", [{ name: "../evil.js" }], /\.\.\/ segment/],
    ["a ../ deeper in the name", [{ name: "dist/../../evil.js" }], /\.\.\/ segment/],
    ["an absolute entry", [{ name: "/etc/evil" }], /absolute entry/],
    ["a drive-letter entry", [{ name: "C:/evil" }], /absolute entry/],
    ["a backslash entry", [{ name: "..\\evil" }], /backslash or NUL/],
    [
      "a symlink entry",
      [{ name: "dist/link", data: "/etc/passwd", mode: 0o120777 }],
      /symlink entry/,
    ],
    ["a directory entry", [{ name: "dist/" }], /directory entry/],
    ["an empty segment", [{ name: "dist//x" }], /empty or \. segment/],
    ["a name twice", [{ name: "a" }, { name: "a" }], /twice/],
  ])("refuses %s, after the hash passed", async (_label, entries, expected) => {
    const bad = zip(entries);
    const { message } = await refused({}, { release: release(bad) });
    expect(message).toMatch(expected);
  });

  it("refuses, and leaves no OUT, when mcpb's pack drops a public entry", async () => {
    const withMap = zip([
      { name: "manifest.json", data: MANIFEST },
      { name: "dist/cli.js", data: "console.log('stub');\n" },
      { name: "dist/cli.js.map", data: "{}" },
    ]);
    const { message } = await refused({}, { release: release(withMap) });
    expect(message).toMatch(/not the public ones plus the team config/);
  });

  it("leaves no OUT when mcpb's pack writes part of it and then fails", async () => {
    vi.mocked(packExtension).mockImplementationOnce(async ({ outputPath }) => {
      writeFileSync(outputPath ?? "", "partial bundle with the team config");
      return false;
    });
    const { message } = await refused();
    expect(message).toMatch(/mcpb could not pack the internal bundle/);
  });

  it("refuses bytes that are no zip", async () => {
    const { message } = await refused(
      {},
      { release: release(new Uint8Array(Buffer.from("not a zip at all, long enough"))) },
    );
    expect(message).toMatch(/not a zip archive/);
  });

  it("refuses a zip with bytes after its end record", () => {
    const bytes = Buffer.concat([Buffer.from(zip([{ name: "a" }])), Buffer.from("tail")]);
    expect(() => checkedEntryNames(new Uint8Array(bytes))).toThrow(/outside its central directory/);
  });

  it("lists the entries mcpb packed", () => {
    expect(checkedEntryNames(BUNDLE).sort()).toEqual(["dist/cli.js", "manifest.json"]);
  });

  it("refuses a public bundle that already holds team-config.json", async () => {
    const holding = await publicBundle(MANIFEST, { "team-config.json": "{}" });
    const { message } = await refused({}, { release: release(holding) });
    expect(message).toMatch(/already holds team-config\.json/);
  });
});

describe("TEAM_CONFIG through the TAG path (T-095's refusals, before the release is asked)", () => {
  it("refuses a TEAM_CONFIG inside a git working tree", async () => {
    const { message, release: r } = await refused({ teamConfig: teamFile(dir(true)) });
    expect(message).toMatch(/TEAM_CONFIG .* is inside a git working tree/);
    expect(r.calls).toEqual([]);
  });

  it("refuses a TEAM_CONFIG the server's schema rejects", async () => {
    const { message, release: r } = await refused({
      teamConfig: teamFile(dir(), { toolsets: ["nope"] }),
    });
    expect(message).toMatch(/^Refused: /);
    expect(r.calls).toEqual([]);
  });

  it("refuses a TEAM_CONFIG that is not JSON", async () => {
    const { release: r } = await refused({ teamConfig: teamFile(dir(), "{not json") });
    expect(r.calls).toEqual([]);
  });

  it("refuses an unset TEAM_CONFIG", async () => {
    const { message } = await refused({ teamConfig: undefined });
    expect(message).toMatch(/TEAM_CONFIG is not set/);
  });

  it("validates the staged copy, the file packed: the last schema check runs on staging's team-config.json", async () => {
    const checks = vi.mocked(checkSchemaAndToolsets);
    checks.mockClear();
    const d = deps();
    await buildInternal(input(), d);
    const paths = checks.mock.calls.map(([path]) => path);
    expect(paths).toHaveLength(2);
    expect(paths[1]).toMatch(/freshdesk-mcp-internal-[^/]+\/bundle\/team-config\.json$/);
    expect(paths[1]?.startsWith(d.stagingRoot)).toBe(true);
  });

  it("refuses a source changed after its first check, before the copy", async () => {
    const source = teamFile();
    const fake = release(BUNDLE);
    const swap: Release = {
      notes: fake.notes,
      async bundle(tag) {
        writeFileSync(source, JSON.stringify({ toolsets: ["core", "admin"] }));
        return fake.bundle(tag);
      },
    };
    const { message } = await refused({ teamConfig: source }, { release: swap });
    expect(message).toMatch(/^Refused: /);
    expect(message).not.toMatch(/differs|entry/);
  });
});

describe("OUT and staging outside any git working tree", () => {
  it("refuses an OUT inside a working tree", async () => {
    const { message, release: r } = await refused({ out: join(dir(true), "internal.mcpb") });
    expect(message).toMatch(/OUT .* is inside a git working tree/);
    expect(r.calls).toEqual([]);
  });

  it("refuses an OUT not yet existing, several levels under a working tree", async () => {
    const { message } = await refused({ out: join(dir(true), "a", "b", "internal.mcpb") });
    expect(message).toMatch(/OUT .* is inside a git working tree/);
  });

  it("refuses an OUT through a symlinked parent that points into a working tree", async () => {
    const linked = join(dir(), "linked");
    symlinkSync(dir(true), linked, "dir");
    const { message } = await refused({ out: join(linked, "internal.mcpb") });
    expect(message).toMatch(/OUT .* is inside a git working tree/);
  });

  it("refuses an OUT under a dangling symlink", async () => {
    const dangling = join(dir(), "dangling");
    symlinkSync(join(root, "nowhere"), dangling, "dir");
    const { message } = await refused({ out: join(dangling, "internal.mcpb") });
    expect(message).toMatch(/dangling symlink/);
  });

  it("refuses an OUT when git cannot say", async () => {
    const outDir = dir();
    const failing: Git = (cwd, env) =>
      cwd.endsWith(outDir.split("/").pop() ?? "")
        ? { status: null, stderr: "", error: "ENOENT" }
        : git(cwd, env);
    const { message } = await refused({ out: join(outDir, "internal.mcpb") }, { git: failing });
    expect(message).toMatch(/cannot tell whether OUT .* \(ENOENT\)/);
  });

  it("refuses an OUT that already exists", async () => {
    const out = join(dir(), "internal.mcpb");
    writeFileSync(out, "old");
    writeFileSync(`${out}.keep`, "");
    const { message } = await refused({ out });
    expect(message).toMatch(/already exists/);
    expect(readFileSync(out, "utf8")).toBe("old");
  });

  it("takes OUT's `..` as text, as mcpb writes it: an existing file there refuses", async () => {
    const base = dir();
    writeFileSync(join(base, "internal.mcpb"), "old");
    writeFileSync(join(base, "internal.mcpb.keep"), "");
    const deep = join(dir(), "deep"); // the kernel's `link/..` is deep's parent, with no internal.mcpb
    mkdirSync(deep);
    symlinkSync(deep, join(base, "link"), "dir");
    const { message } = await refused({ out: `${base}/link/../internal.mcpb` });
    expect(message).toMatch(/already exists/);
    expect(readFileSync(join(base, "internal.mcpb"), "utf8")).toBe("old");
  });

  it.each([undefined, "", "internal.zip"])("refuses an OUT %j not ending in .mcpb", async (out) => {
    const { message } = await refused({ out });
    expect(message).toMatch(/OUT must name the bundle/);
  });

  it("refuses a staging root inside a working tree", async () => {
    const { message, release: r } = await refused({}, { stagingRoot: dir(true) });
    expect(message).toMatch(/staging root .* is inside a git working tree/);
    expect(r.calls).toEqual([]);
  });

  it("refuses a staging root through a symlink into a working tree", async () => {
    const linked = join(dir(), "linked");
    symlinkSync(dir(true), linked, "dir");
    const { message } = await refused({}, { stagingRoot: linked });
    expect(message).toMatch(/staging root .* is inside a git working tree/);
  });

  it("refuses a staging root not yet existing under a working tree", async () => {
    const { message } = await refused({}, { stagingRoot: join(dir(true), "not", "yet") });
    expect(message).toMatch(/staging root .* is inside a git working tree/);
  });

  it("refuses a staging root when git cannot say", async () => {
    const stagingRoot = dir();
    const failing: Git = (cwd, env) =>
      cwd === realpathSync(stagingRoot)
        ? { status: 128, stderr: "fatal: detected dubious ownership\n" }
        : git(cwd, env);
    const { message } = await refused({}, { stagingRoot, git: failing });
    expect(message).toMatch(/cannot tell whether the staging root/);
  });
});

describe("the internal manifest", () => {
  it("refuses a public manifest that does not map FRESHDESK_MCP_CONFIG to the team file field", () => {
    const m = JSON.parse(MANIFEST) as { server: { mcp_config: { env: Record<string, string> } } };
    m.server.mcp_config.env.FRESHDESK_MCP_CONFIG = "/elsewhere.json";
    expect(() => internalManifest(JSON.stringify(m))).toThrow(/does not map FRESHDESK_MCP_CONFIG/);
  });

  it("refuses a public manifest with no team_config field", () => {
    const m = JSON.parse(MANIFEST) as { user_config: Record<string, unknown> };
    delete m.user_config.team_config;
    expect(() => internalManifest(JSON.stringify(m))).toThrow(/does not map FRESHDESK_MCP_CONFIG/);
  });
});

describe("a build that passes", () => {
  it("writes OUT with the team file baked in, the form asking domain and key only, and staging removed", async () => {
    const teamConfig = teamFile();
    const out = join(dir(), "nested", "internal.mcpb");
    const d = deps();
    const built = await buildInternal(input({ teamConfig, out }), d);

    const bytes = new Uint8Array(readFileSync(out));
    expect(built.sha256).toBe(sha256(bytes));
    expect(statSync(out).mode & 0o777).toBe(0o600);
    expect(checkedEntryNames(bytes).sort()).toEqual([
      "dist/cli.js",
      "manifest.json",
      "team-config.json",
    ]);
    expect(readEntry(bytes, "team-config.json")).toBe(readFileSync(teamConfig, "utf8"));
    expect(readEntry(bytes, "dist/cli.js")).toBe("console.log('stub');\n");

    const manifest = JSON.parse(readEntry(bytes, "manifest.json")) as {
      server: { mcp_config: { env: Record<string, string> } };
      user_config: Record<string, { required?: boolean }>;
    };
    expect(INTERNAL_CONFIG_ENV).toBe("${__dirname}/team-config.json");
    expect(manifest.server.mcp_config.env.FRESHDESK_MCP_CONFIG).toBe(
      "${__dirname}/team-config.json",
    );
    expect(Object.keys(manifest.user_config).sort()).toEqual(["api_key", "domain", "export_dir"]);
    const required = Object.entries(manifest.user_config)
      .filter(([, f]) => f.required === true)
      .map(([k]) => k);
    expect(required.sort()).toEqual(["api_key", "domain"]);
    expect(JSON.stringify(manifest)).not.toContain("team_config");

    expect(staged(d.stagingRoot)).toEqual([]);
    expect((d.release as ReturnType<typeof release>).calls).toEqual([
      `notes ${TAG}`,
      `bundle ${TAG}`,
    ]);
  });
});
