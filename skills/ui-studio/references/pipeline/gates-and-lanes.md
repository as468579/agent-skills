# Adaptive Lanes, Gates & Termination Rules

## 1. Change-Mode Adaptive Lanes

Select the lane by **Change Mode** (never by file count alone, since 2 files can still be a full-page redesign):

| Lane | When to Use | Stages Run | Human Gates |
| :--- | :--- | :--- | :--- |
| **`fix`** | Localized bug fix, copy fix, or targeted visual defect preserving existing structure. | Preflight -> Micro-contract (1-3 items) -> `ui-build` -> G2 -> `ui-verify` -> G3 -> Finalize (skips full `ui-spec` & `ui-critic`). | H1 skipped; H2 non-blocking summary (blocking if degraded to `T1-static-only`). |
| **`refine` / `feature`** | Extending an existing design system, adding a section/view, or refining layout while preserving brand identity. | Preflight + G0 baseline shot -> `ui-spec` (+ visual concept/option preview images) -> G1 -> `ui-build` -> G2 -> `ui-verify` -> G3 -> `ui-critic` (pairwise diff) -> G4 -> Finalize. | **H1 blocking with actual visual preview image(s)** before coding (never text/ASCII alone); H2 non-blocking visual digest (blocking if `T1-static-only` or `blocked:auth`). |
| **`redesign`** | New visual world, greenfield product, `Experience` surface, or structural page replacement. | Full pipeline including `ui-spec` (+ visual concept/option preview images), G0-G4, `ui-verify`, `ui-critic`, Finalize. | **H1 blocking with actual visual preview image(s)** before coding; **H2 blocking** (visual sign-off). |

## 2. Deterministic Automated Gates

All automated gates are evaluated by `scripts/run.mjs gate`, never by LLM self-declaration:

- **G0 (Preflight)**:
  - Verifies `.ui-studio/profile/` hash freshness against lockfile/config files.
  - Records baseline typecheck/lint error counts so brownfield repos only fail on **new** errors.
  - Probes available browser tier (`T2-mcp`, `T2-playwright`, `T1.5-dom-test`, `T1-static-only`) up front.
  - Captures pre-build baseline screenshots for `refine`/`feature` when Tier 2 is available.
- **G1 (Contract Validity)**:
  - Parses the fenced ` ```json ui-contract ``` ` block inside `01-spec.md` with `JSON.parse()`.
  - Requires valid `surface_mode`, `change_mode`, non-empty `scope_globs`, `1..15` `acceptance[]` items with `verify_by in {static, dom, render, critic, human}`, and explicit `trigger` for every entry in `states[]`.
- **G2 (Build Hygiene & Scope Lock)**:
  - Runs configured `typecheck` and `lint` (saving slow full `build` for `finalize` during iterations unless fast/requested).
  - Fails if new errors exceed preflight baseline (`delta > 0`).
  - Checks touched files (`git status --porcelain` or file manifest) against `scope_globs`; fails immediately on out-of-scope edits.
- **G3 (Objective Verification Hard Gate)**:
  - Confirms `03-verify.json` `tree_hash` matches current workspace hash (prevents stale reports).
  - Requires `counts.P0 === 0 && counts.P1 === 0`.
  - Confirms every `verify_by in {static, dom, render}` acceptance criterion has a recorded status (`pass` or explicit `blocked` escalation).
  - Rejects any `blocked:auth` redirect pretending to pass.
- **G4 (Independent Critic Gate)**:
  - Requires `04-critique.json` `blocking_findings.length === 0`.
  - Auto-pass requires critic isolation `L1` (fresh subagent) or `L2` (isolated process). `L0` (same-context lock-critique) is advisory only and escalates to blocking H2.

## 3. Human Gates

- **H1 (Spec & Visual Concept Approval)**: Always present **actual generated visual preview image(s)** (`concepts/*.png`) alongside `01-spec.md` for initial concept confirmation and every UI option comparison. Plain-text or ASCII-only UI presentation to the user is strictly forbidden; wait for explicit visual approval before `ui-build` touches product code (or stop with `BLOCKED(visual-preview-unavailable)` if no image/rendering tool exists).
- **H2 (Delivery Review)**: Present `handoff.md` with achieved tier, <=6 keyframe/pairwise screenshots, unresolved `P2/P3` notes, and any `blocked:auth` or `T1-static-only` warnings.
- **H3 (Rule Admission)**: Present proposed additions/removals to `.ui-studio/profile/checks.json` or `learned-rules.md`; write only approved items.

## 4. Terminal Run Statuses

Every run must end in exactly one of four statuses recorded in `run.json`:

1. **`PASS`**: All required gates passed at target verification tier (`T2` for new screens/redesigns; `T2` or `T1.5` for refinements) with zero open P0/P1/critic blockers.
2. **`PASS-WITH-NOTES`**: All objective gates passed, with non-blocking `P2/P3` notes, `env:font-missing`, or user-accepted H2 sign-off on a downgraded tier.
3. **`ESCALATE`**: Retry budget exhausted, regression rollback triggered, or oscillation detected. Accompanied by `escalation.md` listing remaining findings, attempted fixes, and concrete human choices.
4. **`BLOCKED(env)`**: Unrecoverable environment blocker (missing dependencies, dev server cannot boot, or required auth wall with no story/storageState). Never fake a pass.
