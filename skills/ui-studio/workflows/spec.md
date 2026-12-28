# Workflow: UI Specification & Anti-Slop Concept Architect (`spec`)

Produce one authoritative `01-spec.md` containing human-readable architecture AND one machine-validated ```` ```json ui-contract ``` ```` block so downstream `build`, `verify`, and `critic` execute against the exact same truth.

## Core Rules

1. **Read-Only on Product Code**: Never write or edit product source files during planning or concept comparison.
2. **Brief Wins**: Honor user-pinned brand aesthetics, palettes, fonts, and constraints even when they overlap a generic anti-slop warning.
3. **Refinement Preserves; Redesign Replaces**: On `refine` or `feature`, preserve incumbent visual identity, tokens, and patterns outside scope. On `redesign` or greenfield, define a cohesive replacement visual direction rather than half-polishing an old layout.
4. **Preflight Profile & Style Sync**: When working inside a repository, check `.ui-studio/profile/stack.json` freshness first (`node "<ui-studio-dir>/scripts/sync.mjs" --repo "<repo>" --check-fresh`) and read `tokens.md`, `components.md`, `learned-rules.md`, and `~/.agents/UI-STYLE.md` (if present) before drafting.
5. **No Plain-Text UI Presentation to the User**: Never present a UI concept, layout proposal, or option comparison to the user using plain text or ASCII wireframes alone (ASCII inside `01-spec.md` is strictly internal scaffolding). Always generate and display actual visual preview image(s) (clearly labeled `Concept Preview` or `Option A` / `Option B`, saved under `.ui-studio/runs/<run-id>/concepts/`) and wait for visual confirmation before coding. If no image-generation or visual-rendering tool is available, stop and report `BLOCKED(visual-preview-unavailable)` instead of showing text-only UI.

## Workflow

1. **Ground Context & Lock Modes**:
   - Identify subject matter, end-user audience, primary job, locale (`zh-TW`, `en`, or bilingual), and domain vernacular.
   - Select **Surface Mode** (`persuade | operate | read | experience`) and **Change Mode** (`fix | refine | feature | redesign`) using `references/spec/surface-modes.md`.
   - Ask at most **3 blocking clarifying questions** only when critical product scope is missing; otherwise record explicit `assumptions[]` and proceed.
2. **Pass 1 — Draft Spec & Embedded Contract**:
   - Follow `references/spec/contract-template.md` and `references/spec/state-and-cjk.md`.
   - Map strictly to existing repo tokens and reusable components (or define a minimal 4-6 semantic token starter set if greenfield).
   - Draw compact Desktop (`1280px`) and Mobile (`320px/375px`) ASCII wireframes (internal scaffolding only) declaring **one single Primary CTA** and **"boldness in one place"**.
   - Define the complete **State Matrix** (`default`, `loading`, `empty`, `error`, plus `disabled`, `stress-cjk`, and `auth/permission` when applicable), specifying a concrete zero-intrusion `trigger` (`story | intercept | props | dom-test | url`) for every state.
   - Include lightweight `interactions[]` for any modal, drawer, popover, or dropdown (`click -> assert portal & focus trap -> Escape`).
   - Write concrete, active-voice UX microcopy in the target locale (never vague placeholder filler).
3. **Pass 2 — Pre-Code Anti-Slop Self-Critique**:
   - Audit Pass 1 against `references/spec/anti-slop-catalog.md` and every `acceptance[]` item.
   - Strip generic defaults that were not requested by the brief; verify every `acceptance[]` item (1..15 max) is objectively testable via `verify_by in {static, dom, render, critic, human}` (ban vague items like "looks modern").
   - Log 2-3 bullets of what Pass 2 changed and why at the bottom of `01-spec.md`.
4. **Visual Concept / Option Previews & Gate G1**:
   - Generate actual visual preview image(s) into `.ui-studio/runs/<run-id>/concepts/` (1 image for a single initial concept; 1 labeled image per variant whenever asking the user to choose which UI is better) via the host's visual preview adapter (`references/pipeline/platform-adapters.md`), and link them in `01-spec.md`.
   - Validate `01-spec.md` with `node "<ui-studio-dir>/scripts/run.mjs" validate-contract --spec "<01-spec.md>"`. Display the actual visual image(s) to the user for **H1 visual confirmation** before proceeding to `build`.

## References (Relative to `ui-studio` Root)

- Surface & Change Mode calibration: `references/spec/surface-modes.md`
- Anti-AI-slop catalog & craft replacements: `references/spec/anti-slop-catalog.md`
- State matrix, Portal interactions & CJK copy rules: `references/spec/state-and-cjk.md`
- Single-file `01-spec.md` + `ui-contract` template: `references/spec/contract-template.md`
- Host visual preview adapters: `references/pipeline/platform-adapters.md`
