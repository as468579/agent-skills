# Workflow: Contract-Driven UI Builder (`build`)

Translate `01-spec.md` and `.ui-studio/profile/` into production-grade UI code while strictly respecting `scope_globs`, design tokens, CJK/dark-mode resilience, and zero-product-intrusion verification fixtures.

## Core Rules

1. **Mandatory Pre-Edit Gate**: Before modifying ANY UI file (including small fixes), read:
   - `references/build/craft-floor.md`
   - `references/build/cjk-and-darkmode.md`
   - `01-spec.md` (when present) and `.ui-studio/profile/{tokens.md,components.md,learned-rules.md}` (run `node "<ui-studio-dir>/scripts/sync.mjs" --repo "<repo>" --check-fresh` first when in a repo)
2. **Scope & Dependency Lock**: Edit ONLY files matching `contract.scope_globs` (or the explicitly scoped target files in `patch` mode), plus fixture JSON inside `.ui-studio/runs/<run-id>/fixtures/`. Never add npm packages, icon libraries, or external font CDNs without explicit user confirmation.
3. **Zero Product-Code Backdoors**: Never inject temporary dev-only preview routes, bypass auth middleware, or weaken security checks to make screenshots easier. Follow `references/build/state-harness.md`.
4. **Never Self-Grade or Edit the Contract**: Never alter `01-spec.md` to make an acceptance item easier, and never declare visual/QA pass yourself. If a contract constraint is genuinely infeasible, stop and report `BLOCKED_CONTRACT_CONFLICT`.

## Operating Modes

### Mode A: `build` (Initial Implementation)
1. **Checkpoint**: Create a dirty-tree-safe snapshot (`node "<ui-studio-dir>/scripts/run.mjs" checkpoint --run "<run-dir>" --label "00-pre-build"`).
2. **Reuse First**: Compose strictly from existing repo primitives (`components.md`) and semantic tokens (`tokens.md`). Eliminate raw hex colors and arbitrary spacing values.
3. **Full State & Interaction Coverage**: Implement every state listed in `contract.states[]` (`default`, `loading`, `empty`, `error`, `stress-cjk`, etc.) and every overlay/portal behavior in `contract.interactions[]` with proper keyboard focus management and `Escape` dismissal.
4. **Prepare Zero-Intrusion Fixtures**: Write API mock payloads (`default.json`, `loading.json`, `empty.json`, `error.json`, `stress-cjk.json`) into `.ui-studio/runs/<run-id>/fixtures/` or reuse existing Storybook/Ladle stories per `references/build/state-harness.md`.
5. **Gate B Local Hygiene**: Run configured `typecheck` and `lint` from `.ui-studio/profile/commands.json` (on Windows PowerShell 5.1, prefer `npm.cmd`/`npx.cmd`). Save slow full `build` for `finalize` unless quick. Pass error counts to `run.mjs gate --gate G2`.

### Mode B: `fix` / `patch` (Surgical Fixes)
Follow `references/build/fix-mode.md`:
1. In pipeline runs, create a checkpoint before patching (`iter-<k>-pre-fix`).
2. Address ONLY the targeted bug or the `P0`/`P1` finding IDs listed in `03-verify.json` within scope. Do NOT opportunistically refactor passing sections.
3. Re-run Gate B (`typecheck`/`lint`) and `scripts/checks.mjs` on modified files, reporting explicit `fixed[]` and `not_fixed[]` (with concrete blockers) before handing back to `verify`.

### Mode C: `polish` (Bounded Single-Round Critic Directives)
1. Allowed at most **once** per run after G3 passes.
2. Apply ONLY the <=3 targeted directives in `04-critique.json` without changing functional behavior, accessibility attributes, or data flows.
3. Hand back to Gate B + `verify` (if any objective check regresses, `deliver` automatically reverts to the pre-polish checkpoint).

## References (Relative to `ui-studio` Root)

- Non-negotiable accessibility, layout, and specificity floor: `references/build/craft-floor.md`
- Traditional Chinese (CJK) typography & dark-mode rules: `references/build/cjk-and-darkmode.md`
- Zero-intrusion state fixtures & Storybook harness: `references/build/state-harness.md`
- Surgical fix & polish patch discipline: `references/build/fix-mode.md`
