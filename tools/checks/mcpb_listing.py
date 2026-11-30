"""Fail unless a `.mcpb` holds only manifest.json, dist/ and production node_modules (T-092).

Usage: mcpb_listing.py BUNDLE PACKAGE_LOCK
Every `node_modules/` entry must belong to a package-lock.json package not
marked `dev`, and every such package must be in the bundle. Anything else
at the top level is refused.
Exit 0 when the listing passes, 1 when it does not, 2 on wrong arguments.
"""

import json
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


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    lock = json.loads(Path(argv[1]).read_text(encoding="utf-8"))["packages"]
    production = {path for path, meta in lock.items() if path and not meta.get("dev")}
    every = {path for path in lock if path}
    with zipfile.ZipFile(argv[0]) as archive:
        names = [n for n in archive.namelist() if not n.endswith("/")]

    refused = []
    seen: set[str] = set()
    for name in names:
        if name == "manifest.json" or name.startswith("dist/"):
            continue
        if name == "node_modules/.package-lock.json":
            continue
        package = owner(name, every) if name.startswith("node_modules/") else None
        if package in production:
            seen.add(package)
        else:
            refused.append(name)
    missing = sorted(production - seen)
    if "manifest.json" not in names:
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
