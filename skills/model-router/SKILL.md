---
name: model-router
disable-model-invocation: true
description: >-
  Explicit invocation only (invoke via /model-router); do not auto-trigger.
  Routes coding, debugging, research, and documentation tasks to the most
  token-efficient model by task specialty across Antigravity, Claude Code,
  Cursor, and Codex. Use when decomposing multi-step work, choosing which model
  or subagent tier to dispatch, optimizing token spend without sacrificing
  quality, or when the user asks to assign tasks to different models
  (任務分類、模型分派、省 token 路由、子代理選型).
---

# Model Router

Dispatch each task to the best-fit vendor and abstract tier while avoiding
subagent overhead and runaway token burn.

> **Optional local adapter**: If `references/local-adapter.md` exists in this
> skill directory, read it first and apply its environment-specific guardrails
> or bridge restrictions before probing pipelines or dispatching workers.

## Workflow

### 1. Gate Check (Precedence Yield, Then `T0` Inline)

Evaluate per subagent dispatch site in strict order (never overrides the main orchestrator):

1. **Precedence Yield (Check First)**: Yield `T1–T7` routing when the user explicitly named target models/tier, OR the active skill directly owning this dispatch step declares a structured `## Model Policy` (`Scope`, `Tier`, `Diversity`, `Fallback`).
   - Fill **only** unregulated helper steps and unspecified axes (e.g., vendor topology fixed without a tier).
   - Treat casual adjectives (`"capable"`, `"strong"`, `"fast"`) as `T1–T7` hints, never as an override policy.
   - Across nested skill calls, the innermost dispatching skill governs unless its caller explicitly passed a tier/model override (`user > caller override > callee default > model-router`).
   - Never run Step 5 capability escalation above a bound `## Model Policy` tier.
2. **`T0` Local / Direct (Unregulated Steps Only)**: Do **not** spawn a subagent or switch models if any of these hold:
   - Solvable directly with deterministic local tools (`grep`, git, linters, formatters, shell scripts).
   - Completable in 1–2 tool calls with current context.
   - Context handoff would exceed the work itself.

Handle `T0` work directly on the current session model.

### 2. Classify Task by Specialty & Vendor Fit

Pick the single primary class (or split a compound request into distinct classes), resolve its abstract target tier (`fast` / `balanced` / `flagship`), and apply the vendor selection principles below:

| Class | Task Specialty | Target Tier | Vendor Selection Principles (Tie-Breakers) |
| :--- | :--- | :--- | :--- |
| `T0` | Trivial edits, 1–2 step ops, CLI/grep | **No dispatch** (run inline) | Stay on the current session model. |
| `T1` | Large repo/log scan, extraction, boilerplate, bulk triage | `fast` | Input >100K tokens or logs/PDFs -> **Google**; short triage or structured extraction -> **OpenAI** or **Anthropic**. |
| `T2` | Scoped features, unit tests, terminal test-fix loops | `balanced` *(budget: `fast`)* | Heavy CLI edit-test-verify iteration -> **OpenAI**; fast end-to-end SWE -> **Google**; strict multi-file conventions -> **Anthropic**. |
| `T3` | Visual UI/CSS bugs, Figma/screenshot-to-code, PDF/video | `balanced` *(complex visual: `flagship`; quick computer-use: `fast`)* | Screenshots, Figma, video, or large design systems -> **Google**; visual/computer-use workflows -> **OpenAI**. Pure React/Vue state/lifecycle bugs -> reclassify as `T2` or `T4`. |
| `T4` | Multi-file refactor, complex state/async debugging | `flagship` *(scoped fallback: `balanced`)* | Need >400K context across a monorepo -> **Google**; surgical cross-module refactor or deep state tracing -> **Anthropic**; complex OpenAI-ecosystem refactor -> **OpenAI**. |
| `T5` | Hard algorithms, math, subtle root-cause reasoning | `flagship` *(bounded check: `balanced`)* | Self-contained algorithms, math, or formal logic -> **OpenAI**; repo-wide root-cause reasoning -> **Google**. |
| `T6` | System architecture, security audit, critical PR review | `flagship` *(routine PR review: `balanced`)* | Cross-vendor audits run all available healthy vendors at `flagship` concurrently (via `model-council` Deep Mode or `deep-research`). |
| `T7` | Technical docs, ADRs, research synthesis, translation | `balanced` *(high-rigor docs/ADRs: `flagship`; bulk reading: `fast`)* | High-rigor docs/ADRs -> **Anthropic**; reading 20+ docs/PDFs -> **Google**; technical synthesis -> **OpenAI**. |

**Efficiency & Effort Discipline**:
- **Cache first**: On repeated read-only queries against the same repository or large spec, batch questions into one session/worker to reuse prompt/context caches.
- **Explicit effort, no silent max-burn**: Always pass the explicit `(Model + Effort)` resolved from `model-matrix.md` Section 0 rather than relying on silent CLI defaults. Never auto-select extreme-burn effort modes (`max`, `ultra`, `persistent`, or `xhigh`) unless the user explicitly asks.
- **Keep outputs short**: Instruct subagents to return structured diffs, `file:line` citations, or compact bullet lists rather than long essays.

**References**:
- Concrete vendor `(Model + Effort)` mappings and benchmark data: [references/model-matrix.md](./references/model-matrix.md) (Section 0 & Section 1).
- Symmetric 6-step dynamic pipeline discovery, bridge routing, and host invocation syntax: [references/platform-adapters.md](./references/platform-adapters.md).

### 3. Interaction & Confirmation Rule

- **Direct dispatch**: Announce the selected route in 1–2 lines (`[Class] -> <Resolved Model> (reason)`) and dispatch immediately.
- **Upward unavailability fallback gate**: Pause for brief user confirmation **only** when a target model is unavailable and the only working fallback requires moving upward to a higher tier (`fast < balanced < flagship`, see Step 6).

### 4. Compact Context Packing (Mandatory)

Never forward raw conversation history to a subagent. Pack only:

1. **Goal**: One-sentence objective and acceptance criteria.
2. **Inputs**: Exact file paths, line ranges, or distilled snippets (not whole logs).
3. **Constraints**: Stack/style rules that affect the edit.
4. **Output contract**: Concise format (e.g., diff summary, bullet findings, JSON schema) so return tokens stay minimal.

### 5. Failure Escalation Policy (Capability Failures)

When running on a lightweight or budget tier (`T1`, `T2`, `T3` fast, `T7` fast):

- Track **capability** failures (bad edits, failing tests, unmet constraints, or explicit low confidence). Do **not** count API/quota outages here—handle those under Step 6.
- On **2 consecutive failures** on the same subtask, **stop retrying** and auto-escalate once to the class's primary or next-stronger tier (`T1 -> T2`, `T2 -> T4`, `T3 fast -> T3 balanced/flagship`, `T4 -> T5/T6`).
- Pass a short **failure digest** (what was tried + exact error) so the stronger model does not repeat dead ends.
- Announce the escalation in 1–2 lines and dispatch immediately.

### 6. Shared Tier Order, Catalog Resolution & Unavailability Fallback

Canonical definitions shared by `model-router` and all skills with `## Model Policy`:

- **Abstract Tier Order**: `fast < balanced < flagship` (paired with universal effort ladder `medium / high / high`). "Upward" vs. "downward" is judged strictly by this tier order, never by list price.
- **Catalog Sync & Resolution Order**: Resolve concrete `(Model + Effort)` pairs from [references/model-matrix.md](./references/model-matrix.md) Section 0, and verify live availability, quota, and supported efforts via the symmetric discovery flow in [references/platform-adapters.md](./references/platform-adapters.md):
  - If a requested effort is unsupported by the live model, clamp downward one step and tag `[effort-clamped: <Requested> -> <Actual>]`.
  - If live discovery contains an unmapped model slug or newly unlocked effort absent from `model-matrix.md`, keep running the verified mapped entry and append `[catalog-notice]` at the end of the reply—never silently switch or edit `model-matrix.md`.
- **`[degraded]` Semantics**: Tag `[degraded: <Target> -> <Actual> (<reason>)]` **only** on forced downward substitutions caused by runtime unavailability—never when a user, policy, or caller intentionally chose `balanced` or `fast`.

When a target model is missing from a pipeline/plan, or fails at runtime (`quota_exhausted`, `429` rate limit, `5xx` outage, timeout, `model_not_found`, bridge auth/transport error):

1. **Do not retry dead slots**: Isolate the failure per `(pipeline, vendor)` (or per bridge on auth/CLI/connection failure; see [references/platform-adapters.md](./references/platform-adapters.md) Step 6) and fall back immediately. Never count outages as Step 5 capability failures.
2. **Quality-first automatic fallback chain**:
   1. **Native pipeline at target tier** (primary route).
   2. **External bridge (`*-bridge`) at the same target tier** (preserve quality tier before degrading, unless bridges are disabled by `references/local-adapter.md`).
   3. **Native same-vendor one step downward** (`flagship -> balanced -> fast`), tagged `[degraded: <Target> -> <Actual> (<reason>)]` in both the dispatch note and final summary.
   4. **Another healthy vendor** (at same or lower tier) **or graceful panel shrink** (down to minimum quorum for multi-model panels).
3. **Upward swap -> confirm first**: Never silently fall back to a tier higher than requested (`fast < balanced < flagship`); pause and ask the user first.
4. **All fallbacks exhausted -> stop cleanly**: Do not loop. Report the exact error (quota, auth, plan, or outage) and ask whether to wait, switch account/tier, or run directly on the main session model.
