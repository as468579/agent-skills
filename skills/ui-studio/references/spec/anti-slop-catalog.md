# Anti-AI-Slop Catalog & Intentional Craft Replacements

Use this catalog during `ui-spec` Pass 2 and `ui-critic` review. Any trait below is allowed ONLY when explicitly requested by the brief or existing repo design system; otherwise eliminate it.

## 1. Visual & Structural Tells to Eliminate

| Generic AI Tell | Why It Reads as Slop | Intentional Craft Replacement |
| :--- | :--- | :--- |
| **SaaS Card Kit / Card-in-Card** | Wrapping every group in identical rounded white cards with soft grey shadows (`rgba(0,0,0,.1)`) flattens hierarchy. | Use spacing, hairline dividers, typography weight, and subtle surface shifts; reserve elevated cards for genuinely discrete interactive objects. |
| **Purple/Blue or Warm Cream+Terracotta Default** | Unmotivated purple-indigo gradients or `#F4F1EA` + `#D97757` palette regardless of subject matter. | Ground palette in the repo's semantic tokens or the subject's authentic domain palette (1 primary accent, restrained neutrals). |
| **Tracked ALL-CAPS Eyebrow Labels** | Small uppercase letter-spaced labels above every heading add visual noise (and shatter CJK glyphs). | Let the heading hierarchy speak directly; use concise sentence-case category tags only when encoding real taxonomy. |
| **Gratuitous `01 / 02 / 03` Numbering** | Numbering non-sequential feature grids fakes structure. | Use numbers strictly for genuine sequences (steps, timelines, rankings). |
| **Single-Word Accent / `→` Link Chrome** | Coloring/italicizing one word in every headline or appending `→` to every link and button. | Use clean sentence-case verbs ("Save changes", "Export CSV") and clear typographic scale. |
| **Scattered Entrance Animations** | Fade-and-slide-up on every section and hover lift on every static card. | **Boldness in one place**: keep surrounding chrome calm; use motion strictly to explain state transitions. |
| **Multiple Competing Primary CTAs** | Two or three bright solid buttons per viewport leave the user guessing. | Exactly **one Primary CTA** per focused viewport; demote others to secondary/ghost/text actions. |

## 2. CJK (Traditional Chinese) Anti-Slop Rules

- **Never** apply wide letter-spacing (`tracking-widest` / `> 0.05em`) to zh-TW body or headings—Chinese characters break apart visually.
- **Never** apply `italic` to CJK text (produces distorted synthetic slanting).
- **Never** shrink body/metadata text below `12px` or tighten CJK line-height below `1.6`.
- **Always** guard Flex/Grid children containing mixed zh-TW + long URLs/UUIDs/emails with `min-w-0` and explicit wrap/truncation rules.
- **Always** use `tabular-nums` (`font-variant-numeric: tabular-nums`) on numeric KPIs, prices, and table columns.
