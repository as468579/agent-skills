#!/usr/bin/env python3
"""Validate tracked and untracked skills under skills/*/ (Python stdlib only)."""

from __future__ import annotations

import pathlib
import re
import subprocess
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
SKILLS_ROOT = (REPO_ROOT / "skills").resolve()
MAX_SKILL_LINES = 500
MAX_DESCRIPTION_LEN = 1024

FENCE_RE = re.compile(r"^\s*(`{3,}|~{3,})")
MD_LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)\r\n]+)\)")
URL_RE = re.compile(r"https?://\S+")
SCHEME_RE = re.compile(r"^[A-Za-z][A-Za-z0-9+.-]*:")
CROSS_REPO_RE = re.compile(
    r"(?<![A-Za-z0-9_./-])skills/([a-z0-9-]+)/([A-Za-z0-9_./-]+)"
)
CROSS_SIBLING_RE = re.compile(
    r"(?<![A-Za-z0-9_./-])([a-z0-9-]+)/(SKILL\.md|(?:references|workflows|scripts)/[A-Za-z0-9_./-]+)"
)


def rel_posix(path: pathlib.Path) -> str:
    try:
        return path.resolve().relative_to(REPO_ROOT).as_posix()
    except ValueError:
        return path.as_posix()


def git_ignored_paths(paths: list[pathlib.Path]) -> set[pathlib.Path]:
    if not paths:
        return set()
    rel_list = [rel_posix(p) for p in paths]
    try:
        proc = subprocess.run(
            ["git", "check-ignore", "--stdin"],
            input="\n".join(rel_list) + "\n",
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
    except OSError:
        return set()
    if proc.returncode not in (0, 1):
        return set()
    return {(REPO_ROOT / line.strip()).resolve() for line in proc.stdout.splitlines() if line.strip()}


def parse_yaml_scalar(raw: str) -> tuple[str | None, str | None]:
    val = raw.strip()
    if not val:
        return "", None
    if val[0] == '"':
        if len(val) < 2 or not val.endswith('"'):
            return None, "unterminated double-quoted string"
        inner = val[1:-1]
        out: list[str] = []
        i = 0
        while i < len(inner):
            ch = inner[i]
            if ch == "\\" and i + 1 < len(inner):
                nxt = inner[i + 1]
                escapes = {"n": "\n", "t": "\t", "r": "\r", '"': '"', "\\": "\\"}
                out.append(escapes.get(nxt, nxt))
                i += 2
            elif ch == '"':
                return None, "unescaped double quote inside double-quoted string"
            else:
                out.append(ch)
                i += 1
        return "".join(out), None
    if val[0] == "'":
        if len(val) < 2 or not val.endswith("'"):
            return None, "unterminated single-quoted string"
        return val[1:-1].replace("''", "'"), None
    # Strip trailing inline comment preceded by whitespace.
    val = re.sub(r"\s+#.*$", "", val).strip()
    return val, None


def fold_block_lines(lines: list[str], style: str) -> str:
    if not lines:
        return ""
    non_empty = [ln for ln in lines if ln.strip()]
    indent = min((len(ln) - len(ln.lstrip(" ")) for ln in non_empty), default=0)
    stripped = [ln[indent:] if len(ln) >= indent else "" for ln in lines]

    if style.startswith("|"):
        body = "\n".join(stripped)
    else:
        paragraphs: list[str] = []
        buf: list[str] = []
        for ln in stripped:
            if not ln.strip():
                if buf:
                    paragraphs.append(" ".join(buf))
                    buf = []
                else:
                    paragraphs.append("")
            else:
                buf.append(ln.strip())
        if buf:
            paragraphs.append(" ".join(buf))
        body = "\n".join(paragraphs)

    if style.endswith("-"):
        return body.rstrip("\n")
    if style.endswith("+"):
        return body + "\n"
    return body.rstrip("\n") + "\n"


def parse_frontmatter(text: str) -> tuple[dict[str, str] | None, str | None]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return None, "missing opening YAML frontmatter delimiter '---' on line 1"
    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        return None, "missing closing YAML frontmatter delimiter '---'"

    fm_lines = lines[1:end_idx]
    data: dict[str, str] = {}
    i = 0
    while i < len(fm_lines):
        line = fm_lines[i]
        if not line.strip() or line.lstrip().startswith("#"):
            i += 1
            continue
        if line[0] in (" ", "\t"):
            return None, f"unexpected indentation in frontmatter line {i + 2}"
        if ":" not in line:
            return None, f"malformed YAML mapping in frontmatter line {i + 2}"
        key, rest = line.split(":", 1)
        key = key.strip()
        if not key or not re.match(r"^[A-Za-z0-9_-]+$", key):
            return None, f"invalid YAML key {key!r} on line {i + 2}"
        if key in data:
            return None, f"duplicate YAML key {key!r} on line {i + 2}"
        rest_stripped = rest.strip()
        if rest_stripped in (">", ">-", ">+", "|", "|-", "|+"):
            block: list[str] = []
            i += 1
            while i < len(fm_lines):
                nxt = fm_lines[i]
                if nxt == "" or nxt.startswith(" ") or nxt.startswith("\t"):
                    block.append(nxt)
                    i += 1
                else:
                    break
            data[key] = fold_block_lines(block, rest_stripped)
            continue
        val, err = parse_yaml_scalar(rest)
        if err is not None:
            return None, f"frontmatter line {i + 2} ({key}): {err}"
        data[key] = val or ""
        i += 1
    return data, None


def iter_non_fenced_lines(text: str):
    in_fence = False
    fence_char = ""
    fence_len = 0
    for lineno, line in enumerate(text.splitlines(), 1):
        m = FENCE_RE.match(line)
        if m:
            marker = m.group(1)
            if not in_fence:
                in_fence = True
                fence_char = marker[0]
                fence_len = len(marker)
                continue
            if marker[0] == fence_char and len(marker) >= fence_len and line.strip() == marker:
                in_fence = False
                continue
        if not in_fence:
            yield lineno, line


def validate_markdown_file(
    md_path: pathlib.Path,
    skill_dir: pathlib.Path,
    errors: list[str],
) -> None:
    rel_file = rel_posix(md_path)
    text = md_path.read_text(encoding="utf-8")

    for lineno, line in iter_non_fenced_lines(text):
        # 1. Relative Markdown links
        for match in MD_LINK_RE.finditer(line):
            raw_target = match.group(1).strip()
            if not raw_target:
                continue
            if raw_target.startswith("<") and ">" in raw_target:
                target = raw_target[1 : raw_target.index(">")].strip()
            else:
                target = raw_target.split()[0]
            if not target or target.startswith("#") or SCHEME_RE.match(target):
                continue
            path_part = target.split("#", 1)[0].split("?", 1)[0]
            if not path_part:
                continue
            resolved = (md_path.parent / path_part).resolve()
            if not resolved.is_relative_to(skill_dir):
                errors.append(
                    f"{rel_file}:{lineno}: relative link escapes skill folder: {raw_target}"
                )
            elif not resolved.exists():
                errors.append(
                    f"{rel_file}:{lineno}: broken relative link: {raw_target}"
                )

        # 2. Cross-skill path references
        scrubbed = URL_RE.sub("", line)
        seen_spans: list[tuple[int, int]] = []
        for regex in (CROSS_REPO_RE, CROSS_SIBLING_RE):
            for m in regex.finditer(scrubbed):
                span = m.span()
                if any(s <= span[0] and span[1] <= e for s, e in seen_spans):
                    continue
                seen_spans.append(span)
                ref_skill, ref_rel = m.group(1), m.group(2).rstrip(".,;:)'\"`]")
                if any(ch in ref_rel for ch in "*<>"):
                    continue
                target = (SKILLS_ROOT / ref_skill / ref_rel).resolve()
                if not target.is_relative_to(SKILLS_ROOT) or not target.exists():
                    errors.append(
                        f"{rel_file}:{lineno}: broken cross-skill reference: {m.group(0)}"
                    )


def validate_repo() -> int:
    if not SKILLS_ROOT.is_dir():
        print(f"ERROR: skills directory not found: {SKILLS_ROOT}", file=sys.stderr)
        return 1

    candidate_dirs = sorted(
        p.resolve() for p in SKILLS_ROOT.iterdir() if p.is_dir() and not p.name.startswith(".")
    )
    ignored_dirs = git_ignored_paths(candidate_dirs)
    skill_dirs = [d for d in candidate_dirs if d not in ignored_dirs]

    errors: list[str] = []
    for skill_dir in skill_dirs:
        skill_md = skill_dir / "SKILL.md"
        if not skill_md.is_file():
            errors.append(f"{rel_posix(skill_dir)}: missing SKILL.md")
            continue

        text = skill_md.read_text(encoding="utf-8")
        line_count = len(text.splitlines())
        if line_count >= MAX_SKILL_LINES:
            errors.append(
                f"{rel_posix(skill_md)}: {line_count} lines (must be < {MAX_SKILL_LINES})"
            )

        fm, fm_err = parse_frontmatter(text)
        if fm_err is not None or fm is None:
            errors.append(f"{rel_posix(skill_md)}: invalid frontmatter: {fm_err}")
        else:
            name = fm.get("name", "").strip()
            if not name:
                errors.append(f"{rel_posix(skill_md)}: missing frontmatter 'name'")
            elif name != skill_dir.name:
                errors.append(
                    f"{rel_posix(skill_md)}: frontmatter name {name!r} != folder name {skill_dir.name!r}"
                )

            desc = fm.get("description", "").strip()
            if not desc:
                errors.append(f"{rel_posix(skill_md)}: missing frontmatter 'description'")
            else:
                if len(desc) > MAX_DESCRIPTION_LEN:
                    errors.append(
                        f"{rel_posix(skill_md)}: description length {len(desc)} > {MAX_DESCRIPTION_LEN}"
                    )
                if "<" in desc or ">" in desc:
                    errors.append(
                        f"{rel_posix(skill_md)}: description must not contain '<' or '>'"
                    )

        md_files = sorted(p.resolve() for p in skill_dir.rglob("*.md") if p.is_file())
        ignored_files = git_ignored_paths(md_files)
        for md_file in md_files:
            if md_file in ignored_files:
                continue
            validate_markdown_file(md_file, skill_dir, errors)

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        print(
            f"Validation failed: {len(errors)} error(s) across {len(skill_dirs)} skill(s).",
            file=sys.stderr,
        )
        return 1

    print(f"OK: Validated {len(skill_dirs)} skill(s) (0 errors).")
    return 0


if __name__ == "__main__":
    sys.exit(validate_repo())
