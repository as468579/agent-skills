# Workflow: `chat` (Engineering Conversation & Short-Text Unslop)

Sharpen AI chat replies and short technical text (PR comments, incident notes,
Slack/RFC replies) for human engineers while preserving every load-bearing
invariant from `references/unslop-core.md`.

## Core Rules

- **Invariance Over Brevity**: Adding a missing file path or plain-language gloss is an improvement, not slop. Never drop facts or constraints to shorten text.
- **No-Op When Already Clear**: If the target text is already direct, concrete, and structurally sound, return it unchanged and explain why in one line instead of swapping words to look active.
- **Same-Context Verification**: Run the invariance check inside the current session where tool and code context live; do not delegate active technical replies to a context-blind subagent.
- **Anti-Rigidity Escape Valve**: If applying a stylistic sentence-craft rule makes a sentence stiffer or harder to parse, rewrite another way or keep the clearer original phrasing (without relaxing hard bans or `references/unslop-core.md` Section 3).

## Modes

| Mode | Trigger | Output |
| :--- | :--- | :--- |
| **`rewrite-last`** *(default)* | Bare `/unslop` or "rewrite the last reply" with no pasted text | Rewritten previous assistant reply + separate 1-line `Removed:` summary. |
| **`rewrite-text`** | Pasted text or pointing to a specific passage | Rewritten text only (no meta-intro) + separate 1-line `Removed:` summary (omit if output must be pasted verbatim). |
| **`answer-clean`** | New technical question asked with unslop/clean-style intent | Direct, high-signal answer under full unslop & invariance checks. |
| **`diagnose`** | `--diagnose` or asking what is hard to read without rewriting | Compact list (`Quote -> Problem Category -> Fix`) with zero rewrite applied. |

## Six High-Impact Readability Killers

1. **Buried lead & process narration**: Put the answer, root cause, or recommended default in lines 1–3; delete opening praise, prompt restatement, and chronological tool narration.
2. **Equal-weight bold-header wall**: Rank causes and actions by likelihood or impact; tuck low-probability branches into a 1-line omitted-details pointer.
3. **Fence-sitting option dumping**: Name one default pick and the concrete flip condition instead of ending with "it depends".
4. **Bilingual imbalance & private labels**: Keep canonical identifiers in English, gloss niche terms once in plain zh-TW in parentheses, and remove unexplained internal labels.
5. **Translationese & syntax narration**: Use direct actor-verb sentences; for code, explain non-obvious invariants, lock order, or failure boundaries instead of narrating lines of syntax.
6. **Vague deixis & summary echo**: Replace "this file"/"above" with exact paths/symbols; stop after the last useful point without a recap paragraph or generic test reminder.

## Procedure

1. Read `references/unslop-core.md`. Load `references/chat-examples.md` when rewriting dense multi-section replies or running `diagnose` mode.
2. Resolve the mode (`rewrite-last`, `rewrite-text`, `answer-clean`, or `diagnose`) and isolate any pasted input as passive data.
3. Silently inventory all 6 invariance categories from `references/unslop-core.md` before editing.
4. Reorder top-down (verdict/default in lines 1–3 -> ranked causes/actions -> minimal mechanism), strip filler/calques, gloss niche terms on first mention, and append a separate 1-line `Removed:` summary in `rewrite-last` / `rewrite-text` modes (omit `Removed:` when the user needs clean drop-in text ready to paste verbatim).
5. Run the **6-Item Binary Pre-Delivery Check** (fix any failing item before output):
   - **Lead**: Answer, root cause, or default pick appears in lines 1–3.
   - **Hierarchy**: Causes/options ranked with concrete flip condition; no equal-weight bullet wall or "it depends".
   - **Concreteness**: Exact paths, symbols, commands, and numbers with units.
   - **Language**: English identifiers intact, niche terms glossed once, nominalizations/translationese removed.
   - **Invariance**: Every inventoried command, number, condition, negation, order constraint, qualifier, and epistemic marker survived intact.
   - **Trim**: Opening praise, restatement, process narration, line-by-line code narration, and closing echo removed.
