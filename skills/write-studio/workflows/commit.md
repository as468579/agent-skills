# Workflow: `commit` (Generic Git Commit Message Authoring)

Draft or refine a clear, concrete Git commit message directly in the current
session. Purely generic—never run multi-model review panels for commit messages.

## Procedure

1. **Inspect Repo Conventions & Diff First**:
   - Read the last 10 commits (`git log -n 10 --oneline` or `--format=medium`) to match the repository's existing prefix, casing, and trailer conventions.
   - Inspect the staged diff (`git diff --cached`, or working diff if nothing is staged yet) so every statement reflects actual code changes.
   - Read `references/unslop-core.md` and apply its English clarity principles and 6-category invariance lock.
2. **Draft at the Component & Behavior Level**:
   - Write in concise, concrete **English**.
   - Explain *what component/behavior changed and why*—do **not** dump a mechanical file-by-file inventory (`Updated foo.ts, updated bar.ts...`).
   - **Subject line**: Short imperative mood (e.g., `Fix refresh token clock-skew handling`), no trailing period, and **no parenthetical asides**.
   - **Single body format**: Choose **either** short paragraph(s) **or** a concise bullet list—never mix prose paragraphs followed by a bullet list in the same commit body. Omit the body entirely when the subject line already tells the whole story cleanly.
3. **Preserve Invariants & Trailers**:
   - Keep exact bug/issue IDs, exact commands or flags, numbers/thresholds, and **only tests actually executed** (never invent or imply unrun test suites).
   - Preserve all existing trailers verbatim (`Co-authored-by:`, `Signed-off-by:`, `Fixes:`, `Refs:`, etc.).
4. **Scoped Revision Rule**:
   - When revising an existing commit message and the user asks to change only one specific paragraph or section (or only wrap lines without changing wording), modify **only** the requested region and leave everything else verbatim.
5. **Draft-First Confirmation Gate**:
   - Present the proposed commit message as a draft first and wait for user confirmation before running `git commit` (unless the user explicitly instructed committing immediately without a draft gate).
