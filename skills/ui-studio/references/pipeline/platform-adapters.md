# Cross-Platform Execution & Isolation Adapters

`ui-studio` lives in one canonical Open Agent Skills root (`~/.agents/skills/ui-studio/`) and relies only on generic agent capabilities (read, write, shell, optional browser, optional subagent). Use the active platform section below only for orchestration, critic isolation, and browser selection.

## 1. Antigravity

- **Skill Discovery**: Native support for `~/.agents/skills/`.
- **Orchestration**: Drive `node "<ui-studio-dir>/scripts/run.mjs" next/gate` in the main session or via `run_workflow` Python pipeline.
- **Critic Isolation (`L1`)**: Spawn a fresh read-only subagent (`invoke_subagent` with `research` or read-only role, passing ONLY whitelisted artifact paths: `workflows/critic.md`, `references/critic/rubric-c-ids.md`, `01-spec.md`, `.ui-studio/profile/tokens.md`, `03-verify.json` summary, and <=6 screenshots — NEVER `SKILL.md` or `workflows/build.md`). Confirm with user before using flagship models or >=3 parallel subagents.
- **Visual Concept Preview**: Invoke the built-in `image-generator` subagent to generate labeled visual preview image(s) for H1 concept confirmation and every UI option comparison (saving under `.ui-studio/runs/<run-id>/concepts/` and displaying directly to the user). Fall back to a rendered Browser MCP HTML mockup screenshot only if image generation is unavailable; never present UI in plain text or ASCII alone.
- **Browser Tier (`T2`)**:
  1. Prefer installed Chrome DevTools MCP (`chrome-devtools` / `a11y-debugging` skills) when active.
  2. Otherwise run single-process `scripts/capture.mjs` using repo's existing Playwright (Windows sandbox rule: server startup, probe, screenshot, and shutdown MUST happen inside the same command).
  3. Otherwise downgrade cleanly to `T1.5-dom-test` or `T1-static-only`.

## 2. Claude Code

- **Skill Discovery**: Uses `~/.agents/skills/` when configured or native `~/.claude/skills/`. Do NOT create links or copies in `~/.claude/skills/` unless the user explicitly asks.
- **Orchestration**: Run the `run.mjs next` -> stage -> `run.mjs gate` loop. (Optional user-enabled Stop hook can call `run.mjs status` to prevent premature stop before a terminal status.)
- **Critic Isolation (`L1`)**: Launch a fresh read-only `Task` subagent restricted to `Read, Grep, Glob` with whitelisted paths only.
- **Visual Concept Preview**: Use configured image-generation MCP/tool or render a standalone HTML/CSS mockup screenshot via Playwright/DevTools MCP; never present UI in plain text or ASCII alone.
- **Browser Tier (`T2`)**: Playwright/DevTools MCP -> repo Playwright -> `T1.5` -> `T1`.

## 3. OpenAI Codex

- **Skill Discovery**: Native support for `~/.agents/skills/`.
- **Orchestration**: Drive `run.mjs next` / `run.mjs gate` sequentially; `run.json` preserves full state if a session restarts.
- **Critic Isolation (`L1`/`L2`/`L0`)**: Use isolated sub-task/worker when available, or `L0` Lock-Critique protocol (lock findings from screenshots before inspecting source files; escalates to blocking H2).
- **Visual Concept Preview**: Use host image generation if available, or render an HTML/CSS mockup screenshot via repo Playwright; if unavailable, stop with `BLOCKED(visual-preview-unavailable)` rather than showing text-only UI.
- **Browser Tier (`T2`)**: Single-command `capture.mjs` with repo Playwright -> `T1.5` -> `T1`.

## 4. Cursor

- **Skill Discovery**: Native support for `.agents/skills/` and `~/.agents/skills/`.
- **Orchestration**: Drive `run.mjs next` / `run.mjs gate` in Agent Mode; `status` resumes cleanly across Composer sessions.
- **Critic Isolation (`L1`/`L0`)**: Use a separate read-only subagent/session if available; otherwise apply `L0` Lock-Critique + blocking H2.
- **Visual Concept Preview**: Use host image-generation tool if available, or render a standalone HTML/CSS mockup screenshot via Cursor Browser / Playwright MCP; never present UI in plain text or ASCII alone.
- **Browser Tier (`T2`)**: Built-in Cursor Browser / Playwright MCP -> repo Playwright -> `T1.5` -> `T1`.

## 5. Generic / Offline Fallback

- Any environment with Node >= 18 can run `run.mjs`, `sync.mjs`, `checks.mjs`, and `report.mjs` completely offline with zero package installs.
- Without subagents -> `L0` Lock-Critique + blocking H2.
- Without browser tools -> `T1.5-dom-test` or `T1-static-only` + blocking H2. Never fabricate visual verification.
- Visual concept / option previews on non-Antigravity platforms: Use the host's image-generation tool if available, else render a standalone HTML/CSS visual mockup screenshot via Browser MCP or repo Playwright. If neither image generation nor visual rendering is available, **stop and report `BLOCKED(visual-preview-unavailable)`**—never fall back to plain-text or ASCII UI presentation.

## 6. Windows PowerShell 5.1 Hygiene

- Prefer `npm.cmd` / `pnpm.cmd` / `npx.cmd` when execution policy blocks `.ps1` shims.
- Read and write all files with explicit UTF-8 encoding to protect Traditional Chinese (zh-TW) copy.
- Always terminate spawned dev-server process trees using `taskkill /T /F /PID <pid>` on Windows (and `-pid` process group kill on POSIX).
