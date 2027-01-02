# Workflow: `doc` (Standalone Technical Document Authoring)

Author or substantially overhaul a standalone document using `references/unslop-core.md`,
one isolated document-type profile under `references/types/` (or a custom type
declared in `references/local-adapter.md`), and post-draft independent review
(`references/review-tiers.md`).

## Model Policy

- **Scope**: Independent review passes only (drafting and read-only helper steps fall through to `model-router`).
- **Tier**: `Review Tier A` (3 reviewers) -> `flagship`; `Review Tier B` (1 reviewer) -> `balanced`.
- **Diversity**: Prioritize vendors distinct from the drafter (`vendor != drafter`). In `Review Tier A`, when `non_drafter_vendors == 2`, assign the 3rd reviewer role to a fresh clean-context `flagship` worker from one of those non-drafter vendors; only when `reachable_vendors == 1` fall back to same-vendor clean-context workers and disclose explicitly.
- **Resolution & Fallback**: Delegate all live model discovery, bridge routing, effort clamping, and quality-first unavailability fallback to `model-router` (Step 6, `model-router/references/model-matrix.md` Section 0, and `model-router/references/platform-adapters.md`). Never silently escalate upward (`fast < balanced < flagship`).

## Core Rules

- **No Silent Type Default**: Determine `doc_type` (`study-guide`, `design-doc`, `readme`, `api-spec`, `brief`, or a custom type declared in `references/local-adapter.md`) from context or explicit caller parameters. If uncertain, ask the user before drafting; in non-interactive runs, fail closed and report the missing parameter instead of guessing.
- **One Profile Per Run**: Load **only** `references/unslop-core.md` plus the single matching file under `references/types/<doc_type>.md` (or the base profile mapped by `references/local-adapter.md`). Never load conflicting profiles together. For hybrid requests, pick one governing primary `doc_type` and confine secondary material to a clearly labeled appendix.
- **Source-Scope Lock (No Unsolicited Web Research)**: Ground every claim strictly in the active `source_scope` (`evidence-pack` | `closed-corpus` | `codebase` | `conversation`). Never invent URLs, fabricate missing facts, or silently patch evidence gaps from memory—emit a structured `ResearchPatchRequest` or mark `[UNVERIFIED GAP]`.
- **Mermaid & Visual Clarity**: Use Mermaid diagrams (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`) only when they clarify structure faster than prose. Quote node labels containing parentheses or brackets (`id["Label (Detail)"]`) and omit HTML tags inside labels.
- **Procedural Preconditions & Direct Tone**: Put prerequisites and warnings ahead of the command or step they guard, and strip ease/politeness fillers (*just, simply, easily, quickly, please*) from procedural instructions.
- **First-Time Reader Rule**: Describe the final architecture, behavior, and invariants directly. Never narrate draft revision history.
- **Anti-Rigidity Escape Valve**: If applying a stylistic sentence-craft rule makes a sentence stiffer or harder to parse, rewrite another way or keep the clearer original phrasing (without relaxing hard bans or `references/unslop-core.md` Section 3).
- **Deferred Independent Review (Never Self-Review Alone)**: Do **not** pre-load `references/review-tiers.md` before drafting. After the draft is complete, load `references/review-tiers.md` (single source of truth for reviewer counts, model tiers, and rubrics) and respect any explicit `review_policy_override` in `references/local-adapter.md`. Never disguise a same-context self-check or under-quorum review as full independent verification—if required reviewers are unavailable, mark the deliverable as incomplete review / draft status.
- **Skip Minor Edits**: Do not run `workflows/doc.md` for typo fixes, minor tweaks of fewer than 10 lines, inline code comments, or commit messages (use `commit` route for commit messages).

## Anti-Rationalization Guardrails

| Tempting Shortcut | Required Behavior |
| :--- | :--- |
| "The user did not specify a doc type, so assume `brief` or `study-guide`." | Ask the user when `doc_type` is ambiguous. Never apply a silent default. |
| "It is a `study-guide` in `light` mode, so drop to 1 reviewer." | Both `light` and `deep` `study-guide` docs require the full Tier A panel defined in `references/review-tiers.md`—undefined terms and prose flaws occur at any length. |
| "A README is short; skip the independent reviewer." | Run at least 1 independent heterogeneous reviewer on every standalone `readme` or `api-spec`. |
| "The evidence pack missed a detail; fill it in from memory." | Never invent unsourced facts. Emit a `ResearchPatchRequest` (if called by `deep-study`) or mark `[UNVERIFIED GAP]`. |
| "The resolved design-doc template is missing or unreadable; reconstruct its sections from memory." | Fail closed: stop and report the missing or unreadable template source instead of inventing sections from memory. |
| "Polished abstract nouns sound more formal." | Cut filler words, AI buzzwords, and translationese per `references/unslop-core.md`. Use direct subject-verb prose. |

## Procedure

### 0. Classify Inputs & Validate Source Scope

1. **Resolve Parameters**:
   - `doc_type`: `study-guide` | `design-doc` | `readme` | `api-spec` | `brief` | custom type from `references/local-adapter.md` (accept caller-supplied value directly; otherwise classify from context and ask if uncertain).
   - `source_scope`: `evidence-pack` | `closed-corpus` | `codebase` | `conversation`.
   - `depth` (only when `doc_type=study-guide`): `light` | `deep` (ask if missing; no silent default).
2. **Evidence Pack Validation** (when `source_scope=evidence-pack`):
   - Verify `contract: evidence-pack/1` in frontmatter; stop and report on version mismatch.
   - Check `as_of` date on time-sensitive topics; flag staleness before drafting.
   - Ensure every rendered factual claim maps to a `claim_id` and its `source_ids`, preserving all `conflicts[]` in substance.

### 1. Load Core Baseline & Single Type Profile

1. Confirm `references/unslop-core.md` and the single matching profile are loaded (loaded in parallel with `workflows/doc.md` from `SKILL.md` Step 1):
   - `study-guide` -> `references/types/study-guide.md`
   - `design-doc` -> `references/types/design-doc.md` (and resolve the single active template before drafting: explicit user path/link > `references/local-adapter.md` > `references/DESIGN-DOC.md`; fail closed if unreadable)
   - `readme` -> `references/types/readme.md`
   - `api-spec` -> `references/types/api-spec.md`
   - `brief` -> `references/types/brief.md`
   - Custom type -> base profile and template declared in `references/local-adapter.md`
2. Draft the document strictly according to the loaded profile's language, structure, and scope rules.

### 2. Post-Draft Independent Review & Refinement (Max 2 Cycles)

Load `references/review-tiers.md` **now** (after drafting is complete), unless
`references/local-adapter.md` explicitly disables review via
`review_policy_override`:

1. Dispatch fresh, clean-context independent reviewers resolved via `model-router` per the tier table in `references/review-tiers.md`, enforcing the **Zero-Issue Allowed Rule** (`VERDICT: PASS` is valid when zero `Blocker`/`Major` defects exist). If required reviewers cannot be reached, report incomplete-review / draft status explicitly.
2. Split any `Blocker`/`Major` findings into two buckets:
   - **Writing / Structure Defects**: Fix locally inside `write-studio` and re-verify.
   - **Evidence / Source Gaps**: Never patch from memory. Emit a structured `ResearchPatchRequest` to the upstream coordinator (`deep-study`), or if running standalone in `closed-corpus` mode, flag `[UNVERIFIED GAP]` transparently.
3. Fix `Minor` items inline without looping. Hard-stop after 2 automatic refinement cycles and list any unresolved items.

### 3. Cleanup & Deliver

1. Terminate all temporary reviewer workers before returning.
2. Output the final portable Markdown document (`.md` or Artifact). If the user explicitly asks to export to Google Docs, hand off to an optional Google Docs adapter after the Markdown is finalized.
3. Include a concise verification log in chat: `doc_type`, `source_scope`, reviewer models used (plus any `model-router` fallbacks), cycles run, and any open gaps.
