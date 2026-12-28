# Pairwise Before/After Comparison & L0 Lock-Critique Fallback

## 1. Pairwise Before/After Protocol (`refine` & `feature`)

Absolute aesthetic scoring varies widely across runs; comparing **Before (G0 baseline)** vs **After (post-build)** screenshots side by side drastically improves signal:

1. Pair matching viewports (`1280-default` before vs after; `375-default` before vs after).
2. Answer three concrete questions before opening any rubric item:
   - **Preservation Check**: Did any surrounding header, sidebar, footer, or untouched sibling component shift, clip, or change color unexpectedly? (Any unintended regression -> Blocking `C-08`.)
   - **Improvement Check**: Is the intended change in `01-spec.md` visibly clearer, cleaner, and better aligned than the G0 baseline?
   - **Theme Parity Check**: If dark mode shots exist, did elevation borders and text contrast survive cleanly in dark mode?

## 2. Keyframe Budget (Prevent Vision Token Burn & Downscale Blur)

Never dump 30-40 full-matrix screenshots into `ui-critic`:
- Select at most **6 visual inputs** per critique pass:
  1. Desktop `1280` `default` (plus `before` pair if `refine`).
  2. Mobile `375` `default` (plus `before` pair if `refine`).
  3. Highest-risk alternate state (`empty` or `error` or `stress-cjk` at `320`/`375`).
  4. Optional 1:1 native DPR crop of any dense table/header/modal region that would blur when downscaled.

## 3. `L0` Lock-Critique Fallback (When Platform Has No Subagents)

If the host platform cannot spawn an isolated `L1` subagent or `L2` process:

1. **Evidence First**: Inspect ONLY `01-spec.md`, `03-verify.json` summary, and the <=6 screenshots—do NOT re-read your own recent code edits first.
2. **Falsification Mindset**: Actively search for at least 3 concrete weaknesses across `C-01`..`C-08` before considering `pass`.
3. **Lock Findings to Disk**: Write `04-critique.json` with `"isolation_level": "L0"` BEFORE making any further code reads or edits.
4. **Mandatory H2 Escalation**: `ui-pipeline` treats `L0` as advisory and requires H2 human visual verification before declaring final `PASS`.
