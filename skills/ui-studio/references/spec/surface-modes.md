# Surface Modes & Change Modes Calibration

## 1. Surface Modes (Choose by Page Job, Not Company Type)

Scale visual ambition, information density, and motion to what the visitor is doing on *this specific surface*:

| Surface Mode | Visitor Job | Visual Ambition & Density | Motion & Chrome Budget |
| :--- | :--- | :--- | :--- |
| **`operate`** | Complete a task (dashboards, settings, tables, forms, admin tools). | Precision, scanability, calm contrast, familiar native patterns. High clarity over novelty. | Functional feedback only (open/expand/confirm <= 200ms). No decorative scroll reveals. |
| **`read`** | Understand information (docs, guides, articles, changelogs). | Typographic hierarchy, generous line-height (`1.6-1.75` for CJK), measure `< 75ch`, clear anchor navigation. | Minimal; zero motion that competes with reading. |
| **`persuade`** | Decide and act (landing pages, pricing, onboarding hero). | Distinct visual point of view, intentional typography, one memorable hero anchor ("boldness in one place"). | At most one orchestrated reveal or interactive proof; cut scattered card fade-ups. |
| **`experience`** | Immerse in an artifact (portfolios, interactive showcases, galleries). | Bold composition where the work leads and UI chrome recedes. | Deliberate spatial choreography respecting `prefers-reduced-motion`. |

## 2. Change Modes (Control Scope & Preservation)

| Change Mode | What Stays Fixed | What May Change | Human Gate H1 |
| :--- | :--- | :--- | :--- |
| **`fix`** | Layout, design system, copy outside bug scope. | Targeted defect only (1-3 micro-contract checks). | Skipped. |
| **`refine`** | Brand identity, tokens, surrounding routes, factual copy. | Spacing, hierarchy, responsiveness, missing states inside `scope_globs`. | Only on blocking ambiguity. |
| **`feature`** | Existing design system tokens, primitive components, navigation shell. | New view/section composed strictly from repo tokens and primitives. | Only on blocking ambiguity. |
| **`redesign`** | Product truth, user goals, functional invariants, accessibility floor. | Full visual system, layout architecture, and token hierarchy inside scope. | **Always blocking** before coding. |

## 3. Precedence Rules

1. **Brief Wins**: Explicit user requirements override generic taste heuristics.
2. **Existing System Wins on `fix`/`refine`/`feature`**: Never introduce parallel colors, new font families, or duplicate button/card components when the repo already provides them.
