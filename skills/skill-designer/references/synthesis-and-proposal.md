# Synthesis Rubric, Proposal Template & Verification

How to dissect qualifying benchmark skills, present the mandatory pre-write proposal, and verify the authored skill.

## 1. Six-Dimension Dissection Rubric

Analyze each qualifying benchmark skill across these six dimensions, keeping only high-value patterns:

| Dimension | What to Look For & Adopt | What to Discard |
| :--- | :--- | :--- |
| **1. Trigger Precision (CSO)** | Clear user intents, synonyms/bilingual keywords, explicit negative boundaries ("Do NOT use when..."), and trigger-focused descriptions that do not spoil the internal workflow. | Vague descriptions ("helps with X"), overly broad triggers that hijack unrelated tasks, or full workflow summaries in frontmatter that tempt agents to skip reading `SKILL.md`. |
| **2. Workflow & Degrees of Freedom** | Crisp stage progression, explicit decision gates, and specificity matched to task fragility (strict checklists/templates for fragile steps; flexible principles for open reasoning). | Rigid micromanagement on creative tasks, or hand-wavy prose on error-prone operations. |
| **3. Guardrails & Edge Cases** | Failure recovery, offline/permission/quota fallbacks, anti-rationalization tables, and clear stop conditions. | Happy-path-only instructions or ungrounded assumptions about environment state. |
| **4. Progressive Disclosure** | Lean `SKILL.md` (target ~60–150 lines, hard ceiling <500 lines), heavy tables/schemas/checklists moved to `references/`, zero generic tutorials the model already knows. | Monolithic 800-line `SKILL.md` files, redundant explanations of basic coding concepts, or unnecessary nested folders. |
| **5. Cross-Agent Portability** | Standard open Agent Skills layout (`SKILL.md` + `references/` + optional `scripts/`), generic tool descriptions, and isolated optional adapters. | Single-vendor lock-in (platform-specific tool names, proprietary UI hooks, hardcoded user paths) unless technically justified and explicitly confirmed by the user. |
| **6. Verification & Output Clarity** | Deterministic post-run checks, explicit output formats, and observable completion criteria. | Unverified silent edits or vague "double check your work" endings. |

### Additional Discard Filters

- Reject unrequested third-party CLI or package installation dependencies (`npx ...`, `brew install ...`, etc.) unless the user explicitly wants them.
- Discard hardcoded model version IDs and vague model adjectives (`"capable"`, `"strong"`) borrowed from external benchmarks; omit model rules by default or use abstract tiers (`flagship`/`balanced`/`fast`) in a structured `## Model Policy`.
- Reject contradictory features when merging multiple benchmarks—resolve conflicts cleanly rather than bolting both approaches together.
- Require a Step 0 optional `references/local-adapter.md` hook (skip silently if absent), explicit allowed override slots + precedence, and dedicated `references/` files for volatile environment catalogs whenever the skill touches model selection, external retrieval, templates, VCS/commit formats, or workspace I/O.
- Default generated artifacts to session scratch/artifact paths (never source trees), prefer live fetch + fail-closed over frozen external templates, and compose sibling skills by explicit file path rather than auto-discovery.

## 2. Scope & Portability Placement (Two Orthogonal Axes)

Determine **Scope** (where the skill applies) and **Platform** (which agents can run it) independently before drafting the proposal blueprint.

### Axis 1: Storage Scope (by Content Coupling — First Match Wins)

1. **Project (`<repo>/.agents/skills/<skill-name>/`)**: Content depends on this repo's paths, tech stack, scripts, schemas, release/review gates, domain jargon, or team conventions, or should evolve in Git with the codebase. *(If no repo is open, still recommend Project and ask for the target repo path in the proposal.)*
2. **Global (`~/.agents/skills/<skill-name>/`)**: Repo-agnostic, self-contained workflow that works unchanged in unrelated repos or empty workspaces. *(Canonical global shared directory; resolve `~` to `%USERPROFILE%` / `$HOME` at write time. Never silently create links or copies in other clients' directories without asking.)*
3. **Split**: Generic reusable method plus repo-specific facts -> put the reusable method in a **Global** skill, and place repo facts in the repo's `AGENTS.md` or a thin **Project** skill referencing the global skill (do not duplicate the method into the repo).
4. **Uncertain**: Default to **Project** (cheap to promote later; avoids global trigger pollution) and note the alternative in Open Trade-offs.

*Opt-in Dual Copy Exception*: Recommend only when working in a dedicated skills/dotfiles repo or explicitly requested by the user. Name one canonical source (usually the repo copy) and treat the global path as a one-way synced target.

### Axis 2: Platform Portability (by Technical Need)

- **Cross-Platform (Default)**: Open Agent Skills layout under `.agents/skills/` (applies to both Global and Project skills). Use generic tool capabilities; isolate optional adapters when platform helpers add value.
- **Single-Platform (Exception)**: Allowed only for an unavoidable technical dependency (platform-only tools, hooks, frontmatter keys, or file formats) AND explicit user confirmation in the proposal gate (pause to re-confirm if discovered mid-authoring; fall back to a portable design if declined). Place in the target platform's native global or project skills root so other agents do not index an incompatible skill (if placed in a shared directory by user choice, declare platform scope explicitly in `description` to prevent false triggers).

| Scope \ Platform | Cross-Platform (Default) | Single-Platform (Reason + Confirmation) |
| :--- | :--- | :--- |
| **Global** (repo-agnostic) | `~/.agents/skills/<skill-name>/` | Target platform's native global skills dir |
| **Project** (repo-coupled) | `<repo>/.agents/skills/<skill-name>/` | Target platform's native project skills dir |
| **Repo-Backed Global (Opt-in)** | `<repo>/.agents/skills/<skill-name>/` -> synced to `~/.agents/skills/<skill-name>/` | Repo dir -> synced to target platform's native global dir |

## 3. Mandatory Pre-Write Proposal Format

Present this concise proposal in chat and **wait for user confirmation** before writing files.

### Mode A: Qualifying Benchmarks Found (1–5 Skills)

1. **Benchmark Summary Table**:

   | Benchmark Skill | Source & Usage Signal | Inspection Level | Key Strengths Adopted | Flaws / Lock-in Discarded |
   | :--- | :--- | :--- | :--- | :--- |
   | `<skill-name>` | `<repo/url>` (`X` installs / `Y` stars) | Raw `SKILL.md` + `references/` (or Snippet fallback) | Concise bullet of adopted patterns | Concise bullet of rejected bloat/lock-in |

2. **Proposed New Skill Blueprint**:
   - **Name**: `<proposed-skill-name>`
   - **Invocation Mode**: `auto` (default) or `manual-only` (set `disable-model-invocation: true` in frontmatter and prefix `description` with `Explicit invocation only (invoke via /<skill-name>); do not auto-trigger.`)
   - **Trigger Scope**: Positive trigger conditions + explicit negative boundaries.
   - **Scope & Target Path**: `Global` (`~/.agents/skills/<skill-name>/`) | `Project` (`<repo>/.agents/skills/<skill-name>/`) | `Split` *(or opt-in synced copy / confirmed single-platform native path)* — 1-line content-coupling rationale.
   - **Portability**: `Cross-platform` (default; isolated optional adapters if helpful) or `Single-platform (<platform>)` — if restricted, state (1) the unavoidable technical blocker, (2) why a portable core + adapter is unviable, and (3) target platform scope and directory, then request confirmation below.
   - **Planned Structure**: Exact `SKILL.md` and `references/` (or `scripts/`) file tree.
   - **Core Workflow**: 3–6 concise bullet steps showing how borrowed strengths fit together.
3. **Open Trade-offs / Confirmation**:
   - Surface borderline scope alternatives, plus any single-platform or opt-in dual-copy confirmation needed, and ask for one-shot approval before generating files (do not double-prompt).

### Mode B: First-Principles Mode (0 Qualifying Benchmarks)

1. **Search Transparency Note**: State clearly that no public cross-platform skills met the strict threshold (`skills.sh` >= 1,000 installs OR GitHub >= 300 stars), briefly listing the queries checked.
2. **Proposed New Skill Blueprint**: Present the same structured blueprint above designed from first principles and open Agent Skills best practices.
3. **Confirmation**: Ask for approval or tweaks before generating files.

## 4. Post-Draft Verification Checklist

Run this checklist immediately after writing the approved skill files:

- [ ] **Repo Validator**: Run `python3 -B scripts/validate_repo.py` (when present in the repo) and confirm exit code `0`.
- [ ] **Frontmatter**: Valid YAML with lowercase hyphenated `name` and trigger-focused `description` (includes positive intents, negative boundary, and no full workflow spoiler).
- [ ] **Progressive Disclosure**: `SKILL.md` is concise (<500 lines, ideally ~60–150 lines) and every relative link to `references/` or `scripts/` resolves to an existing file.
- [ ] **Portability & Scope Hygiene**: Open Agent Skills layout; no unconfirmed single-platform lock-in (uses generic capabilities or isolated optional adapters); Step 0 optional `references/local-adapter.md` hook + override precedence when touching model selection, retrieval, templates, VCS/commit formats, or workspace I/O; volatile environment catalogs isolated in `references/`; generated artifacts default to session scratch/artifact paths (never source trees); live fetch + fail-closed over frozen external templates; sibling skills composed by file path; no unrequested external CLI installs; no hardcoded machine/user paths; no repo-specific assumptions leaked into a Global skill; UTF-8 encoding and forward-slash relative links.
- [ ] **Trigger Dry-Run**: Mentally verify 2 realistic prompts that **should** trigger the skill and 2 nearby prompts that **must NOT** trigger it; tighten `description` if any case is ambiguous (and ensure platform scope is declared in `description` if a single-platform skill lives in a shared directory).
- [ ] **Canonical Placement & Platform Gate**: Folder `<skill-name>` matches frontmatter `name`; written only to the confirmed Scope & Target Path (resolving `~` to the OS home directory) without overwriting an existing same-name skill; no unrequested dual copy or unauthorized links/copies in other clients' directories; any single-platform restriction or opt-in sync was explicitly justified and confirmed by the user.
- [ ] **Model Policy Hygiene**: No hardcoded model version IDs or vague model adjectives; model rules omitted by default unless essential, and when present use the standard 4-key `## Model Policy` (`Scope`/`Tier`/`Diversity`/`Fallback`, abstract tiers only).
