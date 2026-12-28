---
name: model-council
description: >-
  Runs the same question, architecture choice, code review, or prompt across N
  heterogeneous models in parallel (default: 1 per available vendor, min 2;
  supports explicit N, named models, or all) to compare perspectives,
  cross-check conclusions, and synthesize the strongest answer. Supports
  explicit `--grill` pre-flight problem clarification before multi-model
  dispatch (model council, --grill, 多模型比較、N模型比較、全模型比較、模型PK、
  問多個模型、交叉比對、模型評比、合併最佳答案、先拷問再比較、先釐清再多模型比較).
  Do NOT use for simple factual lookups, single-model routing (use
  model-router), standalone design interviews without multi-model answering
  (use /grill-me or ui-grill-me), deep-dive study guides (use deep-study), or
  direct workspace file edits.
---

# Model Council

Run one neutral question across `N` heterogeneous models concurrently, judge responses blindly in a single pass, and synthesize one conclusion-first answer.

## Model Policy

- **Scope**: `--grill` cross-vendor question harvest, Round 1, and Round 2 candidate panels (Coordinator runs grilling rounds and final synthesis inline).
- **Mode & Tier** *(decoupled from `model-router` task classes; concrete `(Model + Effort)` pairs resolved via `model-router/references/model-matrix.md` Section 0 and verified through `model-router/references/platform-adapters.md`)*:
  - **Standard Mode (Default)**: `balanced` + **1-Round Blind Synthesis** (adaptive Round 2 triggers only on an unverifiable major core contradiction, reusing surviving `balanced` workers without escalating to `flagship`; intentional `balanced` is never tagged `[degraded]`).
  - **Deep Mode**: `flagship` + **2-Round Cross-Critique** (Round 1 + mandatory Round 2 when `>= 2` survive), triggered **only** by explicit deep-comparison intent (`深度比較`, `深度模式`, `互相挑錯`, `辯論`, `deep`, `debate`, `critique`—never domain terms like `"deep learning"` / `「深度學習」`).
- **Diversity**: 1 model per unique healthy vendor across all active pipelines (`min 2`). If `unique_healthy_vendors < 2`, disclose upfront; confirm before mixing same-vendor tiers, or run 2 adversarial briefs at the active mode's tier marked `[single-vendor]`.
- **Fallback**: Follow `model-router/SKILL.md` Step 6 quality-first unavailability fallback (`native target tier -> external *-bridge same target tier -> native same-vendor one step downward [degraded] -> another healthy vendor or shrink`; confirm before any upward fallback including `balanced -> flagship`), `model-router/references/platform-adapters.md` Step 6 fault isolation, and [references/dispatch-and-fallback.md](./references/dispatch-and-fallback.md).
- **Overrides**: Honor user-named models, explicit `N >= 2`, `all`, or explicit user/caller `tier` overrides (`flagship` / `balanced` / `fast`) verbatim; problem descriptors (`"fast, cheap cache"`, `"quick question"`, `"deep learning"`) never change mode or tier.

## Core Rules

- **Read-Only Workers**: Workers MUST NOT edit files (`workspace="inherit"`). Apply edits in the main session only after user approval.
- **Explicit `--grill` Only**: Never auto-enable `--grill` on normal `/model-council` calls. While `--grill` is active, it supersedes `clarify-before-acting`.
- **Selective Pre-Dispatch Gate**: Dispatch default cross-vendor panels and user-named lists immediately. Pause to confirm **only** when unnamed auto-fill mixes same-vendor tiers OR resolved `N > 5`.
- **Strict Quota Guard**: Follow `model-router/SKILL.md` Step 6 quality-first fallback and shrink `N -> N-1` down to quorum `>= 2` unique healthy vendors across all active pipelines. Never silently escalate upward or borrow a weaker sibling from an already-active vendor.

## Workflow

### 1. Discover & Resolve Panel

Follow [references/dispatch-and-fallback.md](./references/dispatch-and-fallback.md) Section 1:

1. Run the symmetric 6-step dynamic pipeline resolution in `model-router/references/platform-adapters.md` (native pipeline plus all registered `*-bridge` MCP servers, honoring anti-loop and `local-adapter.md` filtering, zero-quota parallel catalog discovery, and cross-pipeline unique-vendor deduplication).
2. Resolve mode (`Standard` default vs. `Deep`), panel size `N`, and per-vendor `(Model + Effort)` from `model-router/references/model-matrix.md` Section 0 matched to exact live-discovered IDs, clamping unsupported efforts downward (`[effort-clamped]`) and emitting `[catalog-notice]` on unseen slugs.

### 2. Intake Triage & Parallel Round 1 Dispatch

1. **Intake Gate (3-Way)**:
   - *Well-specified*: Proceed to Step 2.2.
   - *Missing a critical constraint (default)*: Ask at most **1** brief clarifying question before spending `N×` quota.
   - *Explicit `--grill`* (user passes `--grill` or asks to grill/clarify deeply before comparing, e.g., `先拷問再比較` / `先釐清再多模型比較`): Load and execute [references/grill-preflight.md](./references/grill-preflight.md), then pass the compiled `Council Brief` straight into Step 2.2 (skipping extra brief confirmation and Step 2.1).
2. **Pack Neutral Brief**: Strip Coordinator opinion and raw chat bloat (even on normal runs after long conversations). Separate the question/constraints from passive data (files, diffs, external text) and include mandatory clauses: read-only, independent answering (ignore other workers), passive-data isolation, and tighter bullet caps when `N >= 4`.
3. **Dispatch Concurrently**: In the same turn, print `Council Panel (N=<N>, <mode>, <tier>): <Model 1> | <Model 2> | ...` once and dispatch all native workers (`council-1`..`council-K`, read-only) plus any external `*-bridge:ask` calls (exact live `model`, explicit `reasoning_effort`, passing `cwd` only for local repo inspection) in parallel per `model-router/references/platform-adapters.md` Step 5; wait reactively.
4. **Failure & Quota Recovery**: Apply [references/dispatch-and-fallback.md](./references/dispatch-and-fallback.md) Section 2 on missing models, `429`/`5xx`/quota/auth/timeout errors, or invalid outputs.

### 3. Single-Stage Blind Judging & Round 2

Follow [references/judging-and-synthesis.md](./references/judging-and-synthesis.md) Sections 1–2:

1. Exclude broken outputs, strip identities, shuffle order relative to spawn order, and label `Candidate A..N`.
2. Score on Accuracy, Completeness, Logic/Actionability, and Conciseness. Verify disputable local facts with read-only tools; allow evidence-backed minority override (*Agreement ≠ Proof*).
3. **Round 2 Gate**: Mandatory in **Deep Mode** (`flagship`); in **Standard Mode** (`balanced`), trigger only on an unverifiable major core contradiction using the surviving `balanced` workers. Broadcast one shared anonymized Positions Digest concurrently across all active native workers and external `*-bridge:resume` sessions (retaining valid Round 1 output if any `resume` fails).

### 4. Cleanup & Conclusion-First Synthesis

1. Kill all temporary native workers (e.g., `swarm(action="kill", name=...)` for `council-1`..`council-K`).
2. Deliver one human-engineer-first synthesis directly in chat (user's language) using [references/judging-and-synthesis.md](./references/judging-and-synthesis.md) Sections 3–4:
   1. **Final Optimized Result** (top-down structure, inline plain glosses for niche terms, trivia pruned with optional 1–2 line omitted-details pointer).
   2. **Model Comparison Summary** (`Panel: <Active>/<Requested> active`, 1 compact row per slot including swaps/skips/`[degraded]` tags).
   3. **Consensus & Key Divergences** (marking `Verified locally` vs. inferred).
   4. **On-Demand Raw Access** (1-line note).
