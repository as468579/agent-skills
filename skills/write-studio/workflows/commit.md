# Workflow: `commit` (Generic Git Commit Message Authoring)

Draft or refine a clear, concrete Git commit message directly in the current
session. Purely generic—never run multi-model review panels for commit messages.

## Format Source Precedence

Resolve commit formatting conventions in strict order:

1. **Explicit user request for this turn**
2. **`references/local-adapter.md`** (`commit_format_override`, if present — e.g., Conventional Commits prefixes or ticket-ID rules)
3. **Last 10 commits** (`git log -n 10`) in the active repository
4. **Built-in defaults** below

Never let formatting rules override VCS/tool safety or the 6-category
invariance lock (`references/unslop-core.md` Section 3).

## Procedure

1. **Inspect Repo Conventions & Diff First**:
   - Read the last 10 commits (`git log -n 10 --oneline` or `--format=medium`) to match the repository's existing prefix, casing, and trailer conventions (use whatever history exists if fewer than 10 commits exist).
   - Inspect the staged diff (`git diff --cached`, or working diff if nothing is staged yet) so every statement reflects actual code changes.
   - Apply `references/unslop-core.md` English clarity principles and 6-category invariance lock.
2. **Draft at the Component & Behavior Level**:
   - Write in concise, concrete **English**.
   - Explain *what component/behavior changed and why*—do **not** dump a mechanical file-by-file inventory (`Updated foo.ts, updated bar.ts...`).
   - **Subject line** *(built-in default unless overridden by higher precedence)*: Short imperative mood (e.g., `Fix refresh token clock-skew handling`), no trailing period, and **no parenthetical asides**.
   - **Single body format**: Choose **either** short paragraph(s) **or** a concise bullet list—never mix prose paragraphs followed by a bullet list in the same commit body. Omit the body entirely when the subject line already tells the whole story cleanly.
3. **Preserve Invariants & Trailers**:
   - Keep exact bug/issue IDs, exact commands or flags, numbers/thresholds, and **only tests actually executed** (never invent or imply unrun test suites).
   - Preserve all existing trailers verbatim (`Co-authored-by:`, `Signed-off-by:`, `Fixes:`, `Refs:`, etc.).
4. **Scoped Revision Rule**:
   - When revising an existing commit message and the user asks to change only one specific paragraph or section (or only wrap lines without changing wording), modify **only** the requested region and leave everything else verbatim.
5. **Draft-Only Confirmation Gate**:
   - Present the proposed commit message as a draft first and wait for user confirmation before any VCS commit runs via the host tool (do not auto-run `git commit` unless the user explicitly instructed committing immediately without a draft gate).
   - If the staged/working changes or commit message change after the user's confirmation, present the updated draft and re-confirm before committing.
