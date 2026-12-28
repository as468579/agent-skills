# Evidence Pack Contract (`evidence-pack/1`) & Patch Schema

Single source of truth for the file-based handoff contract between `deep-research`, `write-studio` (`mode="doc"`), and `deep-study`.

---

## 1. File Format (`evidence-pack.md`)

Store the handoff artifact as a UTF-8 Markdown file with YAML frontmatter and structured sections so any cross-platform agent or human can inspect it directly without custom parsers.

```markdown
---
contract: evidence-pack/1
pack_rev: 1
topic: "<Exact topic name>"
depth: light | deep
as_of: "YYYY-MM-DD"
models_used:
  - "<Vendor / Model 1>"
  - "<Vendor / Model 2>"
scope_in:
  - "<Included subtopic or boundary>"
scope_out:
  - "<Explicitly excluded subtopic>"
---

# Evidence Pack: <Topic>

## 1. Prerequisite Concept Graph (`concepts`)

Ordered topologically so every term appears only after all entries in `prereqs`.

| id | term_zh | term_en | strict_definition | prereqs | source_ids |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `C1` | `<Term>` | `<Original English term>` | `<Exact, self-contained definition using zero forward terms>` | `[]` | `S1` |
| `C2` | `<Term>` | `<Original English term>` | `<Definition relying only on C1>` | `["C1"]` | `S1, S2` |

## 2. Verified Claims Ledger (`claims`)

Tag every claim with `tier: core` (required for `light` and `deep`) or `tier: extended` (required for `deep` only).

Two **optional** columns—`kind` and `applies_to`—support callers (such as `deep-study`) that request structured problem/system decomposition without adding a separate 6th section or breaking `contract: evidence-pack/1`:
- **`kind`** *(optional; defaults to `mechanism` when omitted)*: `problem` | `assumption` | `structure` | `mechanism` | `illustration`.
  - `problem`: Core contradiction, failure condition, or driving tension the subject addresses.
  - `assumption`: Foundational premise, operating constraint, or boundary condition required for the mechanism to hold.
  - `structure`: Domain-adapted top-level structural unit or verified inter-unit relationship (e.g., *"Unit A validates identity before Unit B negotiates session keys"*). Keeping relationships as sourced `structure` claims guarantees single-source-of-truth provenance for diagrams and decompositions.
  - `mechanism`: Foundational axiom, rule, causal step, or formal derivation (default).
  - `illustration`: Sourced empirical example, case, or numerical data point.
- **`applies_to`** *(optional; defaults to `overall` when omitted)*: `overall` or the specific top-level structural unit / concept scope to which a `problem`, `assumption`, or `illustration` applies.

| claim_id | tier | kind *(opt)* | applies_to *(opt)* | statement | evidence_family | source_ids | status | locator |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CL1` | `core` | `problem` | `overall` | `<Core tension or problem addressed>` | `EF1` | `S1` | `verified` | `<Section / Clause>` |
| `CL2` | `core` | `mechanism` | `overall` | `<Exact verified factual or logical claim>` | `EF1` | `S1` | `verified` | `<Section / Table / Equation / Clause>` |
| `CL3` | `extended` | `assumption` | `<Unit A>` | `<Local constraint, boundary condition, or failure mode>` | `EF2` | `S2, S3` | `conflicted` | `<Section / Page>` |

Allowed `status` values: `verified` | `conflicted` | `unverified`. Legacy packs and standalone runs that omit `kind` and `applies_to` remain 100% valid under `contract: evidence-pack/1`.

## 3. Tiered Source Registry (`sources`)

Include ONLY URLs retrieved and verified during this run.

| source_id | tier | evidence_family | title | author_or_org | url | published_or_as_of | verifies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `S1` | `Tier 1` | `EF1` | `<Primary title>` | `<Author/Org>` | `https://...` | `YYYY-MM-DD` | `<Exact scope verified>` |
| `S2` | `Tier 2` | `EF2` | `<Secondary title>` | `<Author/Org>` | `https://...` | `YYYY-MM-DD` | `<Exact scope verified>` |

### Tier Definitions
- **Tier 1 (Primary)**: Original papers, laws/statutes, official standards/RFCs, official technical docs, primary clinical/financial/government filings, canonical repositories.
- **Tier 2 (Authoritative Secondary)**: Peer-reviewed surveys, canonical textbooks, verified practitioner post-mortems.

### Evidence Family Rule
Multiple articles or posts summarizing the same upstream paper, statute, announcement, or dataset MUST share the same `evidence_family` ID (`EF1`, `EF2`, ...). Downstream writers MUST NOT describe multiple entries in one Evidence Family as independent corroboration.

## 4. Preserved Source Conflicts (`conflicts`)

Record every genuine disagreement across credible sources. Write `None` if no substantive conflict exists.

| conflict_id | topic_point | position_a | position_a_sources | position_b | position_b_sources | reason_for_divergence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CF1` | `<Point of contention>` | `<Claim A + setup/version>` | `S1` | `<Claim B + setup/version>` | `S4` | `<Different dataset / jurisdiction / version / definition>` |

## 5. Known Gaps & Intentional Cuts (`gaps`)

Distinguish intentionally excluded areas from genuine evidence gaps so reviewers do not confuse scope limits with omissions.

- **Intentional Scope Cuts**: `<Items excluded by scope_out or Light depth>`
- **Unverified Gaps (`gaps[]`)**:
  - `G1`: `<Exact detail that could not be verified from primary sources and why>`
```

---

## 2. Downstream Integrity Rules (Binding on Consumers)

1. **Version Check**: Consumers MUST verify `contract: evidence-pack/1`. Stop and report if the schema version is unsupported.
2. **Traceability**: Every load-bearing factual claim rendered downstream must trace to a `claim_id` and its `source_ids`.
3. **No Fabrication or Conflict Erasure**: Consumers MUST NOT invent URLs, silently resolve `conflicts[]`, or promote `unverified` / `gaps[]` entries into verified facts.
4. **Freshness Check**: Consumers should check `as_of` on time-sensitive topics and flag stale packs for a `delta` refresh.

---

## 3. Targeted Patch Request Schema (`ResearchPatchRequest`)

Emitted by `write-studio` (`mode="doc"`) reviewers (or `deep-study` during refinement cycles) whenever a defect requires new or re-verified primary evidence rather than prose editing.

```yaml
patch_request:
  target_pack: "<path to evidence-pack.md>"
  current_pack_rev: 1
  reason: "reviewer_gap | light_to_deep_upgrade | stale_as_of"
  items:
    - gap_id: "P1"
      related_claim_ids: ["CL2"]
      issue_type: "missing_primary_source | claim_source_mismatch | missing_prereq_concept | unrecorded_conflict | dead_url"
      exact_question: "<Specific claim, concept, or URL to verify>"
      acceptance_criteria: "<What Tier-1/Tier-2 evidence closes this gap>"
```

### `mode=delta` Patch Semantics
1. Research ONLY the listed `items[]` (or missing `tier: extended` entries—plus unit-scoped `problem`/`assumption`/`illustration` rows when `coverage_facets` is requested—on `light_to_deep_upgrade`).
2. Append new `C#`, `CL#`, `S#`, `CF#` rows (including optional `kind`/`applies_to` columns when active) or update invalidated rows in place without deleting unrelated verified rows or rewriting an entire decomposition tree.
3. Increment `pack_rev` by 1 and update `as_of` if newer sources were verified.
4. Return a compact **Patch Delta Summary** listing added/modified IDs so `write-studio` revises only affected sections.
