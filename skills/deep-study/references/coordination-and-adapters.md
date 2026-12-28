# Coordination Protocol & Cross-Platform Adapters

How `deep-study` coordinates `deep-research` and `write-studio` (`mode="doc"`, `doc_type="study-guide"`) portably across Antigravity, Codex, Claude Code, and Cursor without relying on platform-specific skill-to-skill RPC.

---

## 1. Portable Skill Composition (File-Contract Handoff)

Agent platforms do not share a uniform programmatic "skill calls skill" runtime API. Compose the three skills purely through explicit file reading and filesystem artifacts:

1. **Locate Sibling Skills Portably**: Resolve sibling skills from the active skills directory (same repo / installed skill root) rather than hardcoding a machine-specific path:
   - `deep-research` (`skills/deep-research/SKILL.md`)
   - `write-studio` (`skills/write-studio/SKILL.md`, passing `mode="doc"` and `doc_type="study-guide"`)
2. **Artifact Paths**:
   - Store intermediate `evidence-pack.md` in the active session's artifact or temporary/scratch directory (or the user-specified output folder)—never inside a project's source working tree—so it stays clean, inspectable, and reusable for a future `Light -> Deep` upgrade.
   - Store the final study guide as a standalone Markdown Artifact / `.md` file.
3. **Caller Parameter Passing**: Pass explicit parameters in-session—`coverage_facets=["problem", "assumption", "structure", "illustration"]` into Step 1 (`deep-research`), and `{mode="doc", doc_type="study-guide", source_scope="evidence-pack", depth="light"|"deep", evidence_pack_path}` into Step 2 (`write-studio`)—so sub-skills stay aligned and never re-ask already settled questions.

---

## 2. Interactive Prompting & Non-Interactive Fail-Closed Rule

- **Depth (`Light` vs `Deep`) & Broad-Topic Scope**:
  - **Platforms with a structured question tool (e.g., Antigravity `ask_question`)**: Ask in one compact prompt with clear `Light` and `Deep` descriptions (and scope sub-areas if the topic is an unbounded field).
  - **Other interactive platforms (Claude Code, Cursor, Codex CLI)**: Ask one crisp numbered question in chat and wait for the user's answer before starting Step 1.
  - **Non-interactive / automated invocation**: Never apply a silent default. Return a structured error stating the missing required parameter (`depth` or `scope_boundary`) and stop.

---

## 3. Upgrade Path (`Light` -> `Deep`)

When a user reads a `Light` study document and later asks to expand the same topic to `Deep`:
1. Locate the existing `evidence-pack.md` (`contract: evidence-pack/1`).
2. Run `deep-research` in `mode=delta` with `reason: light_to_deep_upgrade` and `coverage_facets: ["problem", "assumption", "structure", "illustration"]` so already-verified `tier: core` entries are preserved while `tier: extended` entries (including unit-scoped local constraints and illustrations) are appended (`pack_rev + 1`).
3. Run `write-studio` (`mode="doc"`, `doc_type="study-guide"`, `depth="deep"`) against the upgraded `evidence-pack.md`.

---

## 4. Optional Google Docs Export Adapter (On-Demand Only)

Run this step **only** if the user explicitly asks to write or export the finished study document into Google Docs:

1. Always finish and verify the Markdown study document first so the exported content is already reviewed.
2. **If a Google Docs tool/plugin is installed** (e.g., the `gdocs` skill/CLI on Antigravity or a configured Google Docs MCP server on other platforms): load that tool's instructions, import or create the Google Doc from the finalized Markdown (preserving headings, tables, glossary, and citations; note any Mermaid blocks that must be rendered as images or code blocks if Google Docs does not render Mermaid natively), and return the doc link.
3. **If no Google Docs integration is installed**: Do not fabricate a workaround or install unrequested CLIs. Deliver the finalized Markdown file cleanly and inform the user that a Google Docs integration is needed to push directly.

---

## 5. Multi-Model & Parallel Review Portability Summary

Delegate all pipeline discovery, cross-pipeline vendor deduplication, and quality-first unavailability fallback to `model-router` (`model-router/references/platform-adapters.md` and `model-router` Step 6):

- **Antigravity**: Use native `swarm` plus any registered external `*-bridge` resolved via `model-router/references/platform-adapters.md` for parallel multi-model `deep-research` and parallel Tier A triple review in `write-studio` (`mode="doc"`). Fall back to `run_workflow` tiers only if fewer than 2 unique healthy vendors survive across all active pipelines or multi-vendor dispatch is unavailable.
- **Cursor**: Use concurrent read-only custom agents across distinct healthy vendors (native + any registered `*-bridge` via `model-router/references/platform-adapters.md`).
- **Claude Code / OpenAI Codex**: Discover native pipeline plus any registered external `*-bridge` dynamically via `model-router/references/platform-adapters.md` (with automatic anti-loop protection). When only 1 unique vendor is reachable across all active pipelines, confirm before mixing same-vendor tiers, and run isolated sequential clean-context review passes when parallel subagents are unavailable—always disclosing the exact review topology transparently in the final summary.
