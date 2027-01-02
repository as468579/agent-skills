# Document Profile: `readme` (Project README, Usage Guide & Operational Runbook)

Author or substantially overhaul action-oriented documentation that lets readers install, run, configure, operate, or troubleshoot a tool or system quickly.

---

## 1. Language Rule

- **Technical / Developer README or Runbook**: Write in concise, direct **English**.
- **End-User Guide / Store or Policy Guide**: Write in natural **Taiwan Traditional Chinese**.
- If target audience is unclear, ask before drafting.

---

## 2. Action-First Structure

Optimize for fast execution rather than pedagogical derivation:

1. **What It Does (1–3 sentences)**: Concrete purpose and scope; zero marketing slogans.
2. **Prerequisites**: Exact runtime versions, credentials, OS/shell notes, and required permissions.
3. **Quickstart / Core Procedure**: Copy-pasteable commands in exact execution order, paired with the expected observable output.
4. **Configuration & Key Options**: Compact table of only real, verified flags/env vars and their defaults.
5. **Verification & Troubleshooting** *(mandatory for operational runbooks)*: How to confirm success, common failure signatures, exact recovery steps, and rollback criteria for risky actions.

---

## 3. Grounding & Prose Rules

- Verify every command, flag, file path, and env variable against the actual codebase or supplied inputs. Never guess CLI options.
- Obey `references/unslop-core.md`: zero filler (贅字), zero buzzwords, direct imperative verbs.
- **Preconditions Before Actions**: Put prerequisites and warnings ahead of the command or step they guard, and strip ease/politeness fillers (*just, simply, easily, quickly, please*) from procedural instructions.
- Exclude trivial edits (fewer than 10 lines or typo fixes)—do not invoke `write-studio` `doc` mode for those.

---

## 4. Review Requirement

- **Tier B (1 independent heterogeneous reviewer)**, max 2 cycles: verifies command/path/prerequisite accuracy against source context and enforces zero-filler, zero-buzzword clarity. See `references/review-tiers.md`.
