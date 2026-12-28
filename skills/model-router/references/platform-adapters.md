# Cross-Platform Dispatch Adapters

Map the `T0–T7` task classes to each platform's native model-routing mechanism.

---

## 1. Google Antigravity

Antigravity supports three native routing mechanisms:

### A. Single Subagents (`invoke_subagent`) & Dynamic Workflows (`run_workflow`)
Both accept abstract tier values: `"inherit"`, `"flash_lite"`, `"flash"`, `"pro"`.

| Task Class | `Model` / `model` Argument | Suggested Agent Type |
| :--- | :--- | :--- |
| `T0` | *(do not dispatch)* | Main agent |
| `T1` | `"flash_lite"` | `research` (read-only) or `self` |
| `T2`, `T7` | `"flash"` | `self` (edits/tests) or `research` (docs/research) |
| `T3` | `"flash"` (routine UI) / `"pro"` (complex visual) | `self` or `browser` (`"flash"` default) |
| `T4`, `T5`, `T6` | `"pro"` | `self` or custom verifier subagent |

- Use `run_workflow` with `parallel(..., lambda x: agent(..., model="flash_lite"))` for high-fan-out scans (`T1`), then aggregate with `"pro"` only if synthesis requires `T6` reasoning.
- Note: Antigravity's built-in **Orchestrator** mode already pairs a planner (`Neon`/`Carbon`) with an executor (`Hydrogen`); this skill adds explicit `flash_lite` offloading and strict context-packing gates on top.

### B. Multi-Agent Teams (`/swarm` — Only When User Invokes `/swarm`)
`/swarm` allows pinning exact model names via `swarm(action="add", model="...")` (check available models with `swarm(action="models")` inside an active swarm).
- Map directly to exact models from `model-matrix.md` (e.g., `Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, or enabled Claude/GPT models).
- Use `workspace="share"` for parallel editing workers and `workspace="inherit"` for read-only scanners/verifiers.

---

## 2. Claude Code

Subagents inherit the parent session model by default; always override explicitly to avoid running `Opus` on trivial scans.

| Task Class | Subagent `model` Value | Configuration Pattern |
| :--- | :--- | :--- |
| `T0` | *(do not dispatch)* | Main session |
| `T1`, `T7` (budget) | `haiku` | Pin via `.claude/agents/<name>.md` frontmatter (`model: haiku`) or `CLAUDE_CODE_SUBAGENT_MODEL=haiku` |
| `T2`, `T3`, `T7` | `sonnet` | Daily driver; adjust effort (`low`/`medium`) for simple `T2` |
| `T4`, `T5`, `T6` | `opus` | Dedicated reviewer/architect agent in `.claude/agents/` with `model: opus` |

Example custom agent (`.claude/agents/repo-scanner.md`):
```yaml
---
name: repo-scanner
description: Fast read-only codebase scan and extraction (T1).
model: haiku
tools: Read, Grep, Glob
---
```

---

## 3. Cursor

Cursor supports explicit model pinning per custom agent in `.cursor/agents/*.md` (or `~/.cursor/agents/*.md`) and Auto mode routing.

| Task Class | Recommended `.cursor/agents/` `model` Slug |
| :--- | :--- |
| `T1` | `gemini-3.5-flash-lite`, `claude-haiku-5-5`, or `gpt-6-luna` (or built-in `Explore` fast pool) |
| `T2` | `claude-sonnet-5-5`, `gpt-6.2-sol`, or `gemini-4-hydrogen` |
| `T3` | `gemini-4-neon` or `gpt-6.1-terra` (visual/multimodal), or `gemini-3.8-flash` |
| `T4` | `claude-opus-5-5`, `gemini-4-neon`, or `gpt-6.2-astra` |
| `T5` | `gpt-6.3-astra` / `gpt-6.2-astra` or `gemini-4-carbon` |
| `T6` | `gemini-4-carbon`, `claude-opus-5-5`, or `gpt-6.3-astra` |
| `T7` | `claude-sonnet-5-5`, `gpt-6.2-sol`, or `gemini-3.8-flash` |

Example custom agent (`.cursor/agents/architect-reviewer.md`):
```yaml
---
name: architect-reviewer
description: Architecture & security review (T6).
model: gemini-4-carbon
readonly: true
---
```
*(Exact slug strings vary by Cursor release; select the closest active slug from Cursor's model picker.)*

---

## 4. OpenAI Codex / CLI & API Routers

When operating purely inside the OpenAI ecosystem:

| Task Class | OpenAI Model Mapping |
| :--- | :--- |
| `T1` | `gpt-6-luna` (fallback: `gpt-5.6-luna`) |
| `T2`, `T7` | `gpt-6.2-sol` (fallback: `gpt-6.1-sol`) |
| `T3` | `gpt-6.1-terra` (visual / computer-use) |
| `T4` | `gpt-6.2-astra` (or `gpt-6.3-astra` for complex multi-file debugging) |
| `T5`, `T6` | `gpt-6.2-astra` (bounded triage) -> `gpt-6.3-astra` (deep reasoning / architecture) |

---

## 5. Graceful Degradation & Unavailability Handling

Handle both **static unavailability** (plan/platform lacks a vendor) and **runtime unavailability** (`quota_exhausted`, `429`, `5xx`, timeout, deprecated slug):

1. **Fallback chain (same-cost or cheaper first)**:
   - Exact **Primary model** -> **Same-class cross-vendor alternative** -> **Same-class Budget model** -> **Platform Fallback Tier** (`flash_lite/haiku` -> `flash/sonnet` -> `pro/opus`).
   - Auto-switch when target tier is equal or lower, and log forced downward substitutions as `[degraded: <Target> -> <Actual> (<reason>)]` in the dispatch note and final summary.
2. **Protect against silent cost spikes**:
   - If the only working fallback requires moving upward to a higher tier (`fast < balanced < flagship`), **pause and ask the user** before switching.
3. **Separate outages from capability failures**:
   - Mark the failing model unavailable for the rest of the session instead of retrying it or triggering Step 5 capability escalation.
4. **Platform-specific runtime recovery**:
   - **Antigravity (`invoke_subagent`)**: Auto-switch laterally or downward on unavailability (`[degraded: <Target> -> <Actual> (<reason>)]`); stop and ask the user only for `browser` subagent failures or when the only working fallback requires moving upward to a higher tier.
   - **Antigravity (`/swarm`)**: When a worker hits quota/capacity, use `swarm(action="model", ...)` to switch it to an available equivalent model while preserving its conversation (never `kill` and re-`add` just for a model swap), and ask first if moving up to a Flagship model.
   - **Claude Code / Cursor**: Swap the custom agent's `model` frontmatter or fall back to an available same-tier slug; if all subagent tiers are exhausted, report the block and ask whether to continue on the main session model.
5. **Total exhaustion**:
   - If no viable fallback works, stop immediately and report the exact blocker (quota, plan restriction, or outage) so the user can decide next steps.
