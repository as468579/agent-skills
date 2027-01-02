# Unslop Core (Shared Writing Baseline & Invariance Lock)

Mandatory prose baseline shared across writing, review, and explanation workflows. Route-specific or deliverable-specific tone and formatting rules live in each workflow or profile and override this baseline only where explicitly stated, never relaxing Section 3.

## 1. Bilingual Anti-Filler, Zero Metaphors, Punctuation & Active Voice

- **Direct actor-verb sentences & plain words**: Name the concrete actor (function, thread, caller, service), what changes, and under what condition. Replace nominalization stacks (`進行……的處理`, `實現……的優化`, `提供……的支撐`) with direct verbs (`處理`, `加快`, `支援`). Prefer plain words (`用` / `use`, `是` / `is`, `有` / `has`, `確認` / `check`).
- **Cut AI buzzwords, inflated verbs & forced patterns**: Delete `賦能`, `抓手`, `痛點`, `降噪`, `閉環`, `心智模型`, `認知坡度`, `值得注意的是`, `眾所皆知`, `這不僅是 X, 更是 Y`, `不僅僅是 X, 更是 Y`, `總結來說`, `無縫整合`, `深度賦能`, `顯著提升`, `值得強調的是`, and empty English fluff (*additionally, crucial, delve, enhance, foster, holistic, landscape, leverage, paradigm shift, pivotal, robust, seamless, seamlessly, showcase, testament, underscore, utilize, vibrant*, and filler *ensure*). Cut trailing `-ing` filler clauses (e.g., `", ensuring maintainability"`), `"not just X, but Y"`, and forced triads.
- **Zero metaphors or analogies**: State concrete mechanisms, data structures, and control flow directly. Ban real-world analogies, personified code, and figurative abstract metaphor nouns (`substrate`, `wedge`, `vector`, `nexus`, `harness`, `scaffolding`, `paradigm`, `flywheel`, `北極星`, `基座`, `抓手`, `賦能`). Literal engineering terms and code identifiers (`std::vector`, `test harness`) remain protected under Section 3.
- **No em-dashes, en-dashes, or hyphens used as dashes**: In newly written prose, use periods (`。` / `.`) or commas (`，` / `,`) instead, and split piled-up clauses into separate sentences. Literal quotes, CLI flags, code, numeric ranges from source data, and required template or status literals remain protected under Section 3.
- **No chatbot fluff, bold-label restatements, or decorative emojis**: Skip praise openers (`"Great work overall!"`, `"Great question!"`, `"這段程式碼寫得很好"`), filler closers (`"希望這有幫助"`, `"有任何問題隨時問我"`, `"Let me know if..."`, `"the rest follows"`), and throat-clearing (`"It is important to note that"`, `"In order to"`, `"At its core"`). Never write bold-label restatements (`**Issue:** This line has an issue...`, `**核心邏輯:** 這段核心邏輯...`); structured field headers (e.g., `**Location**:`) remain allowed. Never use decorative emojis.
- **Canonical identifiers & consistent naming**: Reuse one consistent name per concept throughout. Keep APIs, flags, types, symbols, and `file:line` in exact English instead of stiff calques; gloss niche terms briefly in plain zh-TW on first mention when writing in Traditional Chinese.

## 2. English Clarity & Concrete Specificity

1. **Concrete facts over portable boilerplate**: Name the exact variable, lock, caller, queue, return value, command, boundary, or measurement. Cut any sentence that would read identically in an unrelated repository or change.
2. **Disambiguate English syntax**: Keep one idea per sentence; place `only` and `not` directly beside the exact word they modify; avoid vague clause-referring `this` or `which`; write `a, b, or both` instead of `a/b` or `and/or`.

## 3. Six-Category Engineering Invariance Lock

Before cutting any clause, ask: *"Could removing this make an engineer run a wrong command or make a wrong decision?"* If yes, keep it. Never corrupt:

1. **Verbatim artifacts**: Code blocks, diff hunks, identifiers, CLI commands/flags, file paths, line numbers, config keys, error strings, versions, URLs, direct quotes, and required template or status literals. (Moving long file paths or URLs out of narrative prose into a bottom References list does not violate this lock as long as the exact `path:line` or URL is preserved verbatim in References.)
2. **Numbers, thresholds & bounds**: Latency/memory figures, timeouts, Big-O bounds, version floors, sample sizes, and `AS_OF` dates.
3. **Conditions, negations & execution order**: Actor, environment/OS (`staging` vs. `prod`, `PowerShell 5.1` vs. `Bash`), `MUST`/`never`/`only when`/`unless`, and branching order (`run B only if A fails` != `run A then B`).
4. **Load-bearing technical qualifiers**: Preserve semantic precision (`atomically`, `synchronously`, `idempotently`, `monotonically`, `at-least-once`, `strictly before commit`).
5. **Epistemic certainty & source scope**: Preserve the active workflow's calibrated epistemic certainty markers and source scope (e.g., verified fact vs. `Inferred`, `Speculative`, `Unknown`, or `[UNVERIFIED GAP]`, and exact test scope such as `unit tests passed` != `all tests passed`). Never upgrade inferred, speculative, or unverified hedges into bare causal assertions.
6. **Decisions & blast radius**: Keep data-loss/irreversible warnings, breaking-change notices, rollback triggers, and explicit open questions.
