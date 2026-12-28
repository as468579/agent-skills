# Single-File Contract & Pipeline Artifact Schemas

## 1. Unified Severity Taxonomy

Every finding across `ui-verify`, `ui-critic`, and `ui-profile` uses one severity scale:

- **`P0` (Blocker)**: Build failure, scope violation, auth-redirect false pass, broken keyboard reachability / missing focus ring, missing accessible name/`alt`, contrast `< 4.5:1` (text) or `< 3:1` (UI components), console/hydration crash, severe brief violation.
- **`P1` (Major)**: Horizontal overflow (`scrollWidth > clientWidth`) at 320/375/768/1280px, missing required state (`loading`/`empty`/`error`), hardcoded color/magic spacing violating design tokens, duplicate primitive instead of repo component, CJK hard-rule breakage, explicit P0 anti-slop violation.
- **`P2` (Minor)**: Suboptimal typography hierarchy, missing `prefers-reduced-motion`, unclear error microcopy, minor alignment/spacing inconsistency.
- **`P3` (Nit)**: Optional polish suggestions; never blocks gates.

## 2. Single-File SSOT: `01-spec.md` Embedded JSON Contract

To eliminate both dual-file drift (`01-spec.md` vs `contract.json`) and zero-dep YAML parser bugs, `01-spec.md` MUST contain human-readable specification prose + ASCII wireframes AND **exactly one** fenced JSON block tagged `ui-contract`:

````markdown
```json ui-contract
{
  "version": 1,
  "surface_mode": "operate",
  "change_mode": "feature",
  "locale": "zh-TW",
  "viewports": [320, 375, 768, 1280],
  "scope_globs": ["src/features/settings/**", "src/components/settings/**"],
  "target_route": "/settings",
  "acceptance": [
    {
      "id": "AC-1",
      "text": "No horizontal overflow at 320px and 375px with zh-TW copy",
      "verify_by": "render",
      "viewport": 320
    },
    {
      "id": "AC-2",
      "text": "Empty and error states render actionable recovery controls",
      "verify_by": "render",
      "state": "error"
    }
  ],
  "states": [
    { "id": "default", "trigger": "intercept", "fixture": "fixtures/default.json" },
    { "id": "loading", "trigger": "intercept", "fixture": "fixtures/loading.json" },
    { "id": "empty", "trigger": "intercept", "fixture": "fixtures/empty.json" },
    { "id": "error", "trigger": "intercept", "fixture": "fixtures/error.json" }
  ],
  "interactions": [
    { "id": "INT-1", "action": "click", "selector": "[data-testid='open-modal']", "expect": "[role='dialog']", "escape_closes": true }
  ],
  "anti_slop_exclusions": ["no-card-in-card", "no-all-caps-eyebrow", "no-cjk-tracking-widest"]
}
```
````

### Allowed Enum Values
- `surface_mode`: `"persuade" | "operate" | "read" | "experience"`
- `change_mode`: `"fix" | "refine" | "feature" | "redesign"`
- `verify_by`: `"static" | "dom" | "render" | "critic" | "human"`
- `trigger`: `"story" | "intercept" | "props" | "dom-test" | "url"` (never dev-only product code backdoors unless explicitly approved)

## 3. Script-Generated Artifacts (Zero LLM JSON Ceremony)

Models author **only** `01-spec.md` (with embedded `ui-contract`) and `04-critique.json`. All other machine artifacts are emitted by scripts:

1. **`run.json`** (`ui-pipeline/scripts/run.mjs`):
   - `run_id`, `repo`, `lane`, `status`, `current_stage`, `iterations`, `critic_polish_used`, `baseline_errors`, `profile_hash`, `best_checkpoint`, `fingerprint_history[]`, `gates{}`.
2. **`03-verify.json`** (`ui-verify/scripts/report.mjs`):
   - `tree_hash`, `tier` (`T2-mcp | T2-playwright | T1.5-dom-test | T1-static-only`), `visual_verified` (boolean), `env_flags[]` (`env:font-missing`, `env:offline-stubbed`, `blocked:auth`), `counts: {P0, P1, P2, P3}`, `acceptance_results[]`, `findings[]`, `screenshots[]`.
3. **`04-critique.json`** (`ui-critic`):
   - `isolation_level` (`L2 | L1 | L0`), `visual_inputs[]` (<=6 images), `blocking_findings[{id, rule_id, severity, region, acceptance_id, evidence, fix_hint}]`, `advisory_notes[]`, `reference_scores{}` (informational only, never a gate), `verdict` (`pass | revise | conditional`).
4. **`handoff.md`** (`ui-pipeline/scripts/run.mjs finalize`):
   - Final status, lane, iterations used, achieved verification tier, key screenshot paths, residual P2/P3 notes, and retro candidates (if any).
