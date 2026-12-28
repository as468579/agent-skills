# UI Critic Rubric (`C-01`..`C-08`)

Every critique finding MUST cite one `rule_id` below and an exact screenshot region/viewport/state. Do NOT duplicate deterministic defects already reported in `03-verify.json` (overflow, console errors, raw hex, missing alt).

| Rule ID | Dimension | When It Is **Blocking** (`blocking_findings`) | When It Is **Advisory Only** (`advisory_notes`) |
| :--- | :--- | :--- | :--- |
| **`C-01`** | **Brief & Surface Mode Fit** | Contradicts explicit `01-spec.md` intent, audience, or Surface Mode (e.g., playful decorative hero bloating an `operate` data table). | Subtle tone tuning while core job is clear. |
| **`C-02`** | **Visual Hierarchy & Primary CTA** | Multiple competing solid primary buttons in one viewport, or user cannot tell what to scan/click first within 2 seconds. | Minor weight/spacing refinement between tertiary elements. |
| **`C-03`** | **Anti-Slop Exclusions** | Violates an explicit entry in `contract.anti_slop_exclusions` (e.g., card-in-card nesting, unrequested purple gradient, gratuitous `01/02/03`, ALL-CAPS eyebrows). | Borderline stylistic preference not barred by contract. |
| **`C-04`** | **Design System Consistency** | Visually clashes with `.ui-studio/profile/tokens.md` or G0 baseline (mismatched radii, rogue palette, inconsistent control density). | Minor spacing delta (`2-4px`) that does not break alignment. |
| **`C-05`** | **State Quality (Empty / Error / Loading)** | Empty/error screenshot shows dead blank space, raw stack trace/JSON, or lacks a recovery action required by `01-spec.md`. | Copy could be slightly punchier. |
| **`C-06`** | **CJK / zh-TW Visual Rhythm** | Visually obvious CJK line collision, broken punctuation/wrapping across buttons, or unreadable low-contrast muted zh-TW text in screenshots. | Slight line-measure preference. |
| **`C-07`** | **Actionable UX Microcopy** | Vague generic CTAs ("Submit"/"OK") where spec required specific verbs, or placeholder filler (`Lorem ipsum`, `TBD`, `Test 123`) left visible in UI. | Alternative phrasing suggestions. |
| **`C-08`** | **Motion / Chrome Restraint & Pairwise Regression** | Unintended visual regression vs G0 `before` baseline (shifted header, clipped sibling section, broken dark mode surface) on `refine`/`feature`. | Optional micro-polish ideas. |

## Calibration Anchors (Prevent Score Inflation & Nitpicking)

- **True Blocking (`CR`)**: "In `1280-default.png` top toolbar, both 'Export' and 'Save' use solid `bg-primary`, violating `C-02` single Primary CTA (`AC-3`). Demote 'Export' to `secondary`."
- **Invalid Nitpick (Reject — Do Not Block)**: "The page feels a bit corporate; consider adding a subtle glassmorphism glow." (No rule violation, violates Brief Wins, ungrounded taste.)
- **No-Screenshot Condition**: If `visual_inputs` is empty (`T1-static-only` or `blocked:auth`), mark visual criteria `unverifiable`, leave `blocking_findings: []`, set `verdict: "conditional"`, and note H2 human visual review is required.
