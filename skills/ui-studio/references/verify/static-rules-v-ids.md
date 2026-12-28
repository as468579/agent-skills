# Offline Pinned Static & Runtime Verification Rules (`V-01`..`V-14`)

Pinned locally to keep verification deterministic and offline. Every finding reports `file:line` (or DOM selector), `rule_id`, `severity`, `evidence`, and `root_cause_tag`.

## Priority 1: Accessibility & Interaction (`P0` Blocker)

| Rule ID | Check | Tag | Mode |
| :--- | :--- | :--- | :--- |
| **`V-01`** | `<img>` missing `alt` attribute (decorative images must set `alt=""`). | `a11y-missing-alt` | Static + Render |
| **`V-02`** | Icon-only `<button>` or interactive control missing accessible name (`aria-label`, visible text, or `aria-labelledby`). | `a11y-missing-name` | Static + Render |
| **`V-03`** | Non-semantic clickable `<div onClick>` / `<span onClick>` without native button/link or keyboard role/handler. | `a11y-clickable-div` | Static |
| **`V-04`** | Stripped focus indicator (`outline-none` or `outline: none`) without an explicit visible `focus-visible:ring*` / `focus-visible:outline*` replacement. | `a11y-missing-focus` | Static + Render |
| **`V-05`** | Rendered text contrast `< 4.5:1` (or `< 3:1` for large text / UI controls), or axe-core critical/serious violation. | `a11y-contrast` | Render |
| **`V-06`** | Runtime `console.error`, uncaught `pageerror`, React/Vue Hydration mismatch error, or visible Next.js/Vite error overlay (`<nextjs-portal>`, `vite-error-overlay`). | `runtime-crash` | Render |

## Priority 2: Layout, Tokens, States & CJK Hard Rules (`P1` Major)

| Rule ID | Check | Tag | Mode |
| :--- | :--- | :--- | :--- |
| **`V-07`** | Horizontal page overflow (`documentElement.scrollWidth > window.innerWidth + 1`) or clipped primary control at `320`, `375`, `768`, or `1280`px. | `layout-overflow` | Render |
| **`V-08`** | Touch target smaller than `44x44px` on mobile (`320`/`375`px) or overlapping interactive elements. | `touch-target-small` | Render |
| **`V-09`** | Hardcoded raw hex color (`#rgb`/`#rrggbb`) inside component code when repo has a token/theme system. | `token-drift-hex` | Static |
| **`V-10`** | Hardcoded `bg-white` / `text-black` / `bg-gray-50` breaking dark mode when repo uses semantic theme tokens. | `darkmode-hardcoded` | Static |
| **`V-11`** | CJK typography defect: `tracking-widest`/`tracking-wider` or `italic` applied on CJK text blocks, arbitrary sub-12px body text (`text-[10px]`/`text-[11px]`), or CJK line-height `< 1.55`. | `cjk-typography` | Static + Render |
| **`V-12`** | Required Portal/Overlay interaction failed (`click` did not reveal expected `[role='dialog'|'menu'|'listbox']` or `Escape` failed to dismiss). | `portal-interaction` | Render |

## Priority 3: Motion, Resilience & Polish (`P2` Minor)

| Rule ID | Check | Tag | Mode |
| :--- | :--- | :--- | :--- |
| **`V-13`** | Input relying on `placeholder` alone without `<label>` or `aria-label`. | `form-missing-label` | Static + Render |
| **`V-14`** | Custom CSS animation/transition missing `prefers-reduced-motion` guard or animating layout properties (`width`/`height`/`top`/`left`). | `motion-a11y` | Static |

## Repo-Graduated Rules

`scripts/checks.mjs` automatically loads `.ui-studio/profile/checks.json` (if present) and evaluates every custom repo regex rule at zero LLM prompt cost.
