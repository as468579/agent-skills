# Engineering Chat Readability Patterns & Invariance Lock

Bilingual (`zh-TW` + `EN tech`) pattern reference for `unslop`. Vocabulary choices align with `write-doc/references/prose-baseline.md` while keeping this skill self-contained and portable.

---

## 1. Six High-Impact Readability Killers in Engineering Chat

| Category | What Slop Looks Like | Engineering Rewrite Rule |
| :--- | :--- | :--- |
| **1. Buried Lead & Process Narration** | Opening praise ("好問題！"), restating the user's prompt, or narrating tool steps ("我先讀了 A，接著查了 B，最後發現...") before stating the answer. | Put the root cause, decision, or fix in lines 1-3. Report results and evidence, not chronological search steps. |
| **2. Equal-Weight Bold-Header Wall** | 6 symmetric bullets (`- **效能考量**：...`, `- **可維護性**：...`) giving a 90% root cause and a 2% edge case the same visual weight. | Rank by likelihood or impact. Lead with the primary cause/path; tuck low-probability branches into a 1-line omitted-details pointer. |
| **3. Fence-Sitting Option Dumping** | Listing Pros/Cons for A/B/C and ending with "取決於你的團隊需求與具體場景，請自行權衡". | Pick one concrete default and state the exact **flip condition** (threshold or constraint that makes another option win). |
| **4. Bilingual Imbalance & Private Labels** | Translating grep-able English terms into stiff calques (`編排器`, `冪等性鍵值`), or leaking unexplained internal labels ("Phase B gate") and niche acronyms (`TOCTOU`, `fencing token`). | Keep canonical APIs, flags, identifiers, and standard tech concepts in English. Gloss niche terms once in plain zh-TW in parentheses; never assume the reader knows private labels. |
| **5. Translationese, Nominalization & Code Narration** | "透過對快取失效機制進行優化，實現延遲的有效收斂"; or pasting a 10-line diff then narrating every line of obvious syntax. | Use direct **Actor -> Verb -> State Change / Failure Condition** sentences. For code, explain only non-obvious invariants, lock order, or failure boundaries. |
| **6. Vague Deixis & Summary Echo** | "這個檔案" / "上述設定" without exact paths/symbols; ending a short reply with "總結來說..." repeating paragraph 1; boilerplate safety reminders ("記得在正式環境充分測試"). | Name exact `file:line`, symbol, or command. Stop once the final useful point is made—no recap paragraph or generic advice. |

---

## 2. zh-TW Engineering Anti-Calque & Anti-Filler Quick Table

*(Aligned with `write-doc/references/prose-baseline.md`; self-contained for cross-platform use.)*

| Avoid in Engineering Chat | Prefer Instead |
| :--- | :--- |
| `進行……的處理` / `實現……的優化` / `提供……的支撐` | Direct verb: `處理`、`加快`、`支援` |
| `賦能`、`抓手`、`痛點`、`降噪`、`閉環`、`心智模型`、`認知坡度` | Concrete mechanism or actor-action phrase (`解決 <具體問題>`、`減少雜訊`、`閱讀順序`) |
| Forced English-to-zh-TW calques: `編排器`、`冪等性鍵`、`背壓` (alone) | Keep canonical English (`orchestrator`, `idempotency key`, `backpressure`) + brief zh-TW gloss on first niche mention |
| `值得注意的是`、`眾所皆知`、`這不僅是 X，更是 Y`、`總結來說` | Delete the throat-clearing wrapper; state the fact or contrast directly |
| Empty English fluff: *seamless, robust, holistic, leverage, delve, tapestry, paradigm shift* | Exact mechanism or measurement (*reduces latency by 40%*, *retries 3 times with 2s backoff*) |

---

## 3. Six-Category Engineering Invariance Lock (Never Corrupt)

Run this checklist against the source text before finalizing any rewrite:

1. **Verbatim Artifacts**: Code blocks, inline identifiers, CLI commands and flags (`--no-ff`, `-race`), file paths and line numbers, config keys, env vars, error strings, version numbers, URLs, and direct quotations.
2. **Numbers, Thresholds & Bounds**: Latency/memory figures, timeouts (`500ms` vs `5s`), Big-O complexity, version floors (`>= 18.17`), sample sizes, and `AS_OF` dates.
3. **Conditions, Negations & Execution Order**: Who acts, which environment/OS (`staging` vs `prod`, `PowerShell 5.1` vs `Bash`), `MUST` / `never` / `only when` / `unless`, and conditional branching (**changing "run B only if A fails" into "run A then B" is a hard failure**).
4. **Load-Bearing Technical Qualifiers**: Keep precise adverbs and qualifiers that carry engineering semantics (`atomically`, `synchronously`, `idempotently`, `monotonically`, `at-least-once`, `strictly before commit`). Do **not** blindly strip adverbs.
5. **Epistemic Certainty & Source Scope**: Preserve verified fact vs. inferred hypothesis vs. unverified assumption, and test scope (`unit tests passed` != `all tests passed`; `not yet reproduced` != `ruled out`).
6. **Actionable Decisions & Blast Radius**: Keep data-loss/irreversible warnings, breaking-change notices, rollback boundaries, and explicit decision questions/options awaiting the user.
