// The Italian operator guide (T-097; SPEC §11; RFC 2026-11-27-mcpb-bundle
// decisions 4, 8, 9 and 11): it names every tool a server with all three
// toolsets registers, carries the never-"Consenti sempre" rule for `send` and `write` (owner, 2026-11-30),
// quotes the unsigned-bundle warning as T-102 recorded it, and names no
// account value (domain, address, field, place).

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";
import { createServer } from "../src/server.js";
import { createContext } from "../src/tools/context.js";
import { listTools, open } from "./support/mcp-session.js";
import { mockDispatcher } from "./support/mock-dispatcher.js";

const ROOT = join(import.meta.dirname, "..");
const guide = readFileSync(join(ROOT, "docs/guida-operatore.md"), "utf8");
const flat = (text: string) => text.replace(/\s+/g, " ");

const dir = mkdtempSync(join(tmpdir(), "freshdesk-mcp-guida-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** The tools a server lists when the team file enables `core`, `write` and `send`. */
async function registeredTools(): Promise<string[]> {
  const team = join(dir, "team.json");
  writeFileSync(team, JSON.stringify({ toolsets: ["core", "write", "send"] }));
  const config = loadConfig({
    FRESHDESK_DOMAIN: "acme.freshdesk.com",
    FRESHDESK_API_KEY: "k3y-Secret-Value-123",
    FRESHDESK_MCP_CONFIG: team,
  });
  const mock = mockDispatcher();
  const server = createServer(createContext(config, mock));
  try {
    return (await listTools(await open(server))).map((tool) => tool.name);
  } finally {
    await server.close();
    await mock.close();
  }
}

const SEND_TOOLS = ["reply_to_ticket", "forward_ticket", "add_public_note"];
const WRITE_TOOLS = ["update_ticket", "add_note", "categorize_tickets", "hand_off_draft"];
const RULE_TOOLS = [...SEND_TOOLS, ...WRITE_TOOLS];

describe("docs/guida-operatore.md (T-097)", () => {
  it("names, in code, every tool of core, write and send", async () => {
    const names = await registeredTools();
    expect(names).toEqual(expect.arrayContaining([...RULE_TOOLS, "get_ticket"]));
    const missing = names.filter((name) => !guide.includes(`\`${name}\``));
    expect(missing).toEqual([]);
  });

  it("says never «Consenti sempre», in a paragraph that names every send and write tool", () => {
    const rule = guide
      .split(/\n\s*\n/)
      .filter((paragraph) => /\bmai\b[^.]*Consenti sempre/i.test(flat(paragraph)));
    expect(rule.length).toBeGreaterThan(0);
    expect(rule.some((paragraph) => RULE_TOOLS.every((tool) => paragraph.includes(tool)))).toBe(
      true,
    );
  });

  it("quotes the unsigned-bundle warning exactly as T-102 recorded it", () => {
    const t102 = flat(
      readFileSync(join(ROOT, "docs/tasks/T-102-desktop-real-bundle-check.md"), "utf8"),
    );
    const quote = /Unsigned-bundle warning, verbatim: "([^"]+)"/.exec(t102)?.[1];
    expect(quote).toMatch(/^Installing will grant this extension access/);
    expect(flat(guide)).toContain(quote);
  });

  /**
   * Kinds of account value the guide must not name (RFC decision 9), by
   * shape. A field's meaning has no shape a pattern can catch; named
   * accounts are also the `account-patterns` hook's, at commit (local only).
   */
  const FORBIDDEN: [string, RegExp][] = [
    ["a Freshdesk domain", /\b[a-z0-9-]+\.freshdesk\.com\b/i],
    ["an email address or allow-list domain", /@[\w-]+\.[a-z]{2,}/i],
    ["a custom field's API name", /\bcf_[a-z0-9_]+/i],
    [
      "a path on a machine",
      /(\/Users\/|\/home\/|\/private\/|\/var\/|~\/|\$HOME|%USERPROFILE%|[A-Z]:[\\/]|\\\\)/,
    ],
    ["a link", /https?:\/\/[^\s`]/i],
  ];

  it.each(FORBIDDEN)("names no %s", (_kind, pattern) => {
    expect(guide).not.toMatch(pattern);
  });

  it("the account-value patterns catch what they are meant to", () => {
    const samples = [
      ["acme.freshdesk.com"],
      ["someone@example.com", "@example.com"],
      ["cf_sample_field"],
      ["/Users/me/team.json", "\\\\server\\share", "C:/team.json", "$HOME/team.json"],
      ["https://intranet.example.com/page"],
    ];
    FORBIDDEN.forEach(([, pattern], index) => {
      for (const sample of samples[index]!) expect(sample).toMatch(pattern);
    });
    expect("<nome>.freshdesk.com").not.toMatch(FORBIDDEN[0]![1]);
    expect("senza `https://` e").not.toMatch(FORBIDDEN[4]![1]);
  });
});
