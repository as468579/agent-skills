# Workflow: `doc` (Standalone Technical Document Authoring)

Author or substantially overhaul a standalone document using `references/unslop-core.md`,
one isolated document-type profile under `references/types/`, and tiered
independent review (`references/review-tiers.md`).

## Model Policy

- **Scope**: Independent review passes only (drafting and read-only helper steps fall through to `model-router`).
- **Tier**: `Review Tier A` (3 reviewers) -> `flagship`; `Review Tier B` (1 reviewer) -> `balanced`.
- **Diversity**: Prioritize vendors distinct from the drafter (`vendor != drafter`). In `Review Tier A`, when `non_drafter_vendors == 2`, assign the 3rd reviewer role to a fresh clean-context `flagship` worker from one of those non-drafter vendors; only when `reachable_vendors == 1` fall back to same-vendor clean-context workers and disclose explicitly.
- **Resolution & Fallback**: Delegate all live model discovery, bridge routing, effort clamping, and quality-first unavailability fallback to `model-router` (Step 6, `model-router/references/model-matrix.md` Section 0, and `model-router/references/platform-adapters.md`). Never silently escalate upward (`fast < balanced < flagship`).

## Core Rules

- **No Silent Type Default**: Determine `doc_type` (`study`, `design-doc`, `readme`, `api-spec`, `brief`) from context or explicit caller parameters. If uncertain, ask the user before drafting; in non-interactive runs, fail closed and report the missing parameter instead of guessing.
- **One Profile Per Run**: Load **only** `references/unslop-core.md` plus the single matching file under `references/types/<doc_type>.md`. Never load conflicting profiles together. For hybrid requests, pick one governing primary `doc_type` and confine secondary material to a clearly labeled appendix.
- **Source-Scope Lock (No Unsolicited Web Research)**: Ground every claim strictly in the active `source_scope` (`evidence-pack` | `closed-corpus` | `codebase` | `conversation`). Never invent URLs, fabricate missing facts, or silently patch evidence gaps from memory—emit a structured `ResearchPatchRequest` or mark `[UNVERIFIED GAP]`.
- **Mermaid & Visual Clarity**: Use Mermaid diagrams (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`) only when they clarify structure faster than prose. Quote node labels containing parentheses or brackets (`id["Label (Detail)"]`) and omit HTML tags inside labels.
- **Two-Tier Independent Review (Never Self-Review Alone)**: Follow `references/review-tiers.md`:
  - `study` (both `light` and `deep`), `design-doc`, `brief` -> **3 parallel independent heterogeneous reviewers** (max 2 automatic cycles).
  - `readme`, `api-spec` -> **1 independent heterogeneous reviewer** (max 2 automatic cycles).
  - Never disguise a single same-context self-check as independent multi-reviewer verification.
- **Skip Minor Edits**: Do not run `doc` mode for typo fixes, minor tweaks of fewer than 10 lines, inline code comments, or commit messages (use `commit` mode for commit messages).

## Anti-Rationalization Guardrails

| Tempting Shortcut | Required Behavior |
| :--- | :--- |
| "The user did not specify a doc type, so assume `brief` or `study`." | Ask the user when `doc_type` is ambiguous. Never apply a silent default. |
| "It is a `study` in `light` mode, so drop to 1 reviewer." | Both `light` and `deep` `study` docs require all 3 independent reviewers—undefined terms and prose flaws occur at any length. |
| "A README is short; skip the independent reviewer." | Run at least 1 independent heterogeneous reviewer on every standalone `readme` or `api-spec`. |
| "The evidence pack missed a detail; fill it in from memory." | Never invent unsourced facts. Emit a `ResearchPatchRequest` (if called by `deep-study`) or mark `[UNVERIFIED GAP]`. |
| "The resolved design-doc template is missing or unreadable; reconstruct its sections from memory." | Fail closed: stop and report the missing or unreadable template source instead of inventing sections from memory. |
| "Polished abstract nouns sound more formal." | Cut filler words, AI buzzwords, and translationese per `references/unslop-core.md`. Use direct subject-verb prose. |

## Procedure

### 0. Classify Inputs & Validate Source Scope

1. **Resolve Parameters**:
   - `doc_type`: `study` | `design-doc` | `readme` | `api-spec` | `brief` (accept caller-supplied value directly; otherwise classify from context and ask if uncertain).
   - `source_scope`: `evidence-pack` | `closed-corpus` | `codebase` | `conversation`.
   - `depth` (only when `doc_type=study`): `light` | `deep` (ask if missing; no silent default).
2. **Evidence Pack Validation** (when `source_scope=evidence-pack`):
   - Verify `contract: evidence-pack/1` in frontmatter; stop and report on version mismatch.
   - Check `as_of` date on time-sensitive topics; flag staleness before drafting.
   - Ensure every rendered factual claim maps to a `claim_id` and its `source_ids`, preserving all `conflicts[]` in substance.

### 1. Load Core Baseline & Single Type Profile

1. Read `references/unslop-core.md`.
2. Read **only** the matching profile:
   - `study` -> `references/types/study.md`
   - `design-doc` -> `references/types/design-doc.md` (and resolve the active template before drafting)
   - `readme` -> `references/types/readme.md`
   - `api-spec` -> `references/types/api-spec.md`
   - `brief` -> `references/types/brief.md`
3. Draft the document strictly according to the loaded profile's language, structure, and scope rules.

### 2. Tiered Independent Review & Refinement (Max 2 Cycles)

Follow `references/review-tiers.md`:

1. Dispatch fresh, clean-context independent reviewers resolved via `model-router` (3 parallel for `study`/`design-doc`/`brief`; 1 for `readme`/`api-spec`), enforcing the **Zero-Issue Allowed Rule** (`VERDICT: PASS` is valid when zero `Blocker`/`Major` defects exist).
2. Split any `Blocker`/`Major` findings into two buckets:
   - **Writing / Structure Defects**: Fix locally inside `write-studio` and re-verify.
   - **Evidence / Source Gaps**: Never patch from memory. Emit a structured `ResearchPatchRequest` to the upstream coordinator (`deep-study`), or if running standalone in `closed-corpus` mode, flag `[UNVERIFIED GAP]` transparently.
3. Fix `Minor` items inline without looping. Hard-stop after 2 automatic refinement cycles and list any unresolved items.

### 3. Cleanup & Deliver

1. Terminate all temporary reviewer workers before returning.
2. Output the final portable Markdown document (`.md` or Artifact). If the user explicitly asks to export to Google Docs, hand off to an optional Google Docs adapter after the Markdown is finalized.
3. Include a concise verification log in chat: `doc_type`, `source_scope`, reviewer models used (plus any `model-router` fallbacks), cycles run, and any open gaps.
