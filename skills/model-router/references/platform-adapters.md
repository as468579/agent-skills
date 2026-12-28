# Cross-Platform Pipeline Resolution & Dispatch Adapters

Symmetric pipeline resolution across native host backends and external `*-bridge` MCP servers (such as `codex-bridge` or future `agy-bridge`), followed by per-host invocation syntax.

---

## 1. Symmetric 6-Step Dynamic Pipeline Resolution

Apply this exact 6-step protocol on every host before dispatching single- or multi-model work:

1. **Probe & Filter**:
   - Scan the host's native pipeline plus all currently registered `*-bridge` MCP servers.
   - If `references/local-adapter.md` exists and disables external bridges (or restricts specific bridges), skip all disabled bridges immediately.
   - **Anti-loop protection**: Always ignore any bridge that loops back to the current host—specifically ignore `agy-bridge` when running inside Antigravity, and ignore `codex-bridge` when running inside Codex.
2. **Zero-Quota Parallel Discovery**:
   - In a single turn, query the native live catalog and every surviving `*-bridge:models` endpoint concurrently (spending zero generation quota).
   - If an older bridge build does not expose `models`, fall back to `*-bridge:health` for that bridge.
3. **Native-First & Cross-Pipeline Vendor Deduplication**:
   - Prefer the host's native pipeline whenever it provides a healthy model for the target vendor.
   - Route a vendor through an external `*-bridge` only when the native pipeline lacks that vendor or its native quota is exhausted.
   - **Multi-vendor bridges**: Allow a single bridge (for example, a future `agy-bridge`) to serve multiple vendors concurrently in the same turn, tracking an independent `session_id` per vendor/slot.
   - **Unique healthy vendor counting**: Compute panel size `N`, diversity checks, quorum thresholds, and deduplication strictly by **unique healthy vendors across all pipelines** (the same vendor reachable on both native and bridge pipelines counts as 1 vendor).
4. **Parameter Translation**:
   - Look up the target abstract tier (`fast` / `balanced` / `flagship`) in [model-matrix.md](./model-matrix.md) Section 0, then always pass the **exact live-discovered model ID** returned in Step 2 (never a guessed slug).
   - If the live model does not support the requested reasoning effort, clamp downward one step and tag `[effort-clamped: <Requested> -> <Actual>]`.
   - If live discovery surfaces an unmapped model or newly unlocked effort absent from `model-matrix.md`, keep running the verified mapped entry and append `[catalog-notice]` without silently editing `model-matrix.md`.
5. **Same-Turn Parallel Dispatch & Read-Only**:
   - Issue all native and external `*-bridge` calls in the **same turn**.
   - Enforce read-only execution for analysis, research, and review workers.
   - Pass `cwd` **only** when the task requires inspecting local repository code/files; omit `cwd` for conceptual or self-contained prompts.
6. **Fine-Grained Fault Isolation & Non-Blocking Resume**:
   - **Per-`(pipeline, vendor)` isolation**: On `quota_exhausted` or `429`/rate-limit, mark **only `(pipeline, vendor)`** temporarily unavailable—never taint other healthy vendors served through the same bridge.
   - **Bridge-wide isolation**: Mark an entire `*-bridge` unavailable only on `auth_required`, `cli_not_found`, or connection/transport failure.
   - **Quality-first fallback**: Follow [SKILL.md](../SKILL.md) Step 6 (`native target tier -> external bridge same target tier -> native same-vendor one-step downward [degraded] -> another healthy vendor or shrink`). Never silently escalate upward (`fast < balanced < flagship`).
   - **Round 2 `resume` resilience**: If a Round 2 `resume` call fails or lacks a valid `session_id`, retain that candidate's valid Round 1 answer and continue without blocking.

### External `*-bridge` MCP Call Contract
Bridges follow a symmetric read-only interface:
- **Discovery**: `<bridge>:models` (zero quota; fallback `<bridge>:health`).
- **Round 1**: `<bridge>:ask` with `prompt`, exact live `model`, explicit `reasoning_effort`, and optional `cwd` (only when repo inspection is needed). Capture the returned `session_id` per vendor/slot.
- **Round 2 (optional)**: `<bridge>:resume` with `session_id`, `prompt`, same `model`/`reasoning_effort`, and `cwd` if used in Round 1.

---

## 2. Host Invocation Syntax

Verify whether the current host provides any specialized built-in subagent (e.g., read-only search/research, browser automation, or fast-explore agents) before invoking one—never assume a specialized built-in exists; fall back to the host's generic worker type when absent.

### A. Google Antigravity

- **Single Subagents (`invoke_subagent`) & Dynamic Workflows (`run_workflow`)**:
  - Abstract native tier arguments: `"inherit"` (`T0`), `"flash_lite"` (`fast`), `"flash"` (`balanced`), `"pro"` (`flagship`).
  - Prefer a host-provided read-only research or browser subagent **only if confirmed available in the current environment**; otherwise use `"self"` with explicit read-only instructions.
  - Use `run_workflow` with `parallel(..., lambda x: agent(..., model="flash_lite"))` for high-fan-out `T1` scans, aggregating at `"pro"` only when synthesis requires `T6` reasoning.
- **Multi-Agent Teams (`/swarm` — only when user invokes `/swarm` or a skill permits it)**:
  - Live discovery: `swarm(action="models", all=true)`.
  - Parallel dispatch: `swarm(action="add", name=..., model="<exact live ID>", workspace="inherit"|"share")` (`workspace="inherit"` for read-only workers; `workspace="share"` for parallel editors).
  - In-place runtime swap on quota/capacity error: `swarm(action="model", name=..., model="<replacement>")` (never `kill` and re-`add` solely to swap models).
  - Teardown: `swarm(action="kill", name=...)`.
- **Bridge anti-loop**: Discover registered `*-bridge` servers (e.g., `codex-bridge`), ignore `agy-bridge`.

### B. Claude Code

Subagents inherit the parent session model by default; always set the tier alias explicitly so trivial scans do not burn flagship quota.

| Abstract Tier | Subagent `model` Alias | Configuration Pattern |
| :--- | :--- | :--- |
| `T0` | *(do not dispatch)* | Main session |
| `fast` | `haiku` | Pin via `.claude/agents/<name>.md` (`model: haiku`) or `CLAUDE_CODE_SUBAGENT_MODEL=haiku` |
| `balanced` | `sonnet` | Daily driver; match effort from `model-matrix.md` Section 0 |
| `flagship` | `opus` | Dedicated reviewer/architect agent in `.claude/agents/` (`model: opus`) |

Example custom read-only agent (`.claude/agents/repo-scanner.md`):
```yaml
---
name: repo-scanner
description: Fast read-only codebase scan and extraction (T1).
model: haiku
tools: Read, Grep, Glob
---
```
- **Bridge compatibility**: Include any registered external `*-bridge` (e.g., `codex-bridge`, future `agy-bridge`) to add non-Anthropic vendors under Section 1.

### C. Cursor

Cursor supports explicit model pinning per custom agent in `.cursor/agents/*.md` (or `~/.cursor/agents/*.md`). Resolve concrete slugs from Cursor's live model picker matched to `model-matrix.md` Section 0 rather than hardcoding stale slugs.

- Check whether the current Cursor build provides a built-in fast exploration agent before relying on it; otherwise define a custom `readonly: true` agent pinned to a live `fast` slug.

Example custom read-only agent (`.cursor/agents/architect-reviewer.md`):
```yaml
---
name: architect-reviewer
description: Architecture & security review (T6).
model: <live-flagship-slug-from-model-picker>
readonly: true
---
```
- **Bridge compatibility**: Discover registered `*-bridge` MCP servers under Section 1 if configured.

### D. OpenAI Codex / CLI

- Resolve concrete `(model, reasoning_effort)` pairs from `model-matrix.md` Section 0 verified against the live Codex catalog rather than relying on silent CLI defaults.
- Verify which subagent or parallel worker profiles are enabled in the current Codex environment before delegating; run read-only sandboxes for analysis/review tasks.
- **Bridge anti-loop**: Discover registered `*-bridge` servers (e.g., future `agy-bridge` for Google/Anthropic vendors), ignore `codex-bridge`.
