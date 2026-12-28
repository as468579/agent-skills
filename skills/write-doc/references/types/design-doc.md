# Document Profile: `design-doc` (Engineering Design Document — `DESIGN-DOC.md`)

Author or revise an engineering design document focused on architectural decisions, alternatives, rationale, trade-offs, consequences, and revisit criteria.

---

## 1. Approved Template Rule (Fail Closed)

1. Resolve the approved template path portably via the OS home directory: `~/.codex/templates/DESIGN-DOC.md` (`%USERPROFILE%/.codex/templates/DESIGN-DOC.md` on Windows; `$HOME/.codex/templates/DESIGN-DOC.md` on macOS/Linux).
2. Read the template before drafting. Keep its **exact 11 sections in order**, replace all writing prompts with project-specific content, and repeat the **7-part decision block** for every significant choice.
3. **Fail Closed**: If the template file does not exist on the current host, **stop immediately and report the missing path** to the user. Never invent or reconstruct the 11 sections from memory.

---

## 2. Language & Content Rules

- **Language**: Write the entire document in **concise, direct technical English**—including headings, diagrams, tables, captions, and revisions.
- **Verbatim Preservation**: Keep runtime prompts, UI copy, error messages, and test inputs in their original language, framed with clear English context.
- **Decision Focus**: Emphasize problem framing, constraints, alternatives considered, explicit rationale, trade-offs, operational consequences, and objective revisit criteria.
- **Keep Separate**: Do not turn the design document into an implementation log, full code dump, or step-by-step deployment manual—place those in separate documents (`readme`, `api-spec`, or repo runbooks).
- **Prose Hygiene**: Obey [prose-baseline.md](../prose-baseline.md)—eliminate filler, corporate buzzwords, and vague hedging.

---

## 3. Review Requirement

- **Tier A (3 parallel independent heterogeneous reviewers)**, max 2 automatic cycles:
  1. Fact & codebase accuracy (verify referenced paths, existing behaviors, constraints).
  2. 11-section & 7-part decision-block rigor (no hand-waved alternatives or missing revisit criteria).
  3. Technical English clarity & zero-filler edit.
- See [review-tiers.md](../review-tiers.md).
