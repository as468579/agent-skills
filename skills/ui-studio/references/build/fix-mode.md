# Surgical Fix & Polish Patch Discipline

When running `ui-build` in `fix` or `polish` mode (Iteration 2+), follow strict surgical discipline to prevent regressions and oscillation.

## 1. Strict Boundaries
- **Touch Only Reported Findings**: Every code edit must map directly to a finding `id` in `03-verify.json` (`fix` mode) or `04-critique.json` (`polish` mode).
- **Stay Inside `scope_globs`**: Never modify global CSS resets, shared layout shells, or sibling pages unless explicitly listed in `contract.scope_globs`.
- **Refinement Preserves**: Never take a `fix` or `polish` pass as an excuse to redesign layout structure, swap component libraries, or rewrite unrelated copy.
- **No Contract Drift**: Never weaken `01-spec.md` acceptance checks or disable ESLint/TypeScript rules (`@ts-ignore`, `eslint-disable`) to silence Gate B/G3.

## 2. Batching Related Findings
- Group closely related findings in the same component (e.g., adding `min-w-0`, removing `tracking-widest`, and fixing contrast on the same card header) into one clean edit rather than scattering piecemeal patches.
- Address `P0` blockers before `P1` majors; leave `P2`/`P3` untouched during `fix` mode unless trivial and zero-risk.

## 3. Handoff Fact Summary (No Self-Scoring)
After completing a `fix` or `polish` pass and running Gate B (`typecheck`/`lint`), output a concise factual list:
- `fixed[]`: `<finding-id> -> <file:line> (<1-line change summary>)`
- `not_fixed[]`: `<finding-id> -> <concrete blocker requiring escalation or spec change>`
- Gate B command results (actual exit codes and error counts).
