# Workflow: Deterministic UI Verifier (`verify` — Strict Read-Only)

Collect objective, reproducible evidence of UI correctness across code, accessibility, layout geometry, interactive states, and rendered screenshots—never relying on subjective guesses and never modifying product code.

## Core Rules

1. **Strict Read-Only on Product Code**: Never edit product source files or configs. Write ONLY verification reports (`03-verify.json`) and screenshots inside `.ui-studio/runs/<run-id>/` (use `.ui-studio/runs/adhoc-<timestamp>/` for standalone `audit` runs).
2. **Offline Pinned Rules**: All deterministic rules live in `references/verify/static-rules-v-ids.md` and `.ui-studio/profile/checks.json`. Never fetch rules from the network at runtime.
3. **Zero Unapproved Installs & Zero System-Binary Hacks**: Dynamically load ONLY platform Browser MCP (e.g., installed Chrome DevTools MCP) or the repository's existing `node_modules/playwright` / `axe-core` / Testing Library. Never install Playwright, browsers, or npm packages, and never launch external system Chrome/Edge binaries by default.
4. **Honest Tier Downgrade**: Never pretend a page was visually verified when no browser tool ran. Always record the exact achieved tier (`T2-mcp | T2-playwright | T1.5-dom-test | T1-static-only`) and `visual_verified: true|false`.
5. **No Auth-Redirect False Passes**: If navigating to a target route redirects to `/login` or renders an auth wall, immediately record `env_flags: ["blocked:auth"]` and stop claiming layout pass.

## Workflow

1. **Probe Capabilities**:
   - Run `node "<ui-studio-dir>/scripts/probe.mjs" --repo "<repo>"` (plus `--url` if a dev server is already running) to see available tiers (`T2-playwright`, `T1.5-dom-test`, `T1-static-only`) alongside whether platform Browser MCP (`T2-mcp`) is active in this session.
2. **Tier 1 — Deterministic Static Scan (Always Runs, Offline)**:
   - Run `node "<ui-studio-dir>/scripts/checks.mjs" --repo "<repo>" --files "<comma-separated-files-or-dir>" --out "<run-dir>/static-verify.json"`.
   - Checks `V-01`..`V-12` (alt/labels, clickable divs, stripped focus rings, raw hex, hardcoded `bg-white`/`text-black`, CJK `tracking-widest`/`italic`, sub-12px body sizes) plus all mechanized rules in `.ui-studio/profile/checks.json`.
3. **Tier 2 — Rendered Browser Verification (When Available)**:
   - Follow `references/verify/capture-freeze-protocol.md` and `references/verify/tiers-and-cjk.md`.
   - **If Platform Browser MCP is active (`T2-mcp`)**: Execute the structured MCP checklist in `references/verify/tiers-and-cjk.md` at `320`, `375`, `768`, `1280` across states (checking overflow, console/hydration errors, error overlays, auth redirects, focus order, contrast, touch targets, and saving <= 6 keyframe screenshots).
   - **Else if repo Playwright is installed (`T2-playwright`)**: Run single-process `node "<ui-studio-dir>/scripts/capture.mjs" --repo "<repo>" --run "<run-dir>" --spec "<run-dir>/01-spec.md"` (starts/reuses localhost server, freezes animations/clock/fonts, stubs offline external domains, captures viewports x states + Portal interactions, kills entire process tree in `finally`).
   - **Else if DOM tests exist (`T1.5-dom-test`)**: Run existing component tests for state/ARIA coverage.
   - **Else (`T1-static-only`)**: Record `visual_verified: false` and escalate to blocking H2.
4. **Emit Canonical `03-verify.json`**:
   - Run `node "<ui-studio-dir>/scripts/report.mjs" --repo "<repo>" --run "<run-dir>" --static "<run-dir>/static-verify.json" [--render "<run-dir>/render-verify.json"]` to bind workspace `tree_hash`, aggregate counts (`P0..P3`), select `<= 6` keyframes for `critic`, and write `03-verify.json`.

## References (Relative to `ui-studio` Root)

- Offline pinned static rules (`V-01`..`V-14`): `references/verify/static-rules-v-ids.md`
- Render freeze, offline stubbing, Auth & Portal capture protocol: `references/verify/capture-freeze-protocol.md`
- Tier cascade, `T2-mcp` checklist & CJK measurements: `references/verify/tiers-and-cjk.md`
