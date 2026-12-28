# Universal Prose Baseline (Anti-Filler, Anti-Buzzword, Anti-Translationese)

Mandatory baseline applied to EVERY `doc_type` inside `write-doc`. Type-specific rules in `references/types/<type>.md` extend—never weaken—these four rules.

---

## 1. Factual Fidelity & Explicit Boundaries

- State only what is supported by the active `source_scope` (`evidence-pack`, `closed-corpus`, `codebase`, or confirmed conversation inputs).
- Preserve original numerical precision, version numbers, scope conditions, and verbatim UI/prompt/test strings.
- Keep source disagreements visible; never smooth over contradictions to make prose sound cleaner.
- Label unavoidable inferences `[Inferred]` and missing primary support `[UNVERIFIED GAP]`.

## 2. Zero Filler & Zero Redundant Words (反贅字)

- Cut every word that adds no concrete meaning, constraint, or logical step.
- Delete throat-clearing openers (*"In modern software engineering..."*, *"It is worth noting that..."*, *"值得注意的是..."*, *"眾所皆知..."*, *"在這個快速變化的時代..."*).
- Delete empty intensifiers and decorative adjectives (*"extremely robust"*, *"seamless"*, *"comprehensive"*, *"非常強大的"*, *"極致流暢的"*, *"全方位"*).
- Do not repeat the same point twice in different wording (e.g., avoid a fluffy summary sentence that merely restates the next bullet).

## 3. Direct Subject-Verb Prose Over Nominalization & Translationese

- Name **who/what acts** and **what it does** using concrete verbs.
- Never coin dense 4-to-10-character abstract noun stacks and rescue them with parenthetical explanations.
- Break nested relative clauses (`對……之……的……機制`) into short, clear sentences—one logical step per sentence/paragraph.
- Write natural Taiwan Traditional Chinese (when writing in zh-TW) or crisp technical English (when writing in EN), preserving original English technical identifiers on first mention.

### Concrete Banned Patterns & Rewrites (Verbatim Reference Examples)

| Banned Pattern (AI Buzzword / Translationese / Nominalization) | Concrete Human-Engineer Rewrite |
| :--- | :--- |
| `單一職責與獨立重用` | 研究和寫作分開，各自都能單獨使用 |
| `自動閉環（編排器統一控管最多 2 輪定點補查）` | 審稿若發現缺資料，會自動回頭補查並修改（最多重跑 2 次） |
| `日常學習 UX 摩擦` | 平常使用時需不需要手動多操作幾步 |
| `賦能` / `抓手` / `痛點` / `降噪` / `閉環` / `編排器` / `心智模型` / `認知坡度` | Replace with the exact mechanism or actor-action phrase (e.g., 解決某個具體問題、主流程入口、減少雜訊、閱讀順序) |
| `進行……的處理` / `實現……的優化` / `提供……的支撐` | Use the direct verb directly (e.g., 處理、加快、支援) |
| English equivalents: *leverage, empower, seamlessly, holistic, paradigm shift, frictionless, deep dive into the nuances of, serves as a cornerstone* | Use exact verbs and nouns (*use, enable, reduce latency by 40%, directly checks, depends on*) |

## 4. Visual & Structural Clarity

- Use Markdown headings, concise tables, and Mermaid diagrams (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`) only when they clarify structure faster than prose.
- Quote Mermaid node labels containing parentheses or brackets (`id["Label (Detail)"]`) and omit HTML tags inside Mermaid labels.
- Keep paragraphs short and scannable; never pack multiple unrelated ideas into one paragraph.
