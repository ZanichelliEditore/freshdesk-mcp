"""Fail unless a `.mcpb` holds only manifest.json, dist/ and production node_modules (T-092).

Usage: mcpb_listing.py BUNDLE PACKAGE_LOCK
Every `node_modules/` entry must belong to a package-lock.json package not
marked `dev`, and every such package must be in the bundle. Anything else
at the top level is refused, and so is any symlink or any name that is not
a plain relative path (`..`, `.`, an empty part, a leading `/`, a `\\`, a
drive letter).
Exit 0 when the listing passes, 1 when it does not, 2 on wrong arguments.
"""

import json
import stat
import sys
import zipfile
from pathlib import Path


def owner(name: str, packages: set[str]) -> str | None:
    """The deepest lock package path that `name` sits under, or None."""
    parts = name.split("/")
    for end in range(len(parts) - 1, 0, -1):
        prefix = "/".join(parts[:end])
        if prefix in packages:
            return prefix
    return None


def plain(name: str) -> bool:
    """A relative path with no `..`, `.` or empty part, no `\\` and no drive."""
    if "\\" in name or name.startswith("/") or ":" in name.split("/")[0]:
        return False
    return all(part not in ("", ".", "..") for part in name.split("/"))


def allowed(name: str, packages: set[str], production: set[str]) -> str | None:
    """The production package `name` belongs to, "" for manifest/dist, None if refused."""
    if name == "manifest.json" or name.startswith("dist/"):
        return ""
    if name == "node_modules/.package-lock.json":
        return ""
    if not name.startswith("node_modules/"):
        return None
    package = owner(name, packages)
    if package not in production:
        return None
    # A nested node_modules/ must be a lock package of its own.
    if "node_modules" in name[len(package) + 1 :].split("/"):
        return None
    return package


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    lock = json.loads(Path(argv[1]).read_text(encoding="utf-8"))["packages"]
    production = {path for path, meta in lock.items() if path and not meta.get("dev")}
    every = {path for path in lock if path}
    with zipfile.ZipFile(argv[0]) as archive:
        infos = [i for i in archive.infolist() if not i.filename.endswith("/")]

    refused = []
    seen: set[str] = set()
    for info in infos:
        name = info.filename
        if stat.S_ISLNK(info.external_attr >> 16):
            refused.append(f"{name} (symlink)")
            continue
        package = allowed(name, every, production) if plain(name) else None
        if package is None:
            refused.append(name)
        elif package:
            seen.add(package)
    missing = sorted(production - seen)
    if "manifest.json" not in [i.filename for i in infos]:
        missing.insert(0, "manifest.json")

    if refused or missing:
        for name in refused:
            print(f"not allowed in the bundle: {name}", file=sys.stderr)
        for name in missing:
            print(f"missing from the bundle: {name}", file=sys.stderr)
        return 1
    print(f"bundle ok: manifest.json, dist/, {len(seen)} production packages")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
