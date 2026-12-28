---
name: ui-grill-me
description: >-
  Relentless UI design interview that resolves key UX, hierarchy, state, and
  visual decisions into shared understanding and a confirmed visual preview
  before coding. Use when invoked as `/ui-grill-me` or by name `ui-grill-me`,
  or when the user explicitly requests a deep UI interview or stress test
  before building (UI 深度訪談、先對齊 UI、UI 拷問、設計前強制對齊、grill UI,
  ui-grill-me). Do NOT use for direct UI implementation or quick concept
  iteration (use ui-studio), localized CSS/layout fixes, read-only UI audits,
  non-UI work, or when the user says "just do it".
---

# UI Grill Me

Interview the user relentlessly about a UI design until all open decisions are settled and visually confirmed. Never edit product source files; save preview images only under `.ui-studio/runs/<run-id>/concepts/` (create a run-id if absent, or use temp/scratch when no workspace is open). While active, this supersedes `clarify-before-acting`.

## Core Rules

1. **Look Before You Ask**: Silently inspect `.ui-studio/profile/` (if present), `~/.agents/UI-STYLE.md` (if present), relevant UI files, tokens, components, and locale first. Never ask facts discoverable from the workspace or prior turns, and never autonomously reopen settled decisions (only if the user revises them).
2. **Walk the UI Design Tree by Frontier**: Ask only unresolved questions whose prerequisites are settled—never bundle a downstream question that depends on an open upstream choice.
3. **Opinionated, Bounded Rounds**: Ask **1–3 independent frontier questions** per round (`Q1`, `Q2`, ...), each with a concrete recommended answer (`-> ...`) worded so "yes" / "OK" accepts it, then wait. If the user delegates a branch ("you decide"), pick the cleanest default and log it for the final recap.
4. **No Plain-Text or ASCII UI**: Check visual-preview capability before Q1. Keep abstract questions text-only, but if a question or recommended answer (`->`) compares or proposes how the screen looks (layout, tone, option A vs B, or concept confirmation), generate and show actual preview image(s) (inline, or saved file path on CLI hosts) via image generation or rendered mockup screenshots. If no tool is available or generation fails, stop and report `BLOCKED(visual-preview-unavailable)` along with any settled decisions.

## UI Decision Tree (Explore Only What Is Open; Ask in Plain Language)

- **Job & Scope**: Core user task, whether this refines an existing surface or redesigns/creates a new one, and explicit out-of-scope boundaries.
- **Hierarchy & Flow**: Information priority, primary action (if applicable), and keeping frequent actions short with feedback close to the action.
- **Visual Direction & Anti-References**: Fit with existing design tokens vs new aesthetic, plus explicit "must NOT look like" guardrails.
- **States & Platform Floor**: `loading`, `empty`, `error`, long/CJK text overflow, permissions/destructive confirmations, target viewports, dark mode, and accessibility baseline.

## Completion & Handoff

1. When the frontier is empty, generate and show the final **Concept Preview** image reflecting agreed hierarchy, real target-locale copy, and palette. If the user asks for adjustments, revise only affected decisions, regenerate the preview, and re-confirm.
2. Once visually confirmed, post a concise bullet recap: Goal & Scope, Hierarchy & Key Actions, Visual Direction & Anti-References, States & Platform Floor, Delegated Defaults, Out of Scope, and Confirmed Preview Path (plus `run-id`).
3. If the user has not already authorized building, ask once: hand off this recap, `run-id`, and confirmed preview directly to `ui-studio` to build and verify (reusing settled decisions without re-asking), or stop at the confirmed concept.
