"""T-045 and T-094 checks on .github/workflows/release.yml (stdlib unittest, text-level).

No YAML parser (no PyYAML: T-045). The workflow is read as text, comments
dropped first, so a commented-out line counts for nothing. The helpers rely
on the layout release.yml keeps: jobs at two spaces, job keys at four, steps
at six (`      - `).

What text-level reading cannot catch (the RFC's threat model is a mistake,
not a writer on the bypass list, who can tag a commit whose release.yml
drops any check): a ` #` inside a quoted string is taken for a comment; a
publish spelled differently (`npx npm publish`, `npm pub`, a script that
publishes) is not seen as one; a step mixing `--dry-run` with a real
publish is taken for a dry run.

The hash steps are the exception: their `run:` scripts are executed under
bash, as Actions runs them, on synthetic files (T-094).
"""

import json
import os
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "release.yml"
QUALITY = ROOT / ".github" / "workflows" / "quality.yml"

PUBLISH_IF = "github.event_name == 'push' && startsWith(github.ref, 'refs/tags/v')"
SHA_PIN = re.compile(r"^[\w.-]+/[\w.-]+(/[\w./-]+)?@[0-9a-f]{40}$")
SECRET = re.compile(
    r"\bsecrets\b|github\.token|npm_token|node_auth_token|_authtoken|github_token",
    re.I,
)


def uncommented(text: str) -> str:
    """`text` without comments: whole comment lines and trailing ` # ...`."""
    lines = []
    for line in text.splitlines():
        if line.lstrip().startswith("#"):
            lines.append("")
        else:
            lines.append(re.sub(r"\s+#.*$", "", line))
    return "\n".join(lines) + "\n"


def block(text: str, header: re.Pattern[str], indent: int) -> str:
    """The lines under the first line matching `header`, until the indent drops back."""
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if header.match(line):
            out = []
            for rest in lines[i + 1 :]:
                if rest.strip() and len(rest) - len(rest.lstrip()) <= indent:
                    break
                out.append(rest)
            return "\n".join(out) + "\n"
    return ""


def jobs(text: str) -> dict[str, str]:
    """Job name -> its block, from the uncommented workflow."""
    body = block(uncommented(text), re.compile(r"^jobs:\s*$"), 0)
    names = re.findall(r"^  ([\w-]+):\s*$", body, re.M)
    return {n: block(body, re.compile(rf"^  {re.escape(n)}:\s*$"), 2) for n in names}


def key(job: str, name: str) -> str:
    """A job key's inline value ("" if absent or a block)."""
    match = re.search(rf"^    {name}:[ \t]*(.*)$", job, re.M)
    return match.group(1).strip() if match else ""


def needs(job: str) -> set[str]:
    return {n.strip() for n in key(job, "needs").strip("[]").split(",") if n.strip()}


def steps(job: str) -> list[str]:
    """The job's steps, one text block each, in order."""
    parts = re.split(r"^      - ", job, flags=re.M)
    return parts[1:]


def publish_index(job: str) -> int:
    """Index of the step that runs a real `npm publish` (-1 if none)."""
    for i, step in enumerate(steps(job)):
        if "npm publish" in step and "--dry-run" not in step:
            return i
    return -1


def first_step_with(job: str, needle: str) -> int:
    for i, step in enumerate(steps(job)):
        if needle in step:
            return i
    return -1


def publishing_jobs(text: str) -> list[str]:
    return [name for name, job in jobs(text).items() if publish_index(job) >= 0]


def secret_references(text: str) -> list[str]:
    """Every secret or token reference in the uncommented text."""
    return SECRET.findall(uncommented(text))


def permissions(job: str) -> list[str] | None:
    """A job's permissions as stripped lines, None without a `permissions:` key."""
    match = re.search(r"^    permissions:[ \t]*(.*)$", job, re.M)
    if not match:
        return None
    if match.group(1).strip():
        return [match.group(1).strip()]
    body = block(job, re.compile(r"^    permissions:\s*$"), 4)
    return sorted(line.strip() for line in body.splitlines() if line.strip())


def permission_problems(text: str) -> list[str]:
    """Jobs whose permissions are not the allowed ones (publish: read + id-token,
    attach: contents write alone, pack: contents read stated)."""
    exact = {
        "publish": ["contents: read", "id-token: write"],
        "attach": ["contents: write"],
        "pack": ["contents: read"],
    }
    problems = []
    for name, job in jobs(text).items():
        got = permissions(job)
        if name in exact:
            if got != exact[name]:
                problems.append(name)
        elif got not in (None, ["contents: read"]):
            problems.append(name)
    return problems


def normalised(job: str) -> list[str]:
    """A copied job's lines without the copy's own changes: the `@<ref>` of
    `uses:`, `persist-credentials`, and a `with:` left empty by dropping it."""
    lines = [
        re.sub(r"(uses: [^@\s]+)@\S+", r"\1", line)
        for line in job.splitlines()
        if line.strip() and "persist-credentials:" not in line
    ]
    out = []
    for i, line in enumerate(lines):
        if line.strip() == "with:":
            nxt = lines[i + 1] if i + 1 < len(lines) else ""
            indent = len(line) - len(line.lstrip())
            if len(nxt) - len(nxt.lstrip()) <= indent:
                continue
        out.append(line)
    return out


def step_has_if(step: str) -> bool:
    return re.search(r"(?m)^(        )?if:", step) is not None


def run_script(step: str) -> str:
    """A step's `run:` script: the inline value, or a `|` block dedented."""
    lines = step.splitlines()
    for i, line in enumerate(lines):
        match = re.match(r"^(?:        )?run:[ \t]*(.*)$", line)
        if not match:
            continue
        if match.group(1) != "|":
            return match.group(1) + "\n"
        body = []
        for rest in lines[i + 1 :]:
            if rest.strip() and not rest.startswith("          "):
                break
            body.append(rest[10:])
        return "\n".join(body) + "\n"
    return ""


def run(script: str, cwd: str, env: dict[str, str]) -> int:
    """Exit code of `script` under Actions' shell for a `run:` with no
    `shell:` (`bash -e {0}`: no pipefail)."""
    shell = ["bash", "-e", "-c", script]
    full = {"PATH": os.environ["PATH"], **env}
    done = subprocess.run(shell, cwd=cwd, env=full, capture_output=True, check=False)
    return done.returncode


def action_index(job: str) -> int:
    """The job's one outward action: the real npm publish or the release."""
    index = publish_index(job)
    return index if index >= 0 else first_step_with(job, "gh release create")


class Helpers(unittest.TestCase):
    """The helpers on fixtures: what they must and must not count."""

    FIXTURE = (
        "on:\n  push:\n    tags: ['v*']\n"
        "jobs:\n"
        "  publish:\n"
        "    runs-on: ubuntu-latest\n"
        "    steps:\n"
        "      - uses: actions/checkout@v6\n"
        "      # - run: npm publish --provenance --access public\n"
        "      - run: npm ci # npm publish --provenance --access public\n"
    )

    def test_commented_out_publish_is_not_publishing(self) -> None:
        self.assertEqual(publishing_jobs(self.FIXTURE), [])

    def test_uncommented_publish_is_publishing(self) -> None:
        fixture = self.FIXTURE.replace("# - run: npm publish", "- run: npm publish")
        self.assertEqual(publishing_jobs(fixture), ["publish"])

    def test_trailing_comment_is_dropped(self) -> None:
        self.assertEqual(uncommented("a: b # c\n"), "a: b\n")

    def test_tag_pin_is_not_a_sha_pin(self) -> None:
        self.assertIsNone(SHA_PIN.match("actions/checkout@v6"))
        self.assertIsNotNone(SHA_PIN.match("actions/checkout@" + "a" * 40))

    def test_needs_reads_a_flow_list(self) -> None:
        self.assertEqual(needs("    needs: [a, b]\n"), {"a", "b"})

    def test_every_secret_form_is_found(self) -> None:
        for form in (
            "${{ secrets.NPM }}",
            "${{ secrets['NPM'] }}",
            "${{ toJSON(secrets) }}",
            "${{ github.token }}",
            "NPM_TOKEN",
            "npm_token",
            "Node_Auth_Token",
            "//registry.npmjs.org/:_authToken=x",
            "GITHUB_TOKEN",
        ):
            self.assertTrue(secret_references(f"      - run: echo {form}\n"), form)
        self.assertEqual(secret_references("      # run: echo ${{ secrets.X }}\n"), [])

    def test_with_left_empty_is_dropped(self) -> None:
        copy = (
            "      - uses: a/b@"
            + "0" * 40
            + "\n        with:\n          persist-credentials: false\n"
        )
        self.assertEqual(normalised(copy), normalised("      - uses: a/b@v6\n"))


class ReleaseWorkflow(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.raw = WORKFLOW.read_text(encoding="utf-8")
        cls.text = uncommented(cls.raw)
        cls.jobs = jobs(cls.raw)
        cls.publish = cls.jobs.get("publish", "")
        cls.dry_run = cls.jobs.get("dry-run", "")
        cls.attach = cls.jobs.get("attach", "")

    def test_one_job_publishes_and_it_is_publish(self) -> None:
        self.assertEqual(publishing_jobs(self.raw), ["publish"])

    def test_triggers_are_v_tags_and_dispatch_without_inputs(self) -> None:
        on = block(self.text, re.compile(r"^on:\s*$"), 0)
        self.assertRegex(on, r"(?m)^  push:\n    tags: \[\"v\*\"\]\n")
        self.assertNotIn("branches", on)
        self.assertRegex(on, r"(?m)^  workflow_dispatch:\s*$")
        self.assertNotIn("inputs", on)

    def test_publish_condition_is_a_v_tag_push_alone(self) -> None:
        self.assertEqual(key(self.publish, "if"), PUBLISH_IF)
        self.assertNotIn("inputs", self.publish)
        self.assertNotIn("workflow_dispatch", self.publish)

    def test_publish_needs_quality_gitleaks_and_build(self) -> None:
        self.assertEqual(needs(self.publish), {"quality", "gitleaks", "build"})
        self.assertEqual(needs(self.jobs["build"]), {"quality", "gitleaks"})

    def test_publish_ships_what_build_packed(self) -> None:
        build = self.jobs["build"]
        order = [
            first_step_with(build, s) for s in ("npm ci", "npm run build", "npm pack")
        ]
        self.assertTrue(all(i >= 0 for i in order) and order == sorted(order), order)
        self.assertIn("actions/upload-artifact@", build)
        self.assertRegex(build, r"(?m)^\s+name: package$")
        download = first_step_with(self.publish, "actions/download-artifact@")
        self.assertGreaterEqual(download, 0)
        self.assertRegex(steps(self.publish)[download], r"(?m)^\s+name: package$")
        self.assertLess(download, publish_index(self.publish))
        publish_step = steps(self.publish)[publish_index(self.publish)]
        self.assertIn("npm publish ./package/*.tgz", publish_step)
        for local in ("npm ci", "npm run build", "npm pack", "npm install", "tsc"):
            self.assertNotIn(local, self.publish)

    def test_version_script_runs_on_the_tag_before_publish_and_attach(self) -> None:
        for name in ("publish", "attach"):
            job = self.jobs[name]
            check = first_step_with(job, 'release_version.py "$GITHUB_REF_NAME"')
            self.assertGreaterEqual(check, 0, name)
            self.assertGreaterEqual(action_index(job), 0, name)
            self.assertLess(check, action_index(job), name)
            self.assertNotIn("continue-on-error", job, name)

    def test_tagged_commit_must_be_on_main_before_publish_and_attach(self) -> None:
        for name in ("publish", "attach"):
            job = self.jobs[name]
            check = first_step_with(
                job, 'git merge-base --is-ancestor "$GITHUB_SHA" origin/main'
            )
            self.assertGreaterEqual(check, 0, name)
            self.assertLess(check, action_index(job), name)
            self.assertRegex(steps(job)[0], r"(?m)^\s+fetch-depth: 0$", name)

    def test_trusted_publishing_with_provenance(self) -> None:
        self.assertEqual(key(self.publish, "environment"), "npm")
        step = steps(self.publish)[publish_index(self.publish)]
        self.assertIn("--provenance", step)
        self.assertIn("--access public", step)
        self.assertIn('node-version: "24.22.3"', self.publish)

    def test_only_attach_references_a_token_and_only_to_create(self) -> None:
        self.assertEqual(secret_references(self.raw), ["github.token"])
        for name, job in self.jobs.items():
            if name != "attach":
                self.assertEqual(secret_references(job), [], name)
        holders = [s for s in steps(self.attach) if secret_references(s)]
        self.assertEqual(len(holders), 1)
        self.assertIn("gh release create", holders[0])
        self.assertRegex(
            holders[0], r"(?m)^          GH_TOKEN: \$\{\{ github\.token \}\}$"
        )

    def test_permissions(self) -> None:
        top = block(self.text, re.compile(r"^permissions:\s*$"), 0)
        self.assertEqual(
            [line.strip() for line in top.splitlines() if line.strip()],
            ["contents: read"],
        )
        self.assertEqual(self.text.count("id-token: write"), 1)
        self.assertEqual(permission_problems(self.raw), [])

    def test_wider_job_permissions_are_found(self) -> None:
        build = self.raw.replace(
            "  build:\n    needs: [quality, gitleaks]\n",
            "  build:\n    needs: [quality, gitleaks]\n    permissions: write-all\n",
        )
        self.assertEqual(permission_problems(build), ["build"])
        publish = self.raw.replace(
            "      contents: read\n      id-token: write\n",
            "      contents: write\n      id-token: write\n",
        )
        self.assertEqual(permission_problems(publish), ["publish"])
        attach = self.raw.replace(
            "      contents: write\n", "      contents: write\n      id-token: write\n"
        )
        self.assertEqual(permission_problems(attach), ["attach"])
        pack = re.sub(
            r"(  pack:\n(?:    .*\n)*?)    permissions:\n      contents: read\n",
            r"\1",
            self.raw,
        )
        self.assertNotEqual(pack, self.raw)
        self.assertEqual(permission_problems(pack), ["pack"])

    def test_checkouts_take_the_triggering_commit(self) -> None:
        for name in ("build", "publish", "pack", "attach"):
            self.assertNotRegex(self.jobs[name], r"(?m)^\s+ref:", name)

    def test_checks_and_publish_steps_are_unconditional(self) -> None:
        for name in ("publish", "attach"):
            job = self.jobs[name]
            for needle in (
                "release_version.py",
                "git merge-base --is-ancestor",
                "sha256sum",
            ):
                index = first_step_with(job, needle)
                self.assertGreaterEqual(index, 0, (name, needle))
                self.assertFalse(step_has_if(steps(job)[index]), (name, needle))
            self.assertFalse(step_has_if(steps(job)[action_index(job)]), name)
        self.assertTrue(step_has_if("if: false\n        run: x\n"))
        self.assertTrue(step_has_if("run: x\n        if: false\n"))

    def test_dry_run_publishes_nothing_and_needs_nothing_secret(self) -> None:
        self.assertEqual(
            key(self.dry_run, "if"), "github.event_name == 'workflow_dispatch'"
        )
        self.assertEqual(needs(self.dry_run), {"quality", "gitleaks", "build"})
        publishes = [s for s in steps(self.dry_run) if "npm publish" in s]
        self.assertEqual(len(publishes), 1)
        self.assertIn("--dry-run", publishes[0])
        self.assertNotIn("--provenance", publishes[0])
        self.assertEqual(key(self.dry_run, "environment"), "")
        self.assertEqual(secret_references(self.dry_run), [])
        self.assertIsNone(permissions(self.dry_run))

    def test_every_uses_is_pinned_by_sha(self) -> None:
        uses = re.findall(r"uses:\s*(\S+)", self.text)
        self.assertTrue(uses)
        for ref in uses:
            self.assertRegex(ref, SHA_PIN)

    def test_copied_jobs_equal_quality_yml(self) -> None:
        quality = jobs(QUALITY.read_text(encoding="utf-8"))
        for ours, theirs in (("quality", "quality"), ("gitleaks", "checks")):
            self.assertEqual(
                normalised(self.jobs[ours]), normalised(quality[theirs]), ours
            )


class BundleAndHashes(unittest.TestCase):
    """T-094: the pack and attach jobs, and the SHA-256 each consumer rechecks."""

    # producer job, the file it hashes, consumer job, where the consumer finds it
    PAIRS = (
        ("build", "zanichelli-freshdesk-mcp-1.0.0.tgz", "publish", "package"),
        ("pack", "build/freshdesk-mcp.mcpb", "attach", "mcpb"),
    )

    @classmethod
    def setUpClass(cls) -> None:
        cls.raw = WORKFLOW.read_text(encoding="utf-8")
        cls.jobs = jobs(cls.raw)
        cls.pack = cls.jobs.get("pack", "")
        cls.attach = cls.jobs.get("attach", "")

    def hash_step(self, job: str) -> str:
        found = [s for s in steps(self.jobs[job]) if re.match(r"id: hash$", s, re.M)]
        self.assertEqual(len(found), 1, job)
        return found[0]

    def recheck_step(self, job: str) -> str:
        found = [s for s in steps(self.jobs[job]) if "sha256sum" in run_script(s)]
        self.assertEqual(len(found), 1, job)
        return found[0]

    def test_producers_give_the_hash_as_a_job_output(self) -> None:
        for producer, _, _, _ in self.PAIRS:
            job = self.jobs[producer]
            outputs = block(job, re.compile(r"^    outputs:\s*$"), 4)
            self.assertEqual(
                outputs.strip(), "sha256: ${{ steps.hash.outputs.sha256 }}", producer
            )
            index = steps(job).index(self.hash_step(producer))
            upload = first_step_with(job, "actions/upload-artifact@")
            self.assertGreaterEqual(upload, 0, producer)
            self.assertLess(index, upload, producer)

    def test_consumers_recheck_before_they_act(self) -> None:
        for producer, _, consumer, _ in self.PAIRS:
            job = self.jobs[consumer]
            step = self.recheck_step(consumer)
            self.assertRegex(
                step,
                rf"(?m)^          EXPECTED: \$\{{\{{ needs\.{producer}\.outputs\.sha256 \}}\}}$",
            )
            index = steps(job).index(step)
            download = first_step_with(job, "actions/download-artifact@")
            self.assertGreaterEqual(download, 0, consumer)
            self.assertLess(download, index, consumer)
            self.assertLess(index, action_index(job), consumer)

    def test_hash_round_trip_passes_and_every_mismatch_is_refused(self) -> None:
        for producer, path, consumer, folder in self.PAIRS:
            make = run_script(self.hash_step(producer))
            check = run_script(self.recheck_step(consumer))
            name = Path(path).name
            with tempfile.TemporaryDirectory() as tmp:
                out = Path(tmp, "github_output")
                src = Path(tmp, "src", path)
                src.parent.mkdir(parents=True)
                src.write_bytes(b"bundle bytes")
                code = run(make, str(Path(tmp, "src")), {"GITHUB_OUTPUT": str(out)})
                self.assertEqual(code, 0, producer)
                line = out.read_text().strip()
                self.assertRegex(line, r"^sha256=[0-9a-f]{64}$", producer)
                good = line.split("=", 1)[1]

                dst = Path(tmp, "dst", folder, name)
                dst.parent.mkdir(parents=True)
                cwd = str(Path(tmp, "dst"))
                dst.write_bytes(b"bundle bytes")
                self.assertEqual(run(check, cwd, {"EXPECTED": good}), 0, consumer)
                self.assertNotEqual(run(check, cwd, {"EXPECTED": ""}), 0, consumer)
                self.assertNotEqual(run(check, cwd, {"EXPECTED": "0" * 64}), 0)
                dst.write_bytes(b"bundle bytez")
                self.assertNotEqual(run(check, cwd, {"EXPECTED": good}), 0, consumer)
                dst.write_bytes(b"bundle bytes")
                extra = dst.with_name("other" + dst.suffix)
                extra.write_bytes(b"bundle bytes")
                self.assertNotEqual(run(check, cwd, {"EXPECTED": good}), 0, consumer)
                extra.unlink()
                dst.unlink()
                self.assertNotEqual(run(check, cwd, {"EXPECTED": good}), 0, consumer)

                if os.geteuid() != 0:  # root reads a mode-000 file
                    dst.write_bytes(b"bundle bytes")
                    dst.chmod(0)
                    self.assertNotEqual(run(check, cwd, {"EXPECTED": ""}), 0)
                    self.assertNotEqual(run(check, cwd, {"EXPECTED": good}), 0)
                    src.chmod(0)
                    out.write_text("")
                    code = run(make, str(Path(tmp, "src")), {"GITHUB_OUTPUT": str(out)})
                    self.assertNotEqual(code, 0, f"{producer} unreadable file")
                    self.assertEqual(out.read_text(), "", producer)
                    src.chmod(0o600)

                src.unlink()
                code = run(make, str(Path(tmp, "src")), {"GITHUB_OUTPUT": str(out)})
                self.assertNotEqual(code, 0, f"{producer} with no file")

    def test_pack_is_read_only_and_uploads_the_bundle(self) -> None:
        self.assertEqual(permissions(self.pack), ["contents: read"])
        self.assertEqual(needs(self.pack), {"quality", "gitleaks"})
        self.assertEqual(key(self.pack, "if"), "")
        self.assertEqual(key(self.pack, "environment"), "")
        self.assertRegex(steps(self.pack)[0], r"(?m)^\s+persist-credentials: false$")
        order = [
            first_step_with(self.pack, s)
            for s in ("npm ci", "make mcpb", "id: hash", "actions/upload-artifact@")
        ]
        self.assertTrue(all(i >= 0 for i in order) and order == sorted(order), order)
        upload = steps(self.pack)[order[-1]]
        self.assertRegex(upload, r"(?m)^\s+name: mcpb$")
        self.assertRegex(upload, r"(?m)^\s+path: build/freshdesk-mcp\.mcpb$")
        self.assertRegex(upload, r"(?m)^\s+if-no-files-found: error$")

    def test_attach_runs_on_a_tag_push_after_every_check(self) -> None:
        self.assertEqual(key(self.attach, "if"), PUBLISH_IF)
        self.assertEqual(needs(self.attach), {"quality", "gitleaks", "build", "pack"})
        self.assertEqual(key(self.attach, "environment"), "")
        self.assertRegex(steps(self.attach)[0], r"(?m)^\s+persist-credentials: false$")
        self.assertNotRegex(self.attach, r"\bnpm\b|\bnpx\b|setup-node")
        download = steps(self.attach)[
            first_step_with(self.attach, "actions/download-artifact@")
        ]
        self.assertRegex(download, r"(?m)^\s+name: mcpb$")
        actions = {
            ref.split("@")[0] for ref in re.findall(r"uses:\s*(\S+)", self.attach)
        }
        self.assertEqual(actions, {"actions/checkout", "actions/download-artifact"})

    def test_every_checkout_drops_its_credentials(self) -> None:
        for name, job in self.jobs.items():
            for step in steps(job):
                if "actions/checkout@" in step:
                    self.assertRegex(step, r"(?m)^\s+persist-credentials: false$", name)

    def test_no_run_script_interpolates_an_expression(self) -> None:
        for name, job in self.jobs.items():
            for step in steps(job):
                self.assertNotIn("${{", run_script(step), name)

    def test_the_one_gh_command_is_release_create_with_verify_tag(self) -> None:
        calls = []
        for job in self.jobs.values():
            for step in steps(job):
                calls += re.findall(r"(?m)(?:^|[;&|(]\s*)(gh\s.*)$", run_script(step))
        self.assertEqual(len(calls), 1, calls)
        self.assertTrue(
            calls[0].startswith('gh release create "$GITHUB_REF_NAME" --verify-tag '),
            calls[0],
        )
        step = steps(self.attach)[action_index(self.attach)]
        self.assertIn("mcpb/freshdesk-mcp.mcpb", run_script(step))
        self.assertIn("$SHA256", run_script(step))
        self.assertRegex(
            step, r"(?m)^          SHA256: \$\{\{ needs\.pack\.outputs\.sha256 \}\}$"
        )

    def test_run_script_reads_both_forms(self) -> None:
        self.assertEqual(run_script("name: x\n        run: echo a\n"), "echo a\n")
        block_step = "name: x\n        run: |\n          a\n\n          b\n"
        self.assertEqual(run_script(block_step), "a\n\nb\n")


class PackageMetadata(unittest.TestCase):
    def test_package_json(self) -> None:
        pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
        self.assertEqual(
            pkg["repository"]["url"],
            "https://github.com/ZanichelliEditore/freshdesk-mcp",
        )
        self.assertEqual(pkg["license"], "MIT")
        self.assertNotIn("private", pkg)
        # A publish from outside Actions then fails: no OIDC token to sign with.
        self.assertIs(pkg["publishConfig"]["provenance"], True)

    def test_license_is_mit_with_the_holder(self) -> None:
        text = (ROOT / "LICENSE").read_text(encoding="utf-8")
        self.assertTrue(text.startswith("MIT License\n"))
        self.assertRegex(text, r"Copyright \(c\) \d{4} Zanichelli Editore S\.p\.A\.\n")
        self.assertIn(
            "Permission is hereby granted, free of charge, to any person obtaining a copy",
            text,
        )
        self.assertIn(
            'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND', text
        )

    def test_readme_states_the_version_policy(self) -> None:
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("**Version policy:** 0.x until milestone M4, then 1.0.0.", readme)

    def test_changelog_started(self) -> None:
        changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
        self.assertRegex(changelog, r"(?m)^## 0\.1\.0")


if __name__ == "__main__":
    unittest.main()
