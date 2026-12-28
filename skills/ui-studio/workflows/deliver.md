# Workflow: End-to-End Gated Delivery (`deliver`)

Drive reliable, repeatable end-to-end UI delivery through the script-enforced state machine (`scripts/run.mjs`) and file-backed contracts under `.ui-studio/`. Never rely on prose memory to track gates, budgets, or pass/fail verdicts.

## Core Workflow

1. **Initialize (`init`)**:
   - Classify the request by **Change Mode** into one of three Adaptive Lanes (see `references/pipeline/gates-and-lanes.md`): `fix`, `refine` / `feature`, or `redesign`.
   - Run `node "<ui-studio-dir>/scripts/run.mjs" init --repo "<repo>" --slug "<slug>" --lane "<lane>"`.
   - Check profile freshness: if `.ui-studio/profile/stack.json` is missing or its config hash is stale (and a repo exists), execute `workflows/profile.md` (`sync` mode) before proceeding.
   - For `refine` / `feature` on an existing route, capture **G0 pre-build baseline screenshots** via `workflows/verify.md` if a browser tier is available, so `critic` can run before/after pairwise comparison.
2. **Drive the Script Loop (`next` -> Execute Workflow -> `gate`)**:
   - Run `node "<ui-studio-dir>/scripts/run.mjs" next --run "<run-dir>"` to get the exact next `{stage, workflow_doc, mode, inputs, allowed_writes, human_gate}`.
   - Read ONLY `workflow_doc` (`workflows/{profile,spec,build,verify,critic}.md`) and execute within its write boundaries. For `critic`, dispatch via clean-room `L1`/`L2` isolation per `references/critic/critic-prompt.md`.
   - Immediately after each stage, run `node "<ui-studio-dir>/scripts/run.mjs" gate --run "<run-dir>" --gate <G1|G2|G3|G4> ...`. Only a zero exit code advances the state machine.
3. **Honor Human Gates**:
   - **H1 (Spec & Visual Concept Sign-Off)**: Blocking with actual generated visual preview image(s) (`.ui-studio/runs/<run-id>/concepts/`) for ALL initial UI concept confirmations (`redesign`, `feature`, visual `refine`) and ANY UI option comparison—never present UI to the user in plain text or ASCII alone. Skipped only on localized bug `fix` where no UI concept or choice is being proposed. If no visual preview tool is available, stop and report `BLOCKED(visual-preview-unavailable)`.
   - **H2 (Delivery Review)**: Blocking on `redesign` or when verification downgraded to `T1-static-only` / `blocked:auth`; non-blocking visual summary on passing `fix`/`refine`/`feature`.
   - **H3 (Rule Admission)**: Always blocking before writing new rules into `.ui-studio/profile/` (`checks.json` or `learned-rules.md`).
4. **Enforce Retry Budget, Rollback & Anti-Oscillation**:
   - Follow `references/pipeline/rollback-and-budget.md`: max 3 total fix rounds, max 2 attempts per `{rule_id, target}`, max 1 critic polish round.
   - If a fix or critic polish worsens the lexicographic error vector or repeats a previously fixed `{rule_id, target}` fingerprint (`A -> B -> A`), immediately run `run.mjs rollback` to the best checkpoint and transition to `ESCALATE`.
5. **Finalize & Retro (`finalize`)**:
   - Run `node "<ui-studio-dir>/scripts/run.mjs" finalize --run "<run-dir>" --repo "<repo>"`, run final full project `build` if configured, and emit `handoff.md` stating final status (`PASS | PASS-WITH-NOTES | ESCALATE | BLOCKED(env)`), achieved verification tier, and key screenshots.
   - If any `P0` occurred, a `root_cause_tag` repeated across `>= 2` runs, or the user corrected output at H2, execute `workflows/profile.md` (`retro` mode) to propose rule updates for H3 approval.

## Anti-Rationalization Guardrails

| Tempting Shortcut | Required Behavior |
| :--- | :--- |
| "I already remember the state; skip `run.mjs next/gate`." | Always run `run.mjs`; only script exit code `0` advances stages or declares `PASS`. |
| "No browser tool is available; inspect JSX and call it visually verified." | Record honest `T1-static-only` tier, never fabricate visual scores, and trigger blocking H2. |
| "Critic polish broke a contrast check; tweak one more time." | Revert immediately to the last G3 passing checkpoint; objective verify always outranks subjective polish. |
| "Auto-save this lesson into `learned-rules.md` to save a turn." | Never write durable profile rules without explicit H3 user approval. |
| "Present UI options or initial concepts with text descriptions or ASCII wireframes." | Strictly forbidden—always generate and show actual visual preview image(s) for concept confirmation and every UI choice, or stop with `BLOCKED(visual-preview-unavailable)`. |

## References (Relative to `ui-studio` Root)

- Lanes, gates, and termination rules: `references/pipeline/gates-and-lanes.md`
- Budgets, snapshots, and rollback: `references/pipeline/rollback-and-budget.md`
- Single-file contract & report schemas: `references/pipeline/contract-schema.md`
- Cross-platform isolation & browser adapters: `references/pipeline/platform-adapters.md`
