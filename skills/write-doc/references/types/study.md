# Document Profile: `study` (Zero-Background Deconstruction & First-Principles Study Guide)

Write a highly readable, logically stacked study document for an **intelligent adult with zero prior background in the target domain** (any domain: finance, law, medicine, physics, history, policy, software, AI). Combine a lightweight **top-down deconstruction** (core problems, key assumptions, top-level structural map) with strict **bottom-up step-by-step logical stacking** at moderate knowledge density.

---

## 1. Required Parameters (No Silent Default)

- **`depth`**: `light` | `deep`. If missing, ask the user before writing.
  - **`light`**: Introductory architectural overview and initial cognition. Lower density; render only `tier: core` claims (top-layer problem/assumption/unit deconstruction, foundational axioms, core causal mechanism, essential terms, major caveats). Do not add per-section sub-deconstruction anchors or deep sub-module variants.
  - **`deep`**: Systematic, structured mastery. Keep the opening deconstruction just as lean as `light` (top layer only), then expand inward through the Main Logical Stack using `tier: core` + `tier: extended` claims (full dependency chain, unit-scoped sub-problems/constraints where evidenced, sub-module interactions, formal rules/equations/statutes, boundary conditions when assumptions break, failure modes, trade-offs, and primary-source conflicts).
- **`source_scope`**: Typically `evidence-pack` (from `deep-research`) or `closed-corpus` (user-supplied papers/specs/notes).

---

## 2. Non-Negotiable Pedagogical, Density & Style Rules

1. **Two-Phase Flow (Top-Down Deconstruction -> Bottom-Up Logical Stacking)**:
   - Open with a lean top-layer **System & Problem Decomposition** (Section 2) so the reader sees the driving tensions, key assumptions, and high-level structural units before encountering formal definitions.
   - **Scoped Define-Before-Use**:
     - **Section 2 (Decomposition)**: Use accurate plain **I/O functional role phrasing** (input -> transformation/role -> output/constraint) without leaking undefined low-level jargon. You may add an optional one-way parenthetical pointer to formal terms in Section 3 (e.g., `身分核對（正式術語見核心術語表）`), but do not unpack low-level mechanics here.
     - **Section 3 (Core Glossary)**: Order topologically by `concepts[].prereqs`; define only 5–10 cross-unit backbone terms.
     - **Section 4 (Main Logical Stack)**: Enforce strict **define-before-use** throughout—every domain term and symbol must be defined (either in Section 3 or on first use in Section 4) before it is used. Define each term fully **once** across the entire document (do not repeat Section 3 definitions in Section 4).
   - **Topological Priority**: If grouping Section 4 by structural units conflicts with prerequisite topological order (`concepts[].prereqs`), **topological prerequisite order wins** (place shared cross-unit prerequisites in an initial foundation section first).
2. **Moderate Knowledge Density (Structural Chunking, No Rigid Word Caps)**:
   - Control cognitive load by chunk size rather than arbitrary word caps (never delete an intermediate derivation step just to hit a word limit):
     - **Section 2 cap**: strictly top layer — **1–3** core problems/tensions, **2–4** key assumptions/constraints, and **up to 5** top-level structural units (typically 2–5; fewer allowed when evidence warrants). Adapt unit type to the domain (subsystems/layers in engineering, axiom-theorem blocks in math, elements/defenses/remedies in law, physiological pathways in biology/medicine, contract terms/cash flows in finance, analytical tensions in history).
     - **Section 4 pacing**: advance **one clear logical step per paragraph** (~2–4 sentences). Explicitly state why `A` implies `B`; never introduce multiple new terms in one dense paragraph.
   - **Dual-Track Illustration Rule** (prevent 4–5 consecutive paragraphs of pure abstraction without violating zero-fabrication):
     - Aim to ground every ~2–3 abstract definitions with a concrete causal effect or numerical example, strictly following two tracks:
       1. **Sourced Illustration (Preferred)**: Cite a verified example from `evidence-pack.md` (`kind: illustration`) or `closed-corpus` with `[n]`.
       2. **Deductive Walkthrough (Formal Domains Only)**: When no sourced example exists, **only for formal/deductive rules** (math, algorithms, accounting identities, protocol flows), you may compute a simple verifiable walkthrough strictly from already-cited rules, explicitly tagged `[依規則推演示例]`. **Never** invent numbers for empirical domains (clinical dosages, court rulings, market data, historical statistics)—omit numerical examples when unsourced and never trigger `mode=delta` solely for a missing example.
3. **Explicitly Banned Devices (5 Hard Red Lines + Crisp Boundaries)**:
   - **NO metaphors or intuitive analogies** (e.g., *"think of a bond like a parking spot..."*).
   - **NO "one-sentence ELI5" / "一句話白話" summaries**. *(Boundary: I/O functional role phrasing in Section 2 that states concrete inputs, outputs, and constraints while deferring mechanics to Section 4 is NOT ELI5.)*
   - **NO appeals to everyday "common sense"** (e.g., *"憑常識想想..."*).
   - **NO timeline-based historical evolution storytelling** (unless a specific historical version/statute is itself the primary subject). *(Synchronic vs. Diachronic Boundary: Present-tense structural tension framing—"under constraint A, achieving goal B via C conflicts with D"—without dates or evolution words like `早期`/`後來`/`演進`/`originally`/`later`/`evolved` is ALLOWED; diachronic evolution narrative is FORBIDDEN.)*
   - **NO quizzes, reflection questions, or self-check exercises** anywhere in the document.
4. **Language**:
   - Write in **natural, fluent Taiwan Traditional Chinese** by default (switch to English only if the user explicitly asks for English).
   - Attach the original English technical term in parentheses on first formal mention (e.g., `殖利率（Yield）`).
   - Strictly obey [prose-baseline.md](../prose-baseline.md): zero filler (贅字), zero AI buzzwords, zero translationese.

---

## 3. Mandatory Document Structure

1. **Metadata Header**: `主題`、`模式（輕量 / 深度學習）`、`資料基準日期（AS_OF）`、`涵蓋範圍與刻意排除範圍`。
2. **系統與問題解構（System & Problem Decomposition + Mermaid Diagram）**:
   - Present the top layer only using I/O functional phrasing (with `[n]` citations on domain claims):
     - **核心矛盾與待解問題（1–3 條）**
     - **關鍵前提與約束條件（2–4 條）**
     - **頂層結構單元（最多 5 個，依領域適配）**
   - Include a clean **Mermaid Diagram** (`flowchart`, `stateDiagram-v2`, or `graph TD` matched to domain topology) right below the structural breakdown. Label arrows with verified relationships (`kind: structure` or `concepts[].prereqs`); if sources only support grouping without directional dependency, draw grouping only.
   - **Graceful Degradation (`STRUCTURE_GAP`)**: When consuming a legacy `evidence-pack.md` (without `kind`/`applies_to`) or a `closed-corpus` that lacks explicit problem/assumption/structure evidence, synthesize only what is grounded in the source, shorten Section 2 accordingly, and note missing decomposition facets transparently in Section 5—**never fabricate and never trigger `mode=delta`**.
3. **核心術語速查表（Core Glossary — Backbone Terms Only）**:
   - Strictly cap at **5–10 cross-unit backbone terms**, ordered topologically by `prereqs`, with columns `術語` | `英文原文` | `精確定義（1–2 句）` | `前置概念`.
   - Keep local/leaf terms out of this table; define them on first use inside Section 4.
4. **公理與核心推導主體（Main Logical Stack）**:
   - Numbered sections strictly following topological prerequisite order (topological order overrides unit grouping on conflict), with inline `[n]` citations on every load-bearing claim, moderate paragraph pacing, and dual-track illustrations.
   - In `light` mode: cover `tier: core` definitions, primary causal chain, and key scope limits; do not add per-section decomposition intros.
   - In `deep` mode: extend through `tier: core` + `tier: extended` (sub-mechanisms, formal derivations, boundary conditions when assumptions break, failure modes, trade-offs, competing views). **Non-Repetition Clause for Section-Head Anchors**: open a major structural unit's section with a 2–3 sentence sub-problem & assumption anchor **only** when `source_scope` supports a local problem/constraint strictly narrower than Section 2 (citing its `claim_id`/source); omit when no distinct local constraint exists.
5. **來源分歧與未驗證缺口（Conflicts & Open Gaps）** *(include whenever `conflicts[]`, `gaps[]`, or `STRUCTURE_GAP` notes are non-empty)*: Present competing primary-source positions side by side with exact conditions and `AS_OF` dates; never silently pick one. Keep any `STRUCTURE_GAP` notes clearly distinguished from factual `EVIDENCE_GAPS`.
6. **分級參考文獻（Tiered Primary References）**:
   - Group into `Tier 1（第一手原典與官方規格）` and `Tier 2（權威二手文獻）`.
   - Every inline `[n]` MUST resolve to a listed entry, and every listed entry MUST be cited in text.
   - Include only URLs verified in `evidence-pack.md` (or exact locators from `closed-corpus` files). Never fabricate URLs.

---

## 4. Review Requirement

- **Always Tier A (3 parallel independent heterogeneous reviewers)** for **both** `light` and `deep` modes, max 2 automatic cycles. See [review-tiers.md](../review-tiers.md).
