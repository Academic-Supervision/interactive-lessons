#!/usr/bin/env python3
"""Windows-safe launcher for `.agents/skills/video-explainer/scripts/*.py`.

Leaves the upstream `.agents/skills/video-explainer/` directory untouched while
providing native Windows compatibility:
  1. Re-execs with `-X utf8` when launched without UTF-8 mode so skill scripts
     never hit `cp1252` decoding/encoding errors on Unicode text.
  2. Ensures `NODE_OPTIONS` includes `--use-system-ca` so Node v24 TLS fetches
     (HyperFrames CLI, Chrome download, Parakeet CDN) trust the Windows root CA.
  3. Patches `common.hf_cmd` in memory to run the cached `hyperframes.mjs`
     directly via `node.exe` (looking in `%LOCALAPPDATA%\\npm-cache\\_npx` and
     `~/.npm/_npx`), falling back to `npx.cmd` instead of bare `npx`.
"""

import glob
import json
import os
import runpy
import shutil
import subprocess
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILL_SCRIPTS = os.path.join(REPO_ROOT, ".agents", "skills", "video-explainer", "scripts")

COMMANDS = {
    "narrate": "narrate.py",
    "build": "build.py",
    "render": "render.py",
    "qa": "qa.py",
    "review": "review.py",
    "review_page": "review_page.py",
    "capture": "capture.py",
    "generate": "generate.py",
    "media": "media.py",
    "sfx": "sfx.py",
    "blender_export": "blender_export.py",
}


def _ensure_utf8_and_env():
    os.environ["PYTHONUTF8"] = "1"
    os.environ.setdefault("NO_UPDATE_NOTIFIER", "1")
    os.environ.setdefault("npm_config_update_notifier", "false")
    node_opts = os.environ.get("NODE_OPTIONS", "").strip()
    if "--use-system-ca" not in node_opts.split():
        os.environ["NODE_OPTIONS"] = f"{node_opts} --use-system-ca".strip()

    if not getattr(sys.flags, "utf8_mode", 0):
        rc = subprocess.call([sys.executable, "-X", "utf8", os.path.abspath(__file__), *sys.argv[1:]])
        sys.exit(rc)


def _find_cached_hyperframes(version):
    roots = []
    local_app = os.environ.get("LOCALAPPDATA")
    if local_app:
        roots.append(os.path.join(local_app, "npm-cache", "_npx", "*", "node_modules", "hyperframes", "package.json"))
    roots.append(os.path.expanduser("~/.npm/_npx/*/node_modules/hyperframes/package.json"))

    node_bin = shutil.which("node")
    for pattern in roots:
        for pkg in glob.glob(pattern):
            try:
                with open(pkg, encoding="utf-8") as fh:
                    if json.load(fh).get("version") != version:
                        continue
                mjs = os.path.join(os.path.dirname(pkg), "bin", "hyperframes.mjs")
                if node_bin and os.path.isfile(mjs):
                    return [node_bin, mjs]
                cand = os.path.join(os.path.dirname(os.path.dirname(pkg)), ".bin", "hyperframes.cmd" if os.name == "nt" else "hyperframes")
                if os.path.isfile(cand):
                    return [cand]
            except OSError:
                continue
    return None


def _patch_common():
    if SKILL_SCRIPTS not in sys.path:
        sys.path.insert(0, SKILL_SCRIPTS)
    import common

    cached = _find_cached_hyperframes(common.HF_VERSION)
    npx_bin = shutil.which("npx.cmd") or shutil.which("npx") or "npx"

    def _win_hf_cmd(*args):
        base = cached if cached is not None else [npx_bin, "-y", common.HF]
        extra = []
        if args and args[0] == "snapshot" and not any(str(a).startswith("--timeout") for a in args):
            extra = ["--timeout=90000"]
        return [*base, *args, *extra]

    common.hf_cmd = _win_hf_cmd
    common._HF_BIN = cached[0] if cached else ""
    return common


def _usage():
    cmds = ", ".join([*COMMANDS.keys(), "hf", "doctor"])
    print(f"Usage: python {os.path.relpath(__file__, REPO_ROOT)} <command> [args...]")
    print(f"Commands: {cmds}")


def main():
    _ensure_utf8_and_env()
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        _usage()
        sys.exit(0 if len(sys.argv) >= 2 else 2)

    cmd = sys.argv[1]
    rest = sys.argv[2:]
    common = _patch_common()

    if cmd == "hf":
        rc = subprocess.call(common.hf_cmd(*rest), env=common.hf_env())
        sys.exit(rc)

    if cmd == "doctor":
        rc = subprocess.call(common.hf_cmd("doctor", *rest), env=common.hf_env())
        sys.exit(rc)

    if cmd not in COMMANDS:
        print(f"Unknown command: {cmd}", file=sys.stderr)
        _usage()
        sys.exit(2)

    target = os.path.join(SKILL_SCRIPTS, COMMANDS[cmd])
    if not os.path.isfile(target):
        print(f"Skill script not found: {target}", file=sys.stderr)
        sys.exit(1)

    sys.argv = [target, *rest]
    runpy.run_path(target, run_name="__main__")


if __name__ == "__main__":
    main()
