# Unslop Core (Shared Writing Baseline & Invariance Lock)

Mandatory prose baseline shared across `chat`, `commit`, and `doc` modes.

## 1. Bilingual Anti-Filler, Anti-Buzzword & Active Voice

- **Direct actor-verb sentences**: State who or what acts, what changes, and under what condition. Replace nominalization stacks (`進行……的處理`, `實現……的優化`, `提供……的支撐`) with direct verbs (`處理`, `加快`, `支援`).
- **Cut AI buzzwords & throat-clearing**: Delete `賦能`, `抓手`, `痛點`, `降噪`, `閉環`, `心智模型`, `認知坡度`, `值得注意的是`, `眾所皆知`, `這不僅是 X，更是 Y`, `總結來說`, and empty English fluff (*seamless, robust, holistic, leverage, delve, paradigm shift*).
- **Canonical identifiers**: Keep APIs, flags, symbols, and standard technical terms in English (`orchestrator`, `idempotency key`, `backpressure`) instead of stiff calques; gloss niche terms briefly in plain zh-TW on first mention when writing in Traditional Chinese.

## 2. Five English Clarity Principles

1. **Delete portable boilerplate**: Cut any sentence that would read identically in an unrelated repository; keep only concrete mechanisms, boundaries, and measurements.
2. **Preconditions before actions**: Put prerequisites and warnings ahead of the command or step they guard, and strip ease/politeness fillers (*just*, *simply*, *easily*, *quickly*, *please*) from procedural instructions.
3. **Disambiguate English syntax**: Place `only` and `not` directly beside the exact word they modify; avoid vague clause-referring `this` or `which`; write `a, b, or both` instead of `a/b` or `and/or`; keep one consistent term per concept throughout.
4. **Anti-rigidity escape valve**: If applying a rule makes a sentence stiffer or harder to parse, rewrite another way or keep the clearer original phrasing.
5. **First-time reader rule**: Describe the final architecture, behavior, and invariants directly—never narrate draft revision history.

## 3. Six-Category Engineering Invariance Lock

Before cutting any clause, ask: *"Could removing this make an engineer run a wrong command or make a wrong decision?"* If yes, keep it. Never corrupt:

1. **Verbatim artifacts**: Code blocks, identifiers, CLI commands/flags, file paths, line numbers, config keys, error strings, versions, URLs, and direct quotes.
2. **Numbers, thresholds & bounds**: Latency/memory figures, timeouts, Big-O bounds, version floors, sample sizes, and `AS_OF` dates.
3. **Conditions, negations & execution order**: Actor, environment/OS (`staging` vs. `prod`, `PowerShell 5.1` vs. `Bash`), `MUST`/`never`/`only when`/`unless`, and branching order (`run B only if A fails` != `run A then B`).
4. **Load-bearing technical qualifiers**: Preserve semantic precision (`atomically`, `synchronously`, `idempotently`, `monotonically`, `at-least-once`, `strictly before commit`).
5. **Epistemic certainty & source scope**: Keep verified fact vs. `[Inferred]` vs. `[UNVERIFIED GAP]` and exact test scope (`unit tests passed` != `all tests passed`).
6. **Decisions & blast radius**: Keep data-loss/irreversible warnings, breaking-change notices, rollback triggers, and explicit open questions.
