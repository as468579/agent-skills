# Render Capture, Deterministic Freeze & Sandbox Safety Protocol

## 1. Single-Process Server Lifecycle (Sandbox & Windows Safe)

Never start a dev server in one shell command and probe it in a second command (on Windows sandboxes, a server started in one command is unreachable from later commands and can leave orphan process trees).

`scripts/capture.mjs` runs the entire lifecycle inside **one single Node process**:
1. **Reuse First**: If `--url` is already reachable on `localhost`/`127.0.0.1`, reuse it and do NOT spawn a new server.
2. **Ephemeral Port Allocation**: Bind `net.createServer().listen(0)` to find a guaranteed free port (prevents Port 3000 conflicts).
3. **Iteration Dev Server**: Spawn the repo's `dev` command (from `.ui-studio/profile/commands.json`) with `PORT=<freePort>` and poll HTTP readiness (timeout 45s). Save full `build` for `ui-studio finalize` so Next.js/Nuxt iterations stay fast.
4. **Guaranteed Teardown (`finally`)**:
   - Windows: `taskkill /T /F /PID <pid>` (kills the entire Node/Vite/Next child tree).
   - POSIX: spawn with `detached: true` and send `process.kill(-pid, 'SIGTERM')` -> `SIGKILL`.

## 2. Deterministic Render Freeze (Eliminate Flaky Captures)

Before running DOM geometry/contrast probes or taking any screenshot:
1. Emulate `reducedMotion: 'reduce'`, fixed `locale` (`zh-TW` or contract locale), and fixed `timezoneId` (`Asia/Taipei`).
2. Inject deterministic freeze CSS disabling animations, transitions, and blinking carets (`*, *::before, *::after { animation-duration: 0s !important; transition-duration: 0s !important; caret-color: transparent !important; }`).
3. Wait for `document.fonts.ready` and decode visible `<img>` elements (`img.decode()`).
4. **CJK Font Check**: Run `document.fonts.check('16px "Noto Sans TC"')` (or active font). If headless OS lacks CJK fonts, record `env_flags.push("env:font-missing")`—never flag headless tofu glyphs as a UI defect.

## 3. Offline Sandbox External-Request Stubbing

In no-network sandboxes, external Google Fonts, CDN avatars, Unsplash images, or analytics scripts hang `networkidle` and trigger false broken-image errors:
- Intercept all non-localhost requests (`!(host in {localhost, 127.0.0.1, ::1})`).
- Fulfill external image requests with an instant `1x1` neutral inline SVG stub and external font/analytics requests with HTTP `200` empty CSS/JS, recording `env_flags.push("env:offline-stubbed")`.

## 4. Auth-Redirect Preflight & Error Overlay Detection

1. **Auth Wall Check**: After navigating to `target_route`, compare `page.url()` pathname against expected route AND check for login forms (`input[type="password"]` when route is not `/login`). If redirected to auth, immediately emit `env_flags: ["blocked:auth"]` and abort layout pass (no false passes on `/login`).
2. **Dev Error Overlay Check**: Query `<nextjs-portal>`, `vite-error-overlay`, `#webpack-dev-server-client-overlay`, and captured `console.error` / Hydration mismatch strings -> emit `P0` `V-06`.

## 5. App Shell Scroll & Portal Micro-Interactions

- Inspect both `document.documentElement` and primary scrollable panes (`[data-scroll-container], main`) for clipped headers or horizontal overflow (`scrollWidth > clientWidth + 1`).
- Execute each `contract.interactions[]` step (`click` -> assert expected overlay role visible -> press `Escape` -> assert dismissed); failures emit `P1` `V-12`.
- Mask sensitive PII selectors (if declared in `profile/auth.md`) before saving screenshots.
