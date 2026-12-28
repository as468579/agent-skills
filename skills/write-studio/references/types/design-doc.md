# Document Profile: `design-doc` (Engineering Design Document)

Author or revise an engineering design document focused on architectural
decisions, alternatives, rationale, trade-offs, consequences, and revisit
criteria.

---

## 1. Dynamic Template Resolution (Fail Closed)

Resolve the active design-doc template in strict priority order:

1. **Explicit template path or link** provided by the user in this turn.
2. **Custom template source** declared in `references/local-adapter.md` (if present).
3. **Built-in default template** at `references/DESIGN-DOC.md`.

### Dynamic Alignment Rules
- Read the resolved template completely before drafting.
- Dynamically align the draft to the resolved template's **exact section order**, replace every writing prompt with project-specific content, and repeat the template's **decision-block structure** for each significant design choice.
- **Fail Closed**: If the resolved template cannot be found, fetched, or read, **stop immediately and report the missing or unreadable source** to the user. Never invent or reconstruct template sections from memory.

---

## 2. Language & Content Rules

- **Language**: Write the entire document in **concise, direct technical English**—including headings, diagrams, tables, captions, and revisions.
- **Verbatim Preservation**: Keep runtime prompts, UI copy, error messages, and test inputs in their original language, framed with clear English context.
- **Decision Focus**: Emphasize problem framing, constraints, alternatives considered, explicit rationale, trade-offs, operational consequences, and objective revisit criteria.
- **Keep Separate**: Do not turn the design document into an implementation log, full code dump, or step-by-step deployment manual—place those in separate documents (`readme`, `api-spec`, or repo runbooks).
- **Prose Hygiene**: Obey `references/unslop-core.md`—eliminate filler, corporate buzzwords, and vague hedging.

---

## 3. Review Requirement

- **Tier A (3 parallel independent heterogeneous reviewers)**, max 2 automatic cycles:
  1. Fact & codebase accuracy (verify referenced paths, existing behaviors, constraints).
  2. Dynamic template rigor (verify exact adherence to the resolved template's section order and decision-block structure; flag hand-waved alternatives or missing revisit criteria).
  3. Technical English clarity & zero-filler edit (`references/unslop-core.md`).
- Pass the resolved template (or its section/decision-block outline) to Reviewer 2 (`review-logic`). See `references/review-tiers.md`.
