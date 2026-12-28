---
name: model-router
description: >-
  Routes coding, debugging, research, and documentation tasks to the most
  token-efficient model by task specialty across Antigravity, Claude Code,
  Cursor, and Codex. Use when decomposing multi-step work, choosing which model
  or subagent tier to dispatch, optimizing token spend without sacrificing
  quality, or when the user asks to assign tasks to different models
  (任務分類、模型分派、省 token 路由、子代理選型).
---

# Model Router

Dispatch each task to the best-fit model by specialty while avoiding subagent
overhead and runaway token burn.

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

### 2. Classify Task by Specialty

Pick the single primary class (or split a compound request into distinct classes):

| Class | Task Specialty | Default Route (`(Model + Effort)`) | Platform Fallback Tier |
| :--- | :--- | :--- | :--- |
| `T0` | Trivial edits, 1–2 step ops, CLI/grep | **No dispatch** (run directly) | `inherit` |
| `T1` | Large repo/log scan, extraction, boilerplate, bulk triage | `Gemini Helium (Medium)` / `gpt-6.1-terra (medium)` / `Claude Sonnet 5.5 (Medium)` | `flash_lite` / `haiku` |
| `T2` | Scoped features, unit tests, terminal test-fix loops | `Gemini 4 Neon (High)` / `gpt-6.2-sol (high)` / `Claude Opus 5.5 (High)` | `flash` / `sonnet` |
| `T3` | Visual UI/CSS bugs, Figma/screenshot-to-code, PDF/video | `Gemini 4 Neon (High)` or `gpt-6.1-terra (medium)` | `pro` or `flash` |
| `T4` | Multi-file refactor, complex state/async debugging | `Claude Opus 5.5 (High)` or `Gemini 4 Carbon (High)` / `Gemini 4 Neon (High)` | `pro` / `opus` |
| `T5` | Hard algorithms, math, subtle root-cause reasoning | `gpt-6.3-astra (high)` or `Gemini 4 Carbon (High)` / `gpt-6.2-sol (high)` | `pro` / `opus` |
| `T6` | System architecture, security audit, critical PR review | `Gemini 4 Carbon (High)`, `Claude Opus 5.5 (High)`, or `gpt-6.3-astra (high)` | `pro` / `opus` |
| `T7` | Technical docs, ADRs, research synthesis, translation | `Claude Opus 5.5 (High)` / `gpt-6.2-sol (high)` / `Gemini 4 Neon (High)` | `flash` / `sonnet` |

- For exact vendor `(Model + Effort)` mappings, verified quantitative benchmarks (`AA v5.1.1`, `Terminal-Bench 4.1`, `LiveBench`), and selection tie-breakers, read [references/model-matrix.md](./references/model-matrix.md).
- For exact dispatch syntax on Antigravity, Claude Code, Cursor, or Codex, read [references/platform-adapters.md](./references/platform-adapters.md).

### 3. Interaction & Confirmation Rule

- **Direct dispatch**: Announce the selected route in 1–2 lines (`[Class] -> Model (reason)`) and dispatch immediately.
- **Upward unavailability fallback gate**: Pause for brief user confirmation **only** when a target model is unavailable and the only working fallback requires moving upward to a higher tier (`fast < balanced < flagship`, see Step 6).

### 4. Compact Context Packing (Mandatory)

Never forward raw conversation history to a subagent. Pack only:

1. **Goal**: One-sentence objective and acceptance criteria.
2. **Inputs**: Exact file paths, line ranges, or distilled snippets (not whole logs).
3. **Constraints**: Stack/style rules that affect the edit.
4. **Output contract**: Concise format (e.g., diff summary, bullet findings, JSON schema) so return tokens stay minimal.

### 5. Failure Escalation Policy (Capability Failures)

When running on a budget or lightweight model (`T1`, `T2`, `T3` budget, `T7` budget):

- Track **capability** failures (bad edits, failing tests, unmet constraints, or explicit low confidence). Do **not** count API/quota outages here—handle those under Step 6.
- On **2 consecutive failures** on the same subtask, **stop retrying** and auto-escalate once to the class's Primary or next-stronger model (`T1 -> T2`, `T2 -> T4`, `T3 budget -> T3 primary`, `T4 -> T5/T6`).
- Pass a short **failure digest** (what was tried + exact error) so the stronger model does not repeat dead ends.
- Announce the escalation in 1–2 lines and dispatch immediately.

### 6. Shared Tier Order, Catalog Resolution & Unavailability Fallback

Canonical definitions shared by `model-router` and all skills with `## Model Policy`:

- **Abstract Tier Order**: `fast < balanced < flagship` (paired with universal effort ladder `medium / high / high`). "Upward" vs. "downward" is judged strictly by this tier order, never by list price.
- **Catalog Sync & Resolution Order**: Resolve concrete `(Model + Effort)` pairs from [references/model-matrix.md](./references/model-matrix.md) Section 0, and verify availability, remaining quota, and supported efforts against live discovery (`swarm(action="models", all=true)` / `codex-bridge:models`) before dispatching:
  - If a requested effort is unsupported by the live model, clamp downward one step (`[effort-clamped: <Requested> -> <Actual>]`).
  - If live discovery contains a new model slug or newly unlocked effort not yet in `model-matrix.md`, keep running the verified mapped model and append `[catalog-notice]` at the end of the reply—never silently edit `model-matrix.md` or guess `balanced`/`fast` tiers from raw catalog order.
- **`[degraded]` Semantics**: Tag `[degraded: <Target> -> <Actual> (<reason>)]` **only** on forced downward substitutions caused by runtime unavailability—never when a user, policy, or caller intentionally chose `balanced` or `fast`.

When a target model is missing from the platform/plan, or fails at runtime (`quota_exhausted`, `429` rate limit, `5xx` outage, timeout, `model_not_found`):

1. **Do not retry dead models**: Mark the model unavailable for this session and fall back immediately (do not treat outages as capability failures).
2. **Lateral or downward swap -> auto-switch**: Fall back in order: (a) same-tier alternative from another available vendor, (b) one-step-downward tier from the failed vendor, (c) platform fallback tier (`flash_lite/haiku` -> `flash/sonnet` -> `pro/opus`). Tag downward substitutions `[degraded: <Target> -> <Actual> (<reason>)]` in the dispatch note and final summary.
3. **Upward swap -> confirm first**: Never silently fall back to a tier higher than requested (`fast < balanced < flagship`); pause and ask the user first.
4. **All fallbacks exhausted -> stop cleanly**: Do not loop. Report the exact error (quota, plan, or outage) and ask whether to wait, switch account/tier, or run directly on the main model.
