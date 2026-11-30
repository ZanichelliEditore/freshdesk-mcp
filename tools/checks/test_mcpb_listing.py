"""Tests for the `.mcpb` listing check (stdlib unittest): run as `make mcpb` runs it."""

import json
import subprocess
import sys
import stat
import tempfile
import unittest
import zipfile
from pathlib import Path

_SCRIPT = Path(__file__).resolve().parent / "mcpb_listing.py"

# A lock with one production package holding a nested one, and one devDependency.
_LOCK = {
    "lockfileVersion": 3,
    "packages": {
        "": {"name": "x"},
        "node_modules/zod": {"version": "4.0.0"},
        "node_modules/undici": {"version": "8.0.0"},
        "node_modules/undici/node_modules/inner": {"version": "1.0.0"},
        "node_modules/vitest": {"version": "5.0.0", "dev": True},
        "node_modules/@types/node": {"version": "22.0.0", "dev": True},
    },
}

_GOOD = [
    "manifest.json",
    "dist/cli.js",
    "dist/package.json",
    "dist/tools/x.js",
    "node_modules/zod/package.json",
    "node_modules/undici/index.js",
    "node_modules/undici/node_modules/inner/index.js",
]


def run(
    entries: list[str], symlinks: tuple[str, ...] = ()
) -> subprocess.CompletedProcess[str]:
    """Run the script on a zip holding `entries` and `symlinks`, against `_LOCK`."""
    with tempfile.TemporaryDirectory() as tmp:
        bundle = Path(tmp) / "b.mcpb"
        with zipfile.ZipFile(bundle, "w") as archive:
            for name in entries:
                archive.writestr(name, "x")
            for name in symlinks:
                info = zipfile.ZipInfo(name)
                info.external_attr = (stat.S_IFLNK | 0o777) << 16
                archive.writestr(info, "../../outside")
        lock = Path(tmp) / "package-lock.json"
        lock.write_text(json.dumps(_LOCK), encoding="utf-8")
        return subprocess.run(
            [sys.executable, str(_SCRIPT), str(bundle), str(lock)],
            capture_output=True,
            text=True,
            check=False,
        )


class McpbListing(unittest.TestCase):
    def test_manifest_dist_and_production_modules_pass(self) -> None:
        result = run(_GOOD)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("3 production packages", result.stdout)

    def test_dev_dependency_fails(self) -> None:
        result = run([*_GOOD, "node_modules/vitest/index.js"])
        self.assertEqual(result.returncode, 1)
        self.assertIn("node_modules/vitest/index.js", result.stderr)

    def test_scoped_dev_dependency_fails(self) -> None:
        result = run([*_GOOD, "node_modules/@types/node/index.d.ts"])
        self.assertEqual(result.returncode, 1)
        self.assertIn("node_modules/@types/node/index.d.ts", result.stderr)

    def test_package_not_in_the_lock_fails(self) -> None:
        result = run([*_GOOD, "node_modules/stray/index.js"])
        self.assertEqual(result.returncode, 1)
        self.assertIn("node_modules/stray/index.js", result.stderr)

    def test_npm_hidden_lock_in_node_modules_passes(self) -> None:
        self.assertEqual(run([*_GOOD, "node_modules/.package-lock.json"]).returncode, 0)

    def test_other_top_level_entries_fail(self) -> None:
        for extra in ("package.json", "src/cli.ts", "test/x.test.ts", ".env", "dist"):
            with self.subTest(extra=extra):
                result = run([*_GOOD, extra])
                self.assertEqual(result.returncode, 1)
                self.assertIn(extra, result.stderr)

    def test_missing_manifest_fails(self) -> None:
        result = run([e for e in _GOOD if e != "manifest.json"])
        self.assertEqual(result.returncode, 1)
        self.assertIn("manifest.json", result.stderr)

    def test_missing_production_package_fails(self) -> None:
        result = run(
            [e for e in _GOOD if not e.startswith("node_modules/undici/node_modules/")]
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn("node_modules/undici/node_modules/inner", result.stderr)

    def test_names_that_are_not_plain_relative_paths_fail(self) -> None:
        for bad in (
            "dist/../secret",
            "node_modules/undici/../../.env",
            "node_modules/zod/./x.js",
            "dist//x.js",
            "/dist/x.js",
            "dist\\x.js",
            "C:/dist/x.js",
        ):
            with self.subTest(bad=bad):
                result = run([*_GOOD, bad])
                self.assertEqual(result.returncode, 1)
                self.assertIn(bad, result.stderr)

    def test_nested_node_modules_not_in_the_lock_fails(self) -> None:
        stray = "node_modules/undici/node_modules/stray/index.js"
        result = run([*_GOOD, stray])
        self.assertEqual(result.returncode, 1)
        self.assertIn(stray, result.stderr)

    def test_symlink_fails(self) -> None:
        for link in ("dist/link.js", "node_modules/zod/link"):
            with self.subTest(link=link):
                result = run(_GOOD, symlinks=(link,))
                self.assertEqual(result.returncode, 1)
                self.assertIn(f"{link} (symlink)", result.stderr)

    def test_wrong_arguments_exit_2(self) -> None:
        result = subprocess.run(
            [sys.executable, str(_SCRIPT)], capture_output=True, text=True, check=False
        )
        self.assertEqual(result.returncode, 2)


if __name__ == "__main__":
    unittest.main()
