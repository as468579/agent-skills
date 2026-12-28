# Model Matrix (Late-2026 Reference)

Pure data reference mapping abstract tiers (`flagship`, `balanced`, `fast`) to concrete `(Model + Effort)` pairs across Google, Anthropic, and OpenAI. Routing rules, vendor tie-breakers, and effort discipline live in [SKILL.md](../SKILL.md); pipeline discovery and host syntax live in [platform-adapters.md](./platform-adapters.md).

> Verified `AS_OF: 2026-12-28` against public quantitative benchmarks (`AA v5.1.1`, `Terminal-Bench 4.1`, `LiveBench 2026-12-16`, `GPQA Diamond`) with zero price anchoring and zero interpolated `N/A` values.

---

## 0. Standard Abstract Tier Mapping (Canonical `(Model + Effort)` SSoT)

Rank each vendor's active current-generation models by quantitative capability (excluding superseded/legacy models and any entry in the Exclude Lists below) into `#1 flagship (high)`, `#2 balanced (high)`, and `#3 fast (medium)`. Where a host exposes only 2 current-generation models for a vendor, align `balanced` to the cross-vendor `51–57` AA / `77.8–79.3` LiveBench Reasoning band and step `fast` down in effort.

| Vendor | `flagship` (`high`) | `balanced` (`high`) | `fast` (`medium`) | Same-Vendor Fallback Order |
| :--- | :--- | :--- | :--- | :--- |
| **Google** | `Gemini 4 Carbon (High)` | `Gemini 4 Neon (High)` | `Gemini Helium (Medium)` | `Gemini 4 Carbon` -> `Gemini 4 Neon` -> `Gemini Helium` -> `Gemini 4 Hydrogen (Medium/Low)` |
| **Anthropic** | `Claude Opus 5.5 (High)` | `Claude Opus 5.5 (High)` *(2-model host band alignment; shifts to `#1 Fable / #2 Opus / #3 Sonnet` when a 3rd higher tier is exposed)* | `Claude Sonnet 5.5 (Medium)` *(3-model hosts/API: `Claude Haiku 5.5`)* | `Claude Opus 5.5` -> `Claude Sonnet 5.5` -> `Claude Haiku 5.5` *(when exposed)* |
| **OpenAI** | `gpt-6.3-astra (high)` | `gpt-6.2-sol (high)` | `gpt-6.1-terra (medium)` | `gpt-6.3-astra` -> `gpt-6.2-sol` -> `gpt-6.1-terra` -> `gpt-6-luna (medium)` |

### Universal Exclude Lists
- **Superseded / Legacy Exclusions** *(excluded from active top-3 lineup)*: Any `Previous generation` / `Legacy` catalog entry, including `gpt-6.2-astra` (`TB 62.1% max`, `AA N/A`), `gpt-6.1-sol`, `gpt-6-astra`, `gpt-6-sol`, and `gpt-5.6-luna`.
- **Manual Exclude List** *(optional opt-in exclusions for extreme-cap models; currently empty)*: `None`.

---

## 1. Verified Quantitative Capability Lineup (`AS_OF: 2026-12-28`)

Missing public measurements are recorded verbatim as `N/A` and never interpolated.

### Google
**Core strengths**: Native 1M-token context, strong multimodal/UI understanding (`Neon`), deep agentic coding and scientific reasoning (`Carbon`), aggressive context caching.

| Model | Supported Efforts | AA v5.1.1 (by effort) | Terminal-Bench 4.1 | LiveBench (`2026-12-16`) | Tier & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Gemini 4 Carbon` | `Low, Medium, High` | `low/med=N/A, high=55` | `64.5%` (`high`) | `90.6 / 83.3 / 71.8` | `flagship` (`High`): GPQA `96.5%`, Arena `1529`. |
| `Gemini 4 Neon` | `Low, Medium, High, XHigh` | `low=39, med=N/A, high=57, xhigh=59` | `61.2%` | `89.6 / 79.0 / 82.6` | `balanced` (`High`): low fabrication rate, strong multimodal/UI. |
| `Gemini Helium` | `Low, Medium, High, XHigh` | `min=21, low=25, med=40, high=50, xhigh=55` | `60.6%` | `90.2 / 73.8 / 72.0` | `fast` (`Medium`): lightweight reasoning and fast scans. |
| `Gemini 4 Hydrogen` | `Low, Medium, High, XHigh` | `low=22, med=36, high=47, xhigh=51` | `56.4%` | `88.6 / 68.6 / 61.8` | 4th / ultra-light fallback (`Medium` / `Low`). |

### Anthropic
**Core strengths**: Surgical multi-file refactoring, deep state/logic tracing, top LiveBench coding and technical writing, 90% prompt cache read savings.

| Model | Supported Efforts | AA v5.1.1 (by effort) | Terminal-Bench 4.1 | LiveBench (`2026-12-16`) | Tier & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Claude Opus 5.5` | `Low, Medium, High` *(API also exposes `max`)* | `low/med/high=N/A, max=55` | `65.8%` (`max`) | `92.2 / 79.3 / 72.8` | `flagship` (`High`); also `balanced` on 2-model hosts (`79.3` reasoning parity). |
| `Claude Sonnet 5.5` | `Low, Medium, High` *(API also exposes `max`)* | `low/med/high=N/A, max=52` | `63.9%` (`max`) | `91.6 / 68.7 / 62.5` | `fast` (`Medium` on 2-model hosts; `High` strong coding fallback), GPQA `92.8%`. |
| `Claude Haiku 5.5` | *(Direct API / 3-model hosts)* | `N/A` | `N/A` | `N/A` | `fast` tier where exposed on 3-model hosts. |

### OpenAI
**Core strengths**: Autonomous terminal-driven edit-test-verify loops, top-end formal reasoning (`Astra`), fast everyday coding (`Sol`), visual/computer-use (`Terra`), ultra-light micro-tasks (`Luna`).

| Model | Default / Supported Efforts | AA v5.1.1 (by effort) | Terminal-Bench 4.1 | LiveBench (`2026-12-16`) | Tier & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `gpt-6.3-astra` | default `medium` (`low`–`max`, `ultra`, `persistent`) | `low=39, med=54, high=58, xhigh=59, max=61` | `66.2–68.2%` (`max`) | `90.1 / 88.6 / 74.4` | `flagship` (`high`): GPQA `94.4%`, Arena `1552`. |
| `gpt-6.2-sol` | default `low` (`low`–`max`) | `low=36, med=48, high=51, xhigh=52, max=54` | `61.5%` | `90.6 / 77.8 / 63.6` | `balanced` (`high`): everyday repo coding and test-fix loops. |
| `gpt-6.1-terra` | default `low` (`none`–`max`) | `none=25, low=28, med=34, high=38, xhigh=41, max=47` | `N/A` | `88.7 / 77.7 / 55.3` | `fast` (`medium`): fast generalist and visual/computer-use. |
| `gpt-6-luna` | default `medium` (`none`–`max`) | `none=9, low=9, med=16, high=19, xhigh=21, max=24` | `N/A` | `N/A` | 4th / ultra-light fallback (`medium`) for simple classification/extraction. |
