# Single-File `01-spec.md` Template

Write `01-spec.md` into `.ui-studio/runs/<run-id>/01-spec.md`. Keep the Markdown prose concise and ensure the fenced `json ui-contract` block parses cleanly with `JSON.parse()`.

````markdown
# UI Spec: <Screen / Component Name>

## 1. Grounding & Assumptions
- **Subject & Audience**: <Who uses this and what decision/task they complete>
- **Primary CTA**: <Single dominant action on this surface>
- **Boldness in One Place**: <The one intentional visual focal point; keep surrounding chrome calm>
- **Assumptions**: <Explicit defaults chosen without blocking the user>

## 2. Visual Concept Previews (User-Facing) & Internal Wireframes
- **Concept / Option Images (Required for User Confirmation — Never Show Text/ASCII Alone)**:
  - `concepts/concept-preview.png` (or `concepts/option-a.png` vs `concepts/option-b.png` when asking the user to choose)
- **Visual Confirmation Status**: `pending-h1 | approved`

### Internal Layout Scaffolding — Desktop (1280px, Not a User Preview)
```text
+-------------------------------------------------------------------+
| Header / Breadcrumb                                [Primary CTA]  |
+-------------------+-----------------------------------------------+
| Nav / Filters     | Main Content Area                             |
|                   | ...                                           |
+-------------------+-----------------------------------------------+
```

### Mobile (320px / 375px)
```text
+---------------------------+
| Header       [Primary]    |
+---------------------------+
| Stacked Main Content      |
+---------------------------+
```

## 3. Reusable Tokens & Components
- **Tokens**: `<bg-background, bg-card, text-foreground, text-muted-foreground, border-border, bg-primary>`
- **Components**: `<Button, Tabs, Table, Dialog from repo profile>`

## 4. State Matrix & Microcopy
| State | Visual & Interactive Behavior | Verbatim Copy (zh-TW / EN) |
| :--- | :--- | :--- |
| `default` | ... | ... |
| `loading` | ... | ... |
| `empty` | ... | ... |
| `error` | ... | ... |
| `stress-cjk` | ... | ... |

## 5. Pass-2 Anti-Slop Self-Critique Log
- Removed: <Generic tell caught and removed> -> Replaced with: <Intentional choice>
- Verified: <All acceptance items have deterministic `verify_by` and zero vague adjectives>

## 6. Machine Contract (SSOT)

```json ui-contract
{
  "version": 1,
  "surface_mode": "operate",
  "change_mode": "feature",
  "locale": "zh-TW",
  "viewports": [320, 375, 768, 1280],
  "scope_globs": ["src/features/example/**"],
  "target_route": "/example",
  "acceptance": [
    {
      "id": "AC-1",
      "text": "Zero horizontal overflow at 320px and 375px with long zh-TW strings",
      "verify_by": "render",
      "viewport": 320
    },
    {
      "id": "AC-2",
      "text": "All interactive controls have visible focus rings and accessible names",
      "verify_by": "static"
    },
    {
      "id": "AC-3",
      "text": "Visual hierarchy keeps one clear Primary CTA without card-in-card clutter",
      "verify_by": "critic"
    }
  ],
  "states": [
    { "id": "default", "trigger": "intercept", "fixture": "fixtures/default.json" },
    { "id": "loading", "trigger": "intercept", "fixture": "fixtures/loading.json" },
    { "id": "empty", "trigger": "intercept", "fixture": "fixtures/empty.json" },
    { "id": "error", "trigger": "intercept", "fixture": "fixtures/error.json" }
  ],
  "interactions": [],
  "anti_slop_exclusions": ["no-card-in-card", "no-all-caps-eyebrow", "no-cjk-tracking-widest"]
}
```
````
