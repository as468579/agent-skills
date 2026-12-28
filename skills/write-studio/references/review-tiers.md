# Two-Tier Independent Review & Refinement Protocol

Adversarial review rules for `write-studio` document routes (`workflows/doc.md`).
Loaded **only after drafting completes** (Stage 2). Never rely on the drafter's
own self-check alone.

---

## 1. Review Tier Mapping by `doc_type`

| `doc_type` | Review Tier | Independent Reviewers | Reviewer Model Tier | Max Auto Cycles |
| :--- | :--- | :--- | :--- | :--- |
| **`study-guide`** (`light` & `deep`) | **Tier A (Triple)** | 3 parallel independent heterogeneous reviewers | `flagship` | 2 |
| **`design-doc`** | **Tier A (Triple)** | 3 parallel independent heterogeneous reviewers | `flagship` | 2 |
| **`brief`** | **Tier A (Triple)** | 3 parallel independent heterogeneous reviewers | `flagship` | 2 |
| **`readme`** | **Tier B (Single)** | 1 independent heterogeneous reviewer | `balanced` | 2 |
| **`api-spec`** | **Tier B (Single)** | 1 independent heterogeneous reviewer | `balanced` | 2 |

---

## 2. Independence, Model Resolution & Honesty Rules

1. **Fresh Clean Context**: Spawn new read-only reviewer instances per cycle so prior drafting history cannot anchor judgment.
2. **Model Selection via `model-router`**: Resolve concrete reviewer `(Model + Effort)` pairs, cross-pipeline vendor deduplication, and quality-first fallback via `model-router` (Step 6, `model-router/references/model-matrix.md` Section 0, and `model-router/references/platform-adapters.md`). Pick vendors distinct from the drafter (`vendor != drafter`) whenever available; in Tier A, when `non_drafter_vendors == 2`, assign the 3rd reviewer seat to a fresh clean-context `flagship` worker from one of those non-drafter vendors; only when `reachable_vendors == 1` use same-vendor clean-context workers and disclose transparently. Tag forced downward swaps `[degraded: <Target> -> <Actual> (<reason>)]`.
3. **Cross-Platform Fallback (No Fake Multi-Review)**:
   - On hosts supporting parallel workers or external `*-bridge` pipelines: dispatch all reviewers concurrently in one turn.
   - On hosts lacking parallel multi-model workers: run **isolated sequential review passes** (one clean-context pass per reviewer role) and explicitly disclose the sequential fallback in the summary.
   - **Hard Prohibition**: Never disguise a single same-context self-check as 3 independent reviewers or silently lower the quality gate. If required independent reviewers are unavailable or `model-router` cannot reach quorum, explicitly mark the deliverable as **incomplete review / draft status** instead of reporting a full independent pass.
4. **Local Adapter Policy Override**: Honor explicit `review_policy_override` settings in `references/local-adapter.md` (e.g., vendor allowlist for confidential documents, or `review_tier: 0` when external review is forbidden) and note the active override in the delivery summary.
5. **Zero-Issue Allowed Rule (Mandatory in Every Reviewer Brief)**:
   - Explicitly instruct every reviewer: *"Returning `VERDICT: PASS` with 0 Blocker and 0 Major findings is valid and expected when the draft meets all criteria. Never invent cosmetic issues or artificial rewrites."*

---

## 3. Role Rubrics

### Tier A: Triple Parallel Review (`study-guide`, `design-doc`, `brief`)

#### Shared `study-guide` Boundary Precedents (Binding on All 3 Reviewers)
- **Editorial Framing vs. Domain Claims**: Organizational statements (*"This guide organizes the topic into three parts"*) belong to `review-logic`/`review-prose`, NOT `review-fact`. Substantive domain claims (*"The statute establishes three legal elements"*) require `claim_id` + `source_ids` verified by `review-fact`.
- **`STRUCTURE_GAP` vs. `EVIDENCE_GAPS`**: When a legacy `evidence-pack.md` or `closed-corpus` lacks explicit problem/assumption/structure facets or optional numerical examples, graceful shortening of Section 2 (with a transparent note in Section 5) or omitting an example is a `STRUCTURE_GAP`—never emit `EVIDENCE_GAPS` or trigger `deep-research mode=delta` solely for missing decomposition framing or optional examples.

#### Reviewer 1 — Fact & Source Auditor (`review-fact`)
- **`study-guide` (`source_scope=evidence-pack`)**: Verify every load-bearing claim traces to `claim_id`/`source_ids`, zero fabricated URLs, original numerical precision, Evidence Family integrity (no fake multi-source claims from one family), `AS_OF` dates, and preserved `conflicts[]`.
  - **Section 2 (Decomposition)**: Audit by **scope/extension equivalence**—verify plain functional phrasing does not exceed the cited `claim_id` boundary, without rejecting accurate functional descriptions merely for omitting low-level jargon. Verify every Mermaid edge reflects a sourced relationship (`kind: structure` or `concepts[].prereqs`).
  - **Dual-Track Illustrations**: Exempt explicitly tagged `[依規則推演示例]` deductive walkthroughs in formal/mathematical domains from external-source lookup (defer correctness verification to `review-logic`). Flag any unsourced synthetic numbers in empirical domains (clinical, legal, market, historical) as `Blocker`.
  - **`deep` Section-Head Anchors**: When present, verify each 2–3 sentence local sub-problem/assumption anchor cites a grounded `claim_id`/source.
- **`design-doc`**: Verify stated behavior of existing systems, file paths, constraints, benchmarks, and referenced docs against the codebase/inputs.
- **`brief` / `closed-corpus`**: Audit strict fidelity to the supplied source files—flag any extrapolation, invented claim, or dropped contradiction.

#### Reviewer 2 — Structure & Rigor Critic (`review-logic`)
- **`study-guide`**:
  - Audit **scoped define-before-use**: Section 3 Core Glossary topologically ordered by `prereqs` and strictly capped at **5–10 cross-unit backbone terms**; Section 4 strictly define-before-use with zero forward undefined terms; each term defined fully **once** across the document; **topological prerequisite order overrides unit grouping** whenever they conflict.
  - Audit **Section 2 structural chunking**: 1–3 core problems, 2–4 key assumptions, up to 5 domain-adapted structural units (accept fewer when evidence warrants); Mermaid accurately matches the domain topology (no invented directional arrows when only grouping is supported).
  - Audit **derivation rigor & pacing**: zero skipped logical steps (every `A -> B` explicit), arithmetic/logical correctness of any `[依規則推演示例]` walkthroughs, `light` vs `deep` scope compliance (no per-section anchors in `light`; enforce the **non-repetition clause** in `deep` so anchors appear only when a strictly narrower local constraint exists), and zero quizzes/reflection questions.
- **`design-doc`**: Dynamically compare the draft against the exact template resolved for this run (`references/types/design-doc.md`): verify exact adherence to that template's section order, completeness of every decision block defined by that template (e.g., alternatives, rationale, trade-offs, consequences, revisit criteria—no hand-waved omissions), and absence of implementation snapshots or code dumps.
- **`brief`**: Audit structural completeness, logical ordering, and preservation of all load-bearing conclusions and boundaries from the source.

#### Reviewer 3 — Clarity, Zero-Filler & Prose Editor (`review-prose`)
- Audit strict compliance with `references/unslop-core.md`: flag every filler phrase (贅字), AI buzzword (`閉環`, `賦能`, `抓手`, `編排器`, `降噪`, `痛點`, `心智模型`, `UX 摩擦`, etc.), translationese, nominalization stack, nested parenthetical rescue clause, and English clarity violation.
- **`study-guide` specific**: Act as an intelligent adult with **zero domain background**—flag any undefined term used prematurely in Section 4 (or leaking into Section 2 without functional clarity), any paragraph packing more than one logical step or overloading cognitive density (~2–4 sentence target, no multi-term dumps), and any violation of the 5 banned devices (**metaphors/analogies, "one-sentence ELI5", appeals to common sense, diachronic historical storytelling, or quizzes**).
  - Enforce the two explicit boundaries: (a) Section 2 I/O functional role descriptions != ELI5; (b) **Synchronic vs. Diachronic Test**—present-tense structural tension framing is allowed, while timeline dates or evolution phrasing (`早期`/`後來`/`演進`/`originally`/`later`/`evolved`) are forbidden unless a historical version is the primary subject.
- **`design-doc` specific**: Enforce crisp, direct technical English (preserving verbatim source strings with English context).

### Tier B: Single Independent Review (`readme`, `api-spec`)

#### Reviewer 1 — Accuracy & Clarity Auditor (`review-tool`)
- **`readme`**: Verify every command, flag, prerequisite, file path, and troubleshooting step against the actual codebase/context; flag missing prerequisites, stale commands, filler words, AI buzzwords, and translationese per `references/unslop-core.md`.
- **`api-spec`**: Verify every signature, field name, type, constraint, error state, and minimal example against code/schema; flag contract mismatches, undocumented edge behaviors, and verbose tutorial padding per `references/unslop-core.md`.

---

## 4. Reviewer Output Schema & Loop Routing

Every reviewer returns:

```markdown
VERDICT: PASS | REVISE
WRITING_FINDINGS:
- [Blocker|Major|Minor] <Section> — <Exact defect> | Fix: <Concrete change>
EVIDENCE_GAPS:
- [Blocker|Major] <Section / claim_id> — <Missing primary source, dead URL, missing prerequisite concept, or unrecorded conflict> | Needed: <Acceptance criteria>
```

### Severity & Routing Rules
- **`Blocker` / `Major` in `WRITING_FINDINGS` only**: Revise the draft locally inside `write-studio` and re-run review (up to `cycle = 2`).
- **`STRUCTURE_GAP` (non-blocking decomposition/example shortage)**: Do NOT route to `mode=delta`; shorten Section 2 or omit unsourced examples and disclose transparently in Section 5.
- **`Blocker` / `Major` in `EVIDENCE_GAPS`**:
  - **When invoked by `deep-study`**: Emit a structured `ResearchPatchRequest` (matching `deep-research/references/evidence-pack-schema.md`) so `deep-study` runs `deep-research` (`mode=delta`) before the next drafting cycle.
  - **When invoked standalone (`closed-corpus` / no web research)**: Do not invent facts—mark the affected claim `[UNVERIFIED GAP]` and list the gap explicitly at the end of the chat summary.
- **`Minor` findings**: Fix inline without triggering another review cycle.
- **Hard Stop (`cycle == 2`)**: Stop automatically after 2 refinement cycles. Surface any remaining unresolved `Blocker`/`Major` items clearly inside the document and ask the user whether to authorize another round.
