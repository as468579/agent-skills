# My Agent Skills

A cross-platform collection of 12 Agent Skills following the open Agent Skills specification (`skills/<name>/SKILL.md`), compatible with Antigravity, OpenAI Codex, Claude Code, and Cursor.

## Quick Install (Remote Machine)

### Option 1: Install with `npx skills` (Recommended)

```bash
npx skills add as468579/agent-skills -g
```

To pull updates later, re-run the install command or run `npx skills update`.

> Support for specific agent directories depends on the version of `npx skills` installed on the target machine. If your agent harness is not auto-detected, use Option 2.

### Option 2: Pure Git (Zero Extra CLIs)

**macOS / Linux:**

```bash
git clone https://github.com/as468579/agent-skills.git ~/.agent-skills
mkdir -p ~/.agents/skills
cp -R ~/.agent-skills/skills/* ~/.agents/skills/
```

**Windows (PowerShell):**

```powershell
git clone https://github.com/as468579/agent-skills.git "$HOME\.agent-skills"
New-Item -ItemType Directory -Path "$HOME\.agents\skills" -Force | Out-Null
Copy-Item -Path "$HOME\.agent-skills\skills\*" -Destination "$HOME\.agents\skills" -Recurse -Force
```

To update later with Option 2, run `git -C ~/.agent-skills pull --ff-only` and re-copy `skills/` into `~/.agents/skills/`.

## Included Skills (12)

| Skill | Purpose |
| :--- | :--- |
| `clarify-before-acting` | Clarifies ambiguous goals, direction, and scope before editing or launching pipelines. |
| `deep-research` | Multi-model primary-source verification producing a traceable `evidence-pack.md`. |
| `deep-study` | End-to-end first-principles study workflow coordinating `deep-research` and `write-doc`. |
| `grill-me` | Manual `/grill-me` slash wrapper (`disable-model-invocation: true`) invoking `grilling`. |
| `grilling` | Relentless frontier-based design interview to resolve open decisions. |
| `model-council` | Parallel multi-vendor answer comparison, blind judging, and synthesis. |
| `model-router` | Task-specialty (`T0`–`T7`) model routing and cost/fallback guardrails. |
| `skill-designer` | Benchmarks high-usage public skills before proposing and authoring a new skill. |
| `ui-grill-me` | Relentless UI design interview with visual concept confirmation before coding. |
| `ui-studio` | All-in-one UI design, implementation, verification, and read-only audit workbench. |
| `unslop` | Removes structural bloat and translationese from engineering replies while preserving invariants. |
| `write-doc` | Standalone document writer (`study`, `design-doc`, `readme`, `api-spec`, `brief`) with independent review. |

## Templates & Machine-Specific Setup

1. **Required for `write-doc` (`doc_type=design-doc`)**:
   `write-doc` fails closed if `~/.codex/templates/DESIGN-DOC.md` is missing. Copy `templates/DESIGN-DOC.md` there before drafting design docs:
   - macOS / Linux: `mkdir -p ~/.codex/templates && cp templates/DESIGN-DOC.md ~/.codex/templates/`
   - Windows (PowerShell): `New-Item -ItemType Directory -Path "$HOME\.codex\templates" -Force | Out-Null; Copy-Item templates\DESIGN-DOC.md "$HOME\.codex\templates\"`
2. **Optional for `ui-studio` / `ui-grill-me`**:
   Copy `templates/UI-STYLE.md` to `~/.agents/UI-STYLE.md` only if you want the starter UI style preferences and do not already have your own.
3. **Model Catalog Adaptation (`model-router` / `model-council`)**:
   `skills/model-router/references/model-matrix.md` reflects the author's live model lineup. On a new machine or different account, let your agent verify live available models and adapt tiers as needed. External MCP bridges such as `codex-bridge` are optional; skills fall back to locally available models when absent.

## Public Repository Hygiene

This repository tracks only portable skills and generic templates. Never commit credentials, OAuth tokens, local absolute paths, `node_modules/`, or harness runtime directories (`~/.gemini/antigravity/`, `~/.codex/sessions/`, `~/.codex/auth.json`).
