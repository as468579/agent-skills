---
name: write-doc
description: >-
  Authors or substantially rewrites standalone documents by classifying document
  type (study, design-doc, readme, api-spec, brief) from context—asking when uncertain
  with no silent default—applying a strict anti-buzzword, anti-filler,
  anti-translationese prose baseline, and running tiered independent review
  (3 reviewers for study/design-doc/brief; 1 reviewer for readme/api-spec). Consumes
  evidence-pack.md, closed-corpus files, or a codebase without running new web
  research. Do NOT use for minor doc tweaks (<10 lines), typo fixes, inline code
  comments, commit messages, or open web research (use direct edits or
  deep-research / deep-study instead) (寫文件、整理文件、零背景文件寫作、
  公理式寫作、改寫論文成好讀文件、撰寫設計文件、寫 README、寫 API 規格、
  去翻譯腔重寫、write doc, technical document, study guide writer, design doc
  writer, source brief).
---

# Write Doc

Author or substantially overhaul a standalone document using a strict prose baseline, one isolated document-type profile, and tiered independent review.

## Model Policy

- **Scope**: Independent review steps only (drafting and read-only helper steps fall through to `model-router`).
- **Tier**: `Review Tier A` (3 reviewers) -> model tier `flagship`; `Review Tier B` (1 reviewer) -> model tier `balanced`.
- **Diversity**: Prioritize vendors distinct from the drafter (`vendor != drafter`). When `non_drafter_vendors == 2` in `Review Tier A`, assign the 3rd reviewer role to a fresh clean-context `flagship` worker from one of the non-drafter vendors; only when `reachable_vendors == 1` fall back to same-vendor clean-context workers and disclose explicitly.
- **Fallback**: Follow `model-router` Step 6 shared definitions (`live catalog -> model-router/references/model-matrix.md`, lateral/downward fallback tagged `[degraded: <Target> -> <Actual> (<reason>)]`, confirm only before upward fallback).

## Core Rules

- **No Silent Type Default**: Determine `doc_type` (`study`, `design-doc`, `readme`, `api-spec`, `brief`) from context or explicit caller parameters. If uncertain, ask the user before drafting (use `ask_question` when available; otherwise ask one concise numbered question). In non-interactive runs, stop and report the missing parameter instead of guessing.
- **One Profile Per Run**: Load **only** [references/prose-baseline.md](./references/prose-baseline.md) plus the single matching file under `references/types/<doc_type>.md`. Never load conflicting profiles together. For hybrid requests, pick one governing primary `doc_type` and confine secondary material to a clearly labeled appendix.
- **No Unsolicited Web Research**: Ground claims strictly in the declared `source_scope` (`evidence-pack` | `closed-corpus` | `codebase` | `conversation`). Never invent URLs, fabricate missing facts, or silently patch evidence gaps from memory—emit a structured `ResearchPatchRequest` or mark `[UNVERIFIED GAP]`.
- **Two-Tier Independent Review (Never Self-Review Alone)**: Follow [references/review-tiers.md](./references/review-tiers.md):
  - `study` (both `light` and `deep`), `design-doc`, `brief` -> **3 parallel independent heterogeneous reviewers** (max 2 automatic refinement cycles).
  - `readme`, `api-spec` -> **1 independent heterogeneous reviewer** (max 2 automatic refinement cycles).
  - Never disguise a single same-context self-check as independent multi-reviewer verification.
- **Skip Minor Edits**: Do not run this workflow for typo fixes, small edits (<~10 lines), inline code comments, or commit messages.

## Anti-Rationalization Guardrails

| Tempting Shortcut | Required Behavior |
| :--- | :--- |
| "The user didn't say which doc type, so assume `brief` or `study`." | Ask the user when `doc_type` is ambiguous. Never apply a silent default. |
| "It's a `study` in `light` mode, so drop to 1 reviewer." | Both `light` and `deep` `study` docs require all 3 independent reviewers—undefined terms and prose flaws occur at any length. |
| "A README is short; skip the independent reviewer." | Run at least 1 independent heterogeneous reviewer on every standalone `readme` or `api-spec` document. |
| "The evidence pack missed a detail; fill it in from memory." | Never invent unsourced facts. Emit a `ResearchPatchRequest` (if called by `deep-study`) or mark `[UNVERIFIED GAP]`. |
| "The `DESIGN-DOC.md` template isn't on this machine; reconstruct the 11 sections." | Fail closed: stop and report the missing template path instead of inventing sections from memory. |
| "Polished abstract nouns sound more formal." | Cut filler words, AI buzzwords, and translationese. Use direct subject-verb prose. |

## Workflow

### 0. Classify Inputs & Bypass Redundant Prompts

1. **Resolve Parameters**:
   - `doc_type`: `study` | `design-doc` | `readme` | `api-spec` | `brief` (accept caller-supplied value directly; otherwise classify from context and ask if uncertain).
   - `source_scope`: `evidence-pack` | `closed-corpus` | `codebase` | `conversation`.
   - `depth` (only when `doc_type=study`): `light` | `deep` (ask if missing; no silent default).
2. **Evidence Pack Validation** (when `source_scope=evidence-pack`):
   - Verify `contract: evidence-pack/1` in frontmatter; stop and report on version mismatch.
   - Check `as_of` date on time-sensitive topics; flag staleness to the caller or user before drafting.
   - Ensure every rendered factual claim maps to a `claim_id` and its `source_ids`, and preserve all `conflicts[]` verbatim in substance.

### 1. Load Baseline & Single Type Profile

1. Read [references/prose-baseline.md](./references/prose-baseline.md).
2. Read **only** the matching profile:
   - `study` -> [references/types/study.md](./references/types/study.md)
   - `design-doc` -> [references/types/design-doc.md](./references/types/design-doc.md)
   - `readme` -> [references/types/readme.md](./references/types/readme.md)
   - `api-spec` -> [references/types/api-spec.md](./references/types/api-spec.md)
   - `brief` -> [references/types/brief.md](./references/types/brief.md)
3. Draft the document strictly according to the loaded profile's language, structure, and scope rules.

### 2. Tiered Independent Review & Refinement (Max 2 Cycles)

Follow [references/review-tiers.md](./references/review-tiers.md):

1. Dispatch fresh, clean-context independent reviewers from vendors distinct from the drafter (3 parallel for `study`/`design-doc`/`brief`; 1 for `readme`/`api-spec`), enforcing the **Zero-Issue Allowed Rule** (`VERDICT: PASS` is valid when zero `Blocker`/`Major` defects exist).
2. Split any `Blocker`/`Major` findings into two buckets:
   - **Writing / Structure Defects**: Fix locally inside `write-doc` and re-verify.
   - **Evidence / Source Gaps**: Never patch from memory. Emit a structured `ResearchPatchRequest` to the upstream coordinator (`deep-study`), or if running standalone in `closed-corpus` mode, flag `[UNVERIFIED GAP]` transparently.
3. Fix `Minor` items inline without looping. Hard-stop after 2 automatic refinement cycles, explicitly listing any unresolved items.

### 3. Cleanup & Deliver

1. Terminate all temporary reviewer workers before returning.
2. Output the final portable Markdown document (`.md` or Artifact). If the user explicitly asks to write to Google Docs, hand off to an optional Google Docs adapter after the Markdown is finalized.
3. Include a concise verification log in chat: `doc_type`, `source_scope`, reviewer models used (plus any platform fallbacks), cycles run, and any open gaps.
