# Document Profile: `brief` (Source-Grounded Synthesis Brief)

Distill user-supplied closed-corpus material (papers, statutes, contracts, reports, transcripts, or rough notes) into a structured, verifiable brief without running new web research or turning it into a zero-background textbook.

---

## 1. Scope & Language Rules

- **`source_scope`**: Typically `closed-corpus` (or an existing `evidence-pack.md`). Do not pull in outside web facts or extrapolate beyond supplied material.
- **Language**: Match the user's conversation or requested target language (ask if ambiguous), preserving original technical terms, statutory citations, and verbatim quotes where load-bearing.
- **Prose Hygiene**: Obey `references/unslop-core.md`.

---

## 2. Structure & Grounding Rules

1. **Header**: Source list (titles/filenames/dates), explicit scope, and any missing source pages or unreadable sections.
2. **Core Conclusions / Key Findings**: Top-down, concrete statements linked to exact source locators (section, page, clause, or table).
3. **Structured Breakdown**: Logical grouping of mechanisms, obligations, numbers, or decisions from the source material—zero filler, zero repeated padding.
4. **Source Conflicts & Open Gaps**: Explicitly surface contradictions inside or across the supplied documents and list unanswered questions as `[UNVERIFIED GAP]`.

---

## 3. Review Requirement

- **Tier A (3 parallel independent heterogeneous reviewers)**, max 2 cycles:
  1. Strict source fidelity (no over-claiming, no dropped contradictions, exact locators).
  2. Structural completeness (all load-bearing points captured cleanly).
  3. Zero-filler, zero-buzzword, zero-translationese prose edit (`references/unslop-core.md`).
- See `references/review-tiers.md`.
