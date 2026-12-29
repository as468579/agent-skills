---
name: deep-study
disable-model-invocation: true
description: >-
  Explicit invocation only (invoke via /deep-study); do not auto-trigger.
  Coordinates end-to-end learning of any unfamiliar topic or domain (finance,
  law, medicine, physics, history, engineering, AI) from first principles for an
  intelligent adult with zero prior background. Asks Light vs. Deep (no silent
  default), scopes broad fields via a knowledge map first, runs multi-model
  primary-source verification (deep-research), renders a clear logically stacked
  study document with triple independent review (write-studio, mode=doc,
  doc_type=study-guide), and exports to Google Docs only when requested. Do NOT use
  for quick one-sentence definitions, pure fact-checking without a study
  document (use deep-research), or writing/rewriting documents from existing
  material without new web research (use write-studio) (深入學習、系統學習、
  從頭搞懂、零基礎學知識、第一性原理學習、完整學習文件、教我這個領域、
  deep study, learn from zero, first-principles study guide).
---

# Deep Study (v2)

Coordinate `deep-research` and `write-studio` (`mode="doc"`, `doc_type="study-guide"`) to produce a verifiable, logically stacked, easy-to-read Markdown study document for an intelligent adult with zero prior background in the target domain.

## Core Rules

- **Thin Coordinator Only**: Do not duplicate research sharding rules or writing/review rubrics here. Delegate primary-source collection to sibling skill `deep-research` (`skills/deep-research/SKILL.md`) and study writing plus triple independent review to sibling skill `write-studio` (`skills/write-studio/SKILL.md`, invoked with `mode="doc"` and `doc_type="study-guide"`).
- **No Silent Depth Default**: Every run requires an explicit `depth`:
  - **`Light` (輕量)**: Introductory basic architecture and initial cognition; lower density (`tier: core` claims).
  - **`Deep` (深度學習)**: Systematic, structured mastery of the full system; higher density (`tier: core` + `extended` claims).
  - If the user did not specify `Light` or `Deep`, ask before starting research (see [references/coordination-and-adapters.md](./references/coordination-and-adapters.md)). In non-interactive runs, fail closed and report the missing parameter.
- **Same Verification Rigor in Both Modes**: Both `Light` and `Deep` run multi-model primary-source verification (`deep-research`) AND triple independent heterogeneous review (`write-studio` `mode="doc"`, Tier A).
- **Dynamic Scoping**: Concrete or well-scoped topics start immediately after `depth` is confirmed. Unbounded whole fields (e.g., *"finance"*, *"quantum mechanics"*, *"constitutional law"*) first show a concise knowledge map and confirm explicit in-scope / out-of-scope boundaries before spending multi-model quota.
- **Bounded Cross-Stage Refinement (Max 2 Automatic Cycles)**: Coordinate up to 2 automatic refinement cycles across `write-studio` (`mode="doc"`, `doc_type="study-guide"`) and `deep-research` (`mode=delta`). Never exceed 2 automatic cycles; if `Blocker` or `Major` gaps remain after Cycle 2, surface them transparently in the document and ask the user whether to authorize another pass.
- **Markdown Default + Optional Google Docs**: Deliver a clean portable Markdown document (`.md` / Artifact) by default. Export to Google Docs **only** when the user explicitly requests it.

## Anti-Rationalization Guardrails

| Tempting Shortcut | Required Behavior |
| :--- | :--- |
| "The user didn't pick Light or Deep; default to Deep." | Never assume depth. Ask explicitly before dispatching research. |
| "Light mode is introductory; skip multi-model research or drop to 1 reviewer." | Keep multi-model primary-source research and all 3 independent reviewers in both Light and Deep; only coverage breadth and density change. |
| "Pass research notes to `write-studio` via chat summary." | Always hand off via the structured `evidence-pack.md` file (`contract: evidence-pack/1`) so verified URLs, prerequisite order, and conflicts stay intact. |
| "Reviewer found a missing primary source; patch it from memory." | Route every evidence gap through `deep-research` (`mode=delta`) using `ResearchPatchRequest`, then revise only affected sections in `write-studio` (`mode="doc"`, `doc_type="study-guide"`). |
| "The user asked about all of economics; write a giant encyclopedia." | Pause with a concise knowledge map and confirm boundaries before researching. |

## Workflow

Follow [references/coordination-and-adapters.md](./references/coordination-and-adapters.md) for cross-platform invocation and adapters:

### 0. Depth Gate & Dynamic Scope Map

1. **Depth Check**: If `Light` or `Deep` is not explicitly stated in the request, ask the user to choose (no silent default).
2. **Scope Check**:
   - Concrete/scoped topic -> record `scope_in` / `scope_out` and proceed immediately.
   - Unbounded whole field -> present a concise knowledge map of sub-areas and confirm boundaries with the user before Step 1 (combine with the Depth question in one turn if both are needed).
3. **Time Anchor**: Capture the runtime current date (`AS_OF`).

### 1. Multi-Model Primary-Source Research (`deep-research`, `mode=full`)

1. Read and execute sibling skill `deep-research` (`skills/deep-research/SKILL.md`) with `{topic, scope_in, scope_out, depth, mode: "full", coverage_facets: ["problem", "assumption", "structure", "illustration"], as_of}`.
2. Require a valid `evidence-pack.md` (`contract: evidence-pack/1`, `pack_rev: 1`) containing topological `concepts[]`, `tier`-tagged `claims[]` (with optional `kind` and `applies_to` populated for decomposition and sourced illustrations), verified `sources[]`, `conflicts[]`, and `gaps[]`.

### 2. Zero-Background Writing & Triple Review (`write-studio`, `mode="doc"`, `doc_type="study-guide"`)

1. Read and execute sibling skill `write-studio` (`skills/write-studio/SKILL.md`) with explicit caller parameters `{mode: "doc", doc_type: "study-guide", source_scope: "evidence-pack", depth, evidence_pack_path}` so `write-studio` loads `workflows/doc.md` directly and skips redundant classification prompts.
2. `write-studio` (`mode="doc"`, `doc_type="study-guide"`) drafts the study document (top-down System & Problem Decomposition + Mermaid map, 5–10 backbone Core Glossary, bottom-up Main Logical Stack with strict define-before-use, moderate paragraph pacing, dual-track illustrations, zero metaphors/ELI5/common-sense/history/quizzes, Tiered Primary References) and runs **3 parallel independent heterogeneous reviewers**.

### 3. Cross-Stage Refinement Loop (Max 2 Automatic Cycles)

- **`VERDICT: PASS`** (0 `Blocker`, 0 `Major` across all 3 reviewers): Apply any `Minor` polish inline and proceed to Step 4.
- **`WRITING_FINDINGS` only (`cycle < 2`)**: Let `write-studio` (`mode="doc"`, `doc_type="study-guide"`) revise locally and re-verify.
- **`EVIDENCE_GAPS` present (`cycle < 2`)**:
  1. Pass the structured `ResearchPatchRequest` to `deep-research` (`mode=delta`) to patch `evidence-pack.md` (`pack_rev + 1`) without redoing already-verified entries.
  2. Re-run `write-studio` (`mode="doc"`, `doc_type="study-guide"`) on affected sections and re-verify.
- **Hard Stop (`cycle == 2` with unresolved `Blocker`/`Major`)**: Halt automatically, keep unresolved conflicts/gaps explicitly flagged inside the document, and ask the user whether to authorize an additional pass.

### 4. Cleanup & Delivery

1. Confirm all temporary Swarm/subagent workers from research and review are terminated.
2. Save and link the final verified Markdown study document (plus link `evidence-pack.md` if helpful for traceability).
3. **Optional Google Docs Export**: Only if the user explicitly requested Google Docs output, run the optional Google Docs adapter in [references/coordination-and-adapters.md](./references/coordination-and-adapters.md).
4. Post a concise chat summary (natural prose, zero buzzwords): clickable file link, topic & depth (`Light`/`Deep`), section roadmap, models used for research and triple review (noting any fallbacks), refinement cycles executed, and any remaining open gaps.
