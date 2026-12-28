# Zero-Intrusion State Harness & Fixture Guide

`ui-verify` must verify `default`, `loading`, `empty`, `error`, and `stress-cjk` states reliably **without injecting dev-only auth backdoors or temporary preview routes into product code**.

## 1. Fixture Priority Order (Strict Zero-Intrusion)

Choose the highest-tier mechanism already supported by the repository:

1. **Existing Storybook / Ladle Stories (Preferred when present)**:
   - Add or update stories inside the repo's existing `*.stories.tsx` convention covering `Default`, `Loading`, `Empty`, `Error`, and `StressCJK`.
   - Naturally isolates components from Server-Side Auth and database state while staying cleanly outside production bundles.
2. **Network Interception Fixtures (`.ui-studio/runs/<run-id>/fixtures/`)**:
   - Write lightweight JSON response payloads (`default.json`, `empty.json`, `error.json`, `stress-cjk.json`) plus a `routes.json` manifest describing URL patterns to intercept via Playwright `page.route()`:
     ```json
     {
       "default": [{ "url": "**/api/items*", "status": 200, "bodyFile": "default.json" }],
       "loading": [{ "url": "**/api/items*", "delayMs": 15000, "status": 200, "bodyFile": "default.json" }],
       "empty": [{ "url": "**/api/items*", "status": 200, "bodyFile": "empty.json" }],
       "error": [{ "url": "**/api/items*", "status": 500, "bodyFile": "error.json" }],
       "stress-cjk": [{ "url": "**/api/items*", "status": 200, "bodyFile": "stress-cjk.json" }]
     }
     ```
   - `ui-verify/scripts/capture.mjs` loads `routes.json` without touching a single line of product code.
3. **Existing DOM / Component Unit Tests (SSR / RSC Fallback)**:
   - When Server Components or server-side loaders fetch data before the browser can intercept requests (and Storybook is absent), add/run component tests using the repo's existing Vitest/Jest + Testing Library harness to verify all state branches (`T1.5-dom-test`).
4. **Authenticated Routes**:
   - Use ONLY a user-provided local `auth-storage.json` (listed in `.git/info/exclude`, pointed to by `.ui-studio/profile/auth.md`) or a repo's pre-existing dev mock-auth switch.
   - If neither exists and the route redirects to `/login`, do NOT hack around middleware—let `ui-verify` honestly emit `blocked:auth` for H2 human review.

## 2. Stress-CJK Fixture Content Guidelines

Include realistic edge strings in `stress-cjk.json`:
- A 40+ character Traditional Chinese heading/label (e.g., `跨部門自動化財務對帳與權限稽核儀表板設定摘要`).
- An unbroken technical identifier (`usr_01J9X8K2M4N6P8Q0R2S4T6V8W0@enterprise-subdomain.example.com`).
- Extreme formatted numbers (`NT$ 1,234,567,890.50`, `-99.98%`) to verify `tabular-nums` and non-wrapping alignment.
