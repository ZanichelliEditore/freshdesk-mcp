// T-103: the entries of a bundle, read from its zip central directory before
// anything is unpacked, and refused when one could land outside the staging
// directory or is not a plain file: a `..` or `.` segment, an absolute path
// (`/`, a drive letter), a backslash, a NUL, an empty segment, a directory
// entry, a symlink (Unix mode 0o120000 in the external attributes), or a name
// twice. Zip64, a multi-disk archive, a central directory that does not end
// where the end record starts, bytes after the end record, and a count that
// does not match are refused too. The unpacker is
// `unpackExtension` of the locked `@anthropic-ai/mcpb` (fflate's `unzipSync`),
// which writes every entry as a regular file; `checkUnpacked` then compares
// what it wrote with this list.

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { RefusalError } from "./guards.js";

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const S_IFMT = 0o170000;
const S_IFLNK = 0o120000;
const HOST_UNIX = 3;

function refuse(why: string): never {
  throw new RefusalError(`Refused: the bundle ${why}.`);
}

function endOfCentralDirectory(zip: Buffer): number {
  for (let at = zip.length - 22; at >= 0 && at >= zip.length - 22 - 0xffff; at--) {
    if (zip.readUInt32LE(at) === EOCD) return at;
  }
  return refuse("is not a zip archive (no end of central directory)");
}

/** The entry names of `zip`, refused as the header says. */
export function checkedEntryNames(bytes: Uint8Array): string[] {
  const zip = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (zip.length < 22) refuse("is not a zip archive (too short)");
  const eocd = endOfCentralDirectory(zip);
  const disk = zip.readUInt16LE(eocd + 4);
  const cdDisk = zip.readUInt16LE(eocd + 6);
  const onDisk = zip.readUInt16LE(eocd + 8);
  const total = zip.readUInt16LE(eocd + 10);
  const size = zip.readUInt32LE(eocd + 12);
  const offset = zip.readUInt32LE(eocd + 16);
  const comment = zip.readUInt16LE(eocd + 20);
  if (total === 0xffff || size === 0xffffffff || offset === 0xffffffff)
    refuse("is a zip64 archive");
  if (disk !== 0 || cdDisk !== 0 || onDisk !== total) refuse("spans more than one disk");
  if (offset + size !== eocd || eocd + 22 + comment !== zip.length) {
    refuse("has bytes outside its central directory's bounds");
  }
  const names: string[] = [];
  let at = offset;
  for (let i = 0; i < total; i++) {
    if (at + 46 > eocd || zip.readUInt32LE(at) !== CENTRAL)
      refuse("has a malformed central directory");
    const host = zip.readUInt8(at + 5);
    const nameLength = zip.readUInt16LE(at + 28);
    const extraLength = zip.readUInt16LE(at + 30);
    const commentLength = zip.readUInt16LE(at + 32);
    const mode = zip.readUInt32LE(at + 38) >>> 16;
    const end = at + 46 + nameLength;
    if (end > eocd) refuse("has a malformed central directory");
    const name = zip.toString("utf8", at + 46, end);
    checkName(name);
    if (host === HOST_UNIX && (mode & S_IFMT) === S_IFLNK)
      refuse(`has a symlink entry ${JSON.stringify(name)}`);
    if (names.includes(name)) refuse(`has the entry ${JSON.stringify(name)} twice`);
    names.push(name);
    at = end + extraLength + commentLength;
  }
  if (at !== eocd) refuse("has a malformed central directory");
  return names;
}

function checkName(name: string): void {
  const shown = JSON.stringify(name);
  if (name.startsWith("/") || /^[A-Za-z]:/.test(name)) refuse(`has an absolute entry ${shown}`);
  if (name.includes("\\") || name.includes("\0"))
    refuse(`has an entry with a backslash or NUL ${shown}`);
  if (name.endsWith("/")) refuse(`has a directory entry ${shown}`);
  for (const segment of name.split("/")) {
    if (segment === "..") refuse(`has an entry with a ../ segment ${shown}`);
    if (segment === "" || segment === ".")
      refuse(`has an entry with an empty or . segment ${shown}`);
  }
}

/** Refused unless `dir` holds exactly the regular files `names`, and nothing else but directories. */
export function checkUnpacked(dir: string, names: readonly string[]): void {
  const found: string[] = [];
  const walk = (rel: string): void => {
    for (const entry of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const path = rel === "" ? entry.name : `${rel}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) found.push(path);
      else refuse(`unpacked to something not a file or directory: ${JSON.stringify(path)}`);
    }
  };
  walk("");
  const expected = [...names].sort();
  found.sort();
  if (found.length !== expected.length || found.some((path, i) => path !== expected[i])) {
    refuse("unpacked to files other than its entries");
  }
}
