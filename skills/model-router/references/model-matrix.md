# Model Matrix (Late-2026 Reference)

Single source of truth mapping abstract tiers (`flagship`, `balanced`, `fast`) and `T1–T7` task classes to concrete `(Model + Effort)` pairs across Google Gemini, Anthropic Claude (ANT), and OpenAI (Codex).

> Synced against live Antigravity (AGY `swarm`) and OpenAI Codex (`codex-bridge`) catalogs on `2026-12-28`. Rankings use verified quantitative capability benchmarks (`AA v5.1.1`, `Terminal-Bench 4.1`, `LiveBench 2026-12-16`, `GPQA Diamond`) with zero price anchoring and zero interpolated `N/A` values.

---

## 0. Standard Abstract Tier Mapping (Canonical `(Model + Effort)` SSoT)

**Selection Rule**: For each vendor, rank active current-generation available models by quantitative capability (excluding superseded `Previous generation` / `Legacy` models and any entry in the optional Manual Exclude List below) into `#1 Flagship`, `#2 Balanced`, `#3 Fast`, paired with the universal effort ladder **`high` / `high` / `medium`**. Where a vendor exposes fewer than 3 current-generation models on a host (currently ANT on AGY has 2), align `Balanced` to the cross-vendor `51–57` AA / `77.8–79.3` LiveBench Reasoning band and step `Fast` down in effort.

| Vendor / Host | `flagship` (`high`) | `balanced` (`high`) | `fast` (`medium`) |
| :--- | :--- | :--- | :--- |
| **Google Gemini (AGY)** | `Gemini 4 Carbon (High)` | `Gemini 4 Neon (High)` | `Gemini Helium (Medium)` *(4th/ultra-light fallback: `Gemini 4 Hydrogen (Medium/Low)`)* |
| **OpenAI (Codex)** | `gpt-6.3-astra (high)` | `gpt-6.2-sol (high)` | `gpt-6.1-terra (medium)` *(4th/ultra-light fallback: `gpt-6-luna (medium)`)* |
| **Anthropic / ANT (AGY)** | `Claude Opus 5.5 (High)` | `Claude Opus 5.5 (High)` *(band-aligned while AGY has 2 ANT models; shifts to `#1 Fable / #2 Opus / #3 Sonnet` if a 3rd higher tier arrives)* | `Claude Sonnet 5.5 (Medium)` *(Claude Code / API 3-model lineup: `Claude Haiku 5.5`)* |
| **AGY Native Subagent Tiers** | `"pro"` | `"flash"` | `"flash_lite"` |
| **Claude Code Aliases** | `opus` (`high`) | `sonnet` (`high`) | `haiku` (`medium`) |

### Catalog Sync & Upgrade Rules
1. **Division of Responsibility**: This table owns `(Model + Effort)` tier mapping. Live discovery (`swarm(action="models", all=true)` and `codex-bridge:models`) verifies model availability, remaining quota, and supported efforts—it never guesses `balanced`/`fast` tiers from raw vendor ordering.
2. **New Model / Effort Detection**: When live discovery shows a model slug or newly unlocked effort absent from this table, keep running the verified mapped entry for the current task and append one line at the end of the reply: `[catalog-notice] New unmapped model/effort detected: <id> (run "update model-matrix" when ready)`. Never silently edit this file during an unrelated task.
3. **Deprecation & Effort Clamping**: If a mapped model is removed or quota-exhausted in live discovery, fall back to the same vendor's next surviving lower entry without silently escalating upward (`fast < balanced < flagship`). If a requested effort is unsupported by the live model (`supported_reasoning_levels` on Codex or live effort variants on AGY), clamp downward one step and tag `[effort-clamped: <Requested> -> <Actual>]`.
4. **Manual Exclude List** *(optional opt-in exclusions for extreme-cap models; currently empty)*: `None`.

---

## 1. Verified Quantitative Capability Lineup (`AS_OF: 2026-12-28`)

Missing public measurements are recorded verbatim as `N/A` and never interpolated.

### Google Gemini (Live AGY `swarm` Catalog)
**Core edge**: Native 1M-token context, strong multimodal/UI understanding (`Neon`), deep agentic coding & scientific reasoning (`Carbon`), aggressive context caching.

| Model (AGY `swarm`) | Supported Efforts | AA v5.1.1 (by effort) | Terminal-Bench 4.1 | LiveBench (`2026-12-16`) | Role & Sweet Spot |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Gemini 4 Carbon` | `Low, Medium, High` | `low/med=N/A, high=55` | `64.5%` (`high`) | `90.6 / 83.3 / 71.8` | `flagship` (`High`): deep reasoning, whole-repo architecture, security audits, GPQA `96.5%`, Arena `1529`. |
| `Gemini 4 Neon` | `Low, Medium, High, XHigh` | `low=39, med=N/A, high=57, xhigh=59` | `61.2%` | `89.6 / 79.0 / 82.6` | `balanced` (`High`): everyday frontier SWE, multimodal UI-to-code (`T3`), low fabrication rate. |
| `Gemini Helium` | `Low, Medium, High, XHigh` | `min=21, low=25, med=40, high=50, xhigh=55` | `60.6%` | `90.2 / 73.8 / 72.0` | `fast` (`Medium`): lightweight reasoning, repo scans, fast verification loops. |
| `Gemini 4 Hydrogen` | `Low, Medium, High, XHigh` | `low=22, med=36, high=47, xhigh=51` | `56.4%` | `88.6 / 68.6 / 61.8` | 4th / ultra-light fallback (`Medium` / `Low`) for bulk extraction or quota conservation. |

*(Outside `swarm`, AGY `invoke_subagent` exposes native abstract tiers `"pro"`, `"flash"`, and `"flash_lite"`.)*

### Anthropic / ANT (Live AGY `swarm` Catalog)
**Core edge**: Surgical multi-file refactoring, deep state/logic tracing, top LiveBench coding & technical writing, 90% prompt cache read savings.

| Model (AGY `swarm`) | Supported Efforts (AGY) | AA v5.1.1 (by effort) | Terminal-Bench 4.1 | LiveBench (`2026-12-16`) | Role & Sweet Spot |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Claude Opus 5.5` | `Low, Medium, High` *(native API `max` unavailable on AGY)* | `low/med/high=N/A, max=55` | `65.8%` (`max`) | `92.2 / 79.3 / 72.8` | `flagship` & `balanced` (`High` on AGY): multi-file refactoring, complex state/async debugging, PR/architecture review, cross-vendor reasoning parity (`79.3`). |
| `Claude Sonnet 5.5` | `Low, Medium, High` *(native API `max` unavailable on AGY)* | `low/med/high=N/A, max=52` | `63.9%` (`max`) | `91.6 / 68.7 / 62.5` | `fast` (`Medium` on AGY; `High` for strong coding fallback): clean docs/ADRs, scoped features, GPQA `92.8%`. |
| `Claude Haiku 5.5` | *(External Claude Code / API only; absent on AGY)* | `N/A` | `N/A` | `N/A` | Fast tier on Claude Code / direct API for syntax/lint fixes, routing, classification, and compaction. |

### OpenAI (Live Codex Catalog via `codex-bridge:models`)
**Core edge**: Autonomous terminal-driven edit-test-verify loops, top-end formal reasoning (`Astra`), fast everyday coding (`Sol`), visual/computer-use (`Terra`), ultra-light micro-tasks (`Luna`).

| Model Slug (`codex-bridge`) | Default Effort | AA v5.1.1 (by effort) | Terminal-Bench 4.1 | LiveBench (`2026-12-16`) | Role & Sweet Spot |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `gpt-6.3-astra` | `medium` *(supports `low`–`max`, `ultra`, `persistent`)* | `low=39, med=54, high=58, xhigh=59, max=61` | `66.2–68.2%` (`max`) | `90.1 / 88.6 / 74.4` | `flagship` (`high`): deep reasoning, architecture, security audits, hardest bugs; GPQA `94.4%`, Arena `1552`. |
| `gpt-6.2-sol` | `low` | `low=36, med=48, high=51, xhigh=52, max=54` | `61.5%` | `90.6 / 77.8 / 63.6` | `balanced` (`high`): everyday repo coding, multi-file diffs, terminal test-fix-verify loops, technical synthesis. |
| `gpt-6.1-terra` | `low` | `none=25, low=28, med=34, high=38, xhigh=41, max=47` | `N/A` | `88.7 / 77.7 / 55.3` | `fast` (`medium`): fast generalist + visual understanding and computer-use workflows (`T3`). |
| `gpt-6-luna` | `medium` | `none=9, low=9, med=16, high=19, xhigh=21, max=24` | `N/A` | `N/A` | 4th / ultra-light fallback (`medium`) strictly for simple classification, JSON extraction, and bulk triage. |

*(Superseded previous-generation/legacy OpenAI slugs in the live catalog—`gpt-6.2-astra` (`TB 62.1% max`, `AA N/A`), `gpt-6.1-sol`, `gpt-6-astra`, `gpt-6-sol`, `gpt-5.6-luna`—are excluded from the top-3 active lineup.)*

---

## 2. Task-Specialty Direct Mapping & Tie-Breakers

| Class | Primary Pick (`(Model + Effort)`) | Fast / Fallback Alternative | Tie-Breaker Rule |
| :--- | :--- | :--- | :--- |
| **`T1` Scan / Extract / Bulk** | `Gemini Helium (Medium)` / `gpt-6.1-terra (medium)` / `Claude Sonnet 5.5 (Medium)` | `Gemini 4 Hydrogen (Medium/Low)` / `gpt-6-luna (medium)` / `flash_lite` / `haiku` | Input >100K tokens or logs/PDFs -> `Gemini Helium (Medium)` or `flash_lite`; short triage/extraction -> `gpt-6.1-terra (medium)` or `Claude Sonnet 5.5 (Medium)`. |
| **`T2` Feature & Test Loop** | `Gemini 4 Neon (High)` / `gpt-6.2-sol (high)` / `Claude Opus 5.5 (High)` | `Claude Sonnet 5.5 (High)` / `Gemini Helium (Medium)` | Heavy CLI test-fix iteration -> `gpt-6.2-sol (high)`; fast end-to-end SWE -> `Gemini 4 Neon (High)`; strict multi-file conventions -> `Claude Opus 5.5 (High)` or `Sonnet 5.5 (High)`. |
| **`T3` UI / Visual / Multimodal** | `Gemini 4 Neon (High)` (screenshots, Figma, video, large design system) | `gpt-6.1-terra (medium)` (visual/computer-use) or `flash` | Visual/layout/CSS/video bug -> `Gemini 4 Neon (High)` or `gpt-6.1-terra (medium)`; pure React/Vue state/lifecycle bug -> treat as `T2` or `T4`. |
| **`T4` Multi-File Refactor & Deep Debug** | `Claude Opus 5.5 (High)` or `Gemini 4 Carbon (High)` | `Gemini 4 Neon (High)` or `gpt-6.2-sol (high)` | Need >400K context across monorepo -> `Gemini 4 Carbon (High)` or `Neon (High)`; surgical cross-module refactor -> `Claude Opus 5.5 (High)`; OpenAI complex refactor -> `gpt-6.3-astra (high)`. |
| **`T5` Algorithms / Math / Hard Root Cause** | `gpt-6.3-astra (high)` or `Gemini 4 Carbon (High)` | `gpt-6.2-sol (high)` (bounded check before escalating) | Self-contained algorithm/math/logic puzzle -> `gpt-6.3-astra (high)` (manually escalate to `xhigh` only on extreme problems); repo-wide root cause -> `Gemini 4 Carbon (High)`. |
| **`T6` Architecture & Security Audit** | `Gemini 4 Carbon (High)`, `Claude Opus 5.5 (High)`, or `gpt-6.3-astra (high)` | `Gemini 4 Neon (High)` or `gpt-6.2-sol (high)` (routine PR review) | Cross-vendor audits use all three `flagship` (`high`) models concurrently via `model-council` Deep Mode / `deep-research`. |
| **`T7` Docs / Research / Writing** | `Claude Opus 5.5 (High)` / `gpt-6.2-sol (high)` / `Gemini 4 Neon (High)` | `Claude Sonnet 5.5 (Medium)` / `Gemini Helium (Medium)` / `gpt-6.1-terra (medium)` | High-rigor docs/ADRs -> `Claude Opus 5.5 (High)` or `Sonnet 5.5 (High)`; reading 20+ docs/PDFs -> `Gemini 4 Neon (High)` or `Helium (Medium)`. |

---

## 3. Efficiency & Effort Discipline

- **Cache first**: On repeated queries against the same repository or large spec, batch read-only questions into one session/agent to exploit prompt/context caching.
- **Explicit effort pass-through**: Always pass explicit `(Model + Effort)` from Section 0 (`high / high / medium`)—including `reasoning_effort` on `codex-bridge:ask`/`resume`—rather than relying on silent CLI defaults. Avoid auto-selecting `max`, `ultra`, or `persistent` modes unless the user explicitly asks.
- **Keep outputs short**: Instruct subagents to return structured diffs, `file:line` citations, or compact bullet lists rather than essays.
