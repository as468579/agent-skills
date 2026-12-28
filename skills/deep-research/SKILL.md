---
name: deep-research
description: >-
  Runs multi-model primary-source research and cross-validation across any
  domain (science, finance, law, medicine, history, engineering) to produce a
  verifiable evidence-pack.md with live-checked URLs, Evidence Families, AS_OF
  dates, preserved source conflicts, and a prerequisite concept graph. Supports
  Light/Deep coverage and full/delta incremental patching. Do NOT use for quick
  one-sentence factual lookups, local codebase exploration, or writing polished
  study guides or long-form documents (use direct answers, codebase tools,
  deep-study, or write-doc instead) (一手資料查證、多模型查核、深度查證、
  整理證據包、事實核對、來源驗證、交叉驗證資料、deep research,
  primary-source verification, evidence pack, multi-model fact check).
---

# Deep Research

Collect, cross-verify, and structure primary-source evidence across any domain using a multi-model panel, outputting a portable `evidence-pack.md` (`contract: evidence-pack/1`).

## Model Policy

- **Scope**: Multi-model primary-source retrieval panels (`mode=full` and `mode=delta`; non-panel helper steps fall through to `model-router`).
- **Tier**: `flagship` across **both `Light` and `Deep`** modes (resolved via `model-router/references/model-matrix.md` verified against live catalogs).
- **Diversity**: `1/vendor (min 2)` for `mode=full` and `light -> deep` upgrades; `1–2` distinct vendors for narrow 1–4 gap `mode=delta` patches.
- **Fallback**: Follow `model-router` Step 6 shared definitions (`live catalog -> model-router/references/model-matrix.md`, lateral/downward fallback tagged `[degraded: <Target> -> <Actual> (<reason>)]`, confirm only before upward fallback).

## Core Rules

- **Verify, Never Write Long Prose**: Produce structured, traceable evidence (`evidence-pack.md`). Do not turn the output into a polished tutorial or essay—hand that off to `write-doc`.
- **Same Verification Rigor for Light and Deep**: `depth` (`light` | `deep`) controls **coverage breadth** (`core` axioms/structure vs. `core` + `extended` edge cases/failure modes), never verification strictness. Both modes require multi-model cross-checking and live URL verification.
- **No Silent Depth Default**: When invoked standalone without `depth`, ask the user whether they want `Light` (core structure and foundational facts) or `Deep` (full coverage including edge cases, failure modes, and competing views). In non-interactive runs, fail closed and report the missing parameter rather than guessing.
- **Zero Fabricated URLs & Evidence Families**: Cite only URLs retrieved and inspected during this run. Group syndicated reports of one upstream paper, law, standard, or release into a single **Evidence Family**. Never flatten source contradictions—record every side with its `AS_OF` date and context.
- **Read-Only Workspace**: Research workers MUST NOT edit workspace files (`workspace="inherit"`). Only the coordinator writes the `evidence-pack.md` artifact.
- **Dynamic Panel & Strict Cost Guard**: Default to 1 `flagship` model per distinct reachable vendor (`min 2` for `mode=full` / `light -> deep`; `1–2` for narrow 1–4 gap `mode=delta`). Pause to confirm only if auto-filling mixes strong/weak tiers from the same vendor or resolved `N > 5`. On quota/outage errors, swap laterally/downward or shrink gracefully; never silently upgrade upward to a higher tier.

## Anti-Rationalization Guardrails

| Tempting Shortcut | Required Behavior |
| :--- | :--- |
| "I already know this field well; skip multi-model retrieval." | Always run live cross-vendor retrieval to verify current primary sources, exact numbers, and blind spots. |
| "Light mode is short; run 1 model only." | Light mode trims claim scope to `tier: core`, not verification independence. Keep the multi-model panel. |
| "Three articles state the same number, so it is corroborated." | Trace upstream provenance. Summaries of one upstream paper or release count as **one** Evidence Family. |
| "The arXiv/RFC URL pattern is obvious; fill it from memory." | Never reconstruct URLs from memory. Record unverified items explicitly under `gaps[]`. |
| "Sources disagree; pick the consensus view for cleanliness." | Preserve the contradiction in `conflicts[]` with exact sources, versions, and `AS_OF` dates. |
| "The user asked for a `delta` patch; re-run full research to be safe." | In `mode=delta`, investigate ONLY the requested gap IDs or `extended` upgrade tier and preserve verified entries. |

## Workflow

### 0. Resolve Scope, Depth, Mode, and Time Anchor

1. **Resolve Inputs**:
   - `topic` & `scope_boundary`: Confirm explicit in-scope and out-of-scope bounds (caller may pass them directly).
   - `depth`: `light` | `deep` (ask if missing; no silent default).
   - `mode`: `full` (default for new topics) | `delta` (requires an existing `evidence-pack.md` plus a `ResearchPatchRequest` or a `light -> deep` upgrade flag).
   - `coverage_facets` *(optional caller parameter)*: e.g., `[problem, assumption, structure, illustration]` when requested by `deep-study` so `claims[]` also tags optional `kind` and `applies_to` columns without adding overhead to standalone runs.
   - `AS_OF`: Anchor all temporal queries to the actual current date from runtime context.
2. **Staleness Check (`mode=delta`)**: Inspect the existing `evidence-pack.md` header (`contract: evidence-pack/1`, `as_of`, `pack_rev`). Reject incompatible contract versions explicitly.

### 1. Multi-Model Parallel Retrieval (Hybrid Sharding)

Follow [references/dispatch-and-sharding.md](./references/dispatch-and-sharding.md):

1. Discover live models (native panel + optional external read-only MCP vendors such as `codex-bridge`) and resolve panel size `N`.
2. **If `mode=full`**: Assign Hybrid Sharding concurrently across all `N` workers in a single turn:
   - **Shared Core (~25%)**: All `N` workers verify primary definitions, foundational axioms/rules, prerequisite concepts, and top Tier-1 primary sources independently for cross-model blind-spot detection.
   - **Specialized Tracks (~75%)**:
     - `depth=light`: Shard strictly `tier: core` dimensions (foundational definitions/axioms, core structural mechanics, major verified claims, and top-level disputes).
     - `depth=deep`: Add `tier: extended` dimensions (boundary conditions, failure modes, quantitative derivations/data, competing frameworks, and subtle misconceptions).
3. **If `mode=delta`**:
   - Dispatch focused queries strictly for the items in `ResearchPatchRequest` (or `tier: extended` gaps during a `light -> deep` upgrade). Use 1–2 distinct vendors for narrow factual patches, or full `N` for a `light -> deep` upgrade.
4. Enforce compact worker packets and handle quota/outage failures via in-place lateral/budget swap or graceful shrinking.

### 2. Reconcile Evidence & Build Prerequisite Graph

Follow [references/evidence-pack-schema.md](./references/evidence-pack-schema.md):

1. **Cross-Check Shared Core**: Reconcile claims across models. Treat agreement as a signal, not proof—verify disputable claims directly against primary sources.
2. **Deduplicate Evidence Families**: Map every source to `Tier 1` (primary: original papers, laws/statutes, official specs/standards, canonical datasets/repos) or `Tier 2` (authoritative secondary: peer-reviewed surveys, canonical textbooks), grouping shared upstream origins under one `evidence_family_id`.
3. **Build Prerequisite Concept Graph (`concepts[]`)**: List every essential domain term with its exact definition, English term (when applicable), source IDs, and `prereqs[]` in topological order so downstream writers can define every term before using it.
4. **Preserve Conflicts & Gaps**: Record irreconcilable primary-source disagreements in `conflicts[]` and any unverified detail in `gaps[]`. Never paper over missing evidence.

### 3. Cleanup & Deliver `evidence-pack.md`

1. **Cleanup**: Terminate any temporary Swarm/subagent workers before finalizing.
2. **Write `evidence-pack.md`**:
   - In `mode=full`, write a complete `evidence-pack.md` (`contract: evidence-pack/1`, `pack_rev: 1`) to the run's artifact/output path.
   - In `mode=delta`, patch only affected entries in `evidence-pack.md`, increment `pack_rev`, record patched claim IDs, and never erase previously verified entries unless directly invalidated by stronger Tier-1 evidence.
3. **Chat Summary (Standalone Runs)**: Return a clickable link to `evidence-pack.md`, panel/fallback log (`Panel: X/N active`), verified Tier-1 source count, preserved conflicts, and open `gaps[]`.
