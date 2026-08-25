#!/usr/bin/env python3
"""LP-003 suite check and quick validation for the ten Enact SDLC skills."""

import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path, PurePosixPath

import yaml


HERE = Path(__file__).resolve().parent
BASELINE_SHA = "e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a"
CANDIDATE_SHA = "8ddd45fff9429f6eedc9e011170e06d993df44cf2afdf366c4895b230f541aa6"
SKILLS = {
    "sdlc-build": "38faef16-6896-4665-b668-cbdef39aa2d7",
    "sdlc-contract": "51c52ee4-9e0f-4b59-bd70-31821334cd17",
    "sdlc-core": "649a5ba1-0eff-4d11-a857-791107b2fcc3",
    "sdlc-explore": "10ba7922-ff69-4c94-bf83-fb5a0ad54c03",
    "sdlc-intake": "371299fe-65ae-484b-b8be-78e85e889ca1",
    "sdlc-learn": "9e522924-ac25-4b8d-aff2-7e0ff27de22b",
    "sdlc-operate": "ce34b98e-d2c9-4ecf-9178-957a906c0c21",
    "sdlc-orchestrator": "a602a3bd-e549-41e7-814b-ec2839ddb34f",
    "sdlc-qa": "8bf90485-f5bf-4bc2-ad7e-c02b4a83a4c3",
    "sdlc-release": "5d5f8a74-86ca-4e1a-89e1-910234397a2a",
}
PATH_REF = re.compile(
    r"(?P<prefix>\.\./sdlc-[a-z-]+/)?"
    r"(?P<path>(?:references|templates|scripts)/[A-Za-z0-9_./-]+\.(?:md|yaml|yml|py))"
)


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_skill(skill_id):
    proc = subprocess.run(
        ["enact", "skill", "get", skill_id, "--output", "json"],
        text=True,
        capture_output=True,
    )
    if proc.returncode:
        raise RuntimeError(proc.stderr or proc.stdout)
    return json.loads(proc.stdout)


def frontmatter(content):
    match = re.match(r"^---\n(.*?)\n---\n", content, re.DOTALL)
    if not match:
        raise ValueError("missing YAML frontmatter")
    return yaml.safe_load(match.group(1)) or {}


def referenced_paths(skill_name, content):
    refs = []
    for match in PATH_REF.finditer(content):
        prefix = match.group("prefix")
        target_skill = PurePosixPath(prefix).parts[1] if prefix else skill_name
        refs.append((target_skill, match.group("path")))
    return sorted(set(refs))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--candidate", type=Path)
    parser.add_argument("--published", action="store_true")
    parser.add_argument("--materialize", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    packages = {name: load_skill(skill_id) for name, skill_id in SKILLS.items()}
    files = {
        name: {item["path"]: item["content"] for item in package.get("files", [])}
        for name, package in packages.items()
    }
    installed_core = files["sdlc-core"]["scripts/render_review.py"]
    if args.published:
        candidate = installed_core
        if args.materialize:
            args.materialize.write_text(candidate, encoding="utf-8")
    else:
        if args.candidate is None:
            parser.error("--candidate is required unless --published is set")
        candidate = args.candidate.read_text(encoding="utf-8")
    files["sdlc-core"]["scripts/render_review.py"] = candidate

    quick = []
    for name in sorted(SKILLS):
        package = packages[name]
        checks = []
        try:
            fm = frontmatter(package["content"])
            checks.append({"name": "frontmatter", "pass": fm.get("name") == name
                           and bool(fm.get("description"))})
        except (ValueError, yaml.YAMLError):
            checks.append({"name": "frontmatter", "pass": False})

        missing = []
        for target, path in referenced_paths(name, package["content"]):
            exists = target in files and path in files[target]
            if not exists and target == name:
                exists = path in files["sdlc-core"]
            if not exists:
                missing.append(f"{target}/{path}")
        checks.append({"name": "referenced paths", "pass": not missing, "missing": missing})

        compile_errors = []
        for path, source in files[name].items():
            if path.endswith(".py"):
                try:
                    compile(source, f"{name}/{path}", "exec")
                except SyntaxError as exc:
                    compile_errors.append(f"{path}:{exc.lineno}:{exc.msg}")
        checks.append({"name": "python compile", "pass": not compile_errors,
                       "errors": compile_errors})
        quick.append({"skill": name, "pass": all(check["pass"] for check in checks),
                      "checks": checks})

    baseline_bytes = installed_core.encode("utf-8")
    candidate_bytes = candidate.encode("utf-8")
    if args.published:
        suite_checks = [
            {"name": "ten exact SDLC skills loaded", "pass": len(packages) == 10},
            {"name": "published candidate hash", "pass":
             hashlib.sha256(candidate_bytes).hexdigest() == CANDIDATE_SHA},
            {"name": "renderer target exists", "pass":
             "scripts/render_review.py" in files["sdlc-core"]},
            {"name": "minimal conditional removal", "pass":
             "    if not concerns:\n        for result in regression_non_pass:" not in candidate
             and candidate.count("    for result in regression_non_pass:") == 1},
            {"name": "all quick validations pass", "pass": all(item["pass"] for item in quick)},
        ]
    else:
        suite_checks = [
            {"name": "ten exact SDLC skills loaded", "pass": len(packages) == 10},
            {"name": "published baseline hash", "pass": hashlib.sha256(baseline_bytes).hexdigest() == BASELINE_SHA},
            {"name": "candidate differs from baseline", "pass": candidate_bytes != baseline_bytes},
            {"name": "minimal conditional removal", "pass":
             "    if not concerns:\n        for result in regression_non_pass:" in installed_core
             and "    if not concerns:\n        for result in regression_non_pass:" not in candidate
             and candidate.count("    for result in regression_non_pass:") == 1},
            {"name": "all quick validations pass", "pass": all(item["pass"] for item in quick)},
        ]
    payload = {
        "suite_check": {"passed": sum(check["pass"] for check in suite_checks),
                        "total": len(suite_checks), "checks": suite_checks},
        "quick_validation": {"passed": sum(item["pass"] for item in quick),
                             "total": len(quick), "skills": quick},
        "baseline_sha256": hashlib.sha256(baseline_bytes).hexdigest(),
        "candidate_sha256": hashlib.sha256(candidate_bytes).hexdigest(),
        "published": args.published,
    }
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload, ensure_ascii=False, indent=2))
    raise SystemExit(0 if all(check["pass"] for check in suite_checks) else 1)


if __name__ == "__main__":
    main()
