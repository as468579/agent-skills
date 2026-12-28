# Verification Tier Cascade, `T2-mcp` Checklist & CJK Probes

## 1. Honest Tier Cascade (Zero Unapproved Installs)

| Tier | Condition | `visual_verified` | Gate Eligibility |
| :--- | :--- | :--- | :--- |
| **`T2-mcp`** | Platform Browser MCP (e.g., Antigravity Chrome DevTools MCP) is active in session. | `true` | Eligible for full `PASS`. |
| **`T2-playwright`** | Repo already has `playwright` or `@playwright/test` in `node_modules` (dynamic `import()`, zero installs; also loads `axe-core` if present). | `true` | Eligible for full `PASS`. |
| **`T1.5-dom-test`** | No browser available, but repo has Vitest/Jest + Testing Library tests verifying states & ARIA roles. | `false` | Eligible for `fix`/`refine` with note; `redesign` requires H2. |
| **`T1-static-only`** | Only `scripts/checks.mjs` static rules ran. | `false` | Always triggers **blocking H2** human visual review. |

*(Native system Chrome/Edge CDP is intentionally disabled by default for sandbox and browser-profile safety.)*

## 2. Viewport & State Matrix

- **Viewports**:
  - `320x568`: Extreme narrow / 125–150% OS zoom overflow & CJK line-break stress test (geometry check).
  - `375x812`: Mobile flagship capture & `44x44px` touch-target check.
  - `768x1024`: Tablet responsive transition check.
  - `1280x800` (or `1440x900`): Desktop primary capture.
- **States**: `default`, `loading`, `empty`, `error`, `stress-cjk` (driven via existing Storybook/Ladle stories or `.ui-studio/runs/<run-id>/fixtures/routes.json` interception—zero product-code backdoors).

## 3. `T2-mcp` Checklist (Using Installed Chrome DevTools / Browser MCP)

When running `T2-mcp` directly through the host's Browser MCP tools:
1. Open the target local URL (or Storybook story iframe) and confirm no `/login` redirect (`blocked:auth`) and zero console errors / dev error overlays (`V-06`).
2. Apply freeze style (`prefers-reduced-motion: reduce`) and wait for fonts/images.
3. Resize through `320`, `375`, `768`, `1280` and evaluate in-page JS:
   - `document.documentElement.scrollWidth > window.innerWidth + 1` (`V-07`).
   - Mobile `375px` interactive elements `< 44x44px` (`V-08`).
   - Missing `alt` / accessible names (`V-01`, `V-02`) and visible `:focus-visible` via `Tab` (`V-04`).
   - CJK computed `lineHeight / fontSize < 1.55` or `fontSize < 12` (`V-11`).
4. Run accessibility snapshot / audit (e.g., `a11y-debugging` checks) and save **<= 6 keyframe screenshots** into `.ui-studio/runs/<run-id>/shots/` (Desktop default, Mobile default, plus highest-risk alternate states / 1:1 crop) and write `render-verify.json` for `scripts/report.mjs`.
