# My Agent Skills

A cross-platform collection of 9 Agent Skills following the open Agent Skills specification (`skills/<name>/SKILL.md`), compatible with Antigravity, OpenAI Codex, Claude Code, and Cursor.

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

> **Upgrading from an older manual-copy install**: `unslop` and `write-doc` were merged into `write-studio`. Delete any leftover `~/.agents/skills/unslop` and `~/.agents/skills/write-doc` directories on existing machines so old copies do not conflict with `write-studio`.

## Included Skills (9)

| Skill | Purpose |
| :--- | :--- |
| `clarify-before-acting` | Clarifies ambiguous goals, direction, and scope before editing or launching pipelines. |
| `deep-research` | Multi-model primary-source verification producing a traceable `evidence-pack.md`. |
| `deep-study` | End-to-end first-principles study workflow coordinating `deep-research` and `write-studio` (`mode="doc"`, `doc_type="study-guide"`). |
| `model-council` | Parallel multi-vendor answer comparison, blind judging, and synthesis. |
| `model-router` | Task-specialty (`T0`–`T7`) model routing, symmetric pipeline discovery, and cost/fallback guardrails. |
| `skill-designer` | Benchmarks high-usage public skills before proposing and authoring a new skill. |
| `ui-grill-me` | Relentless UI design interview with visual concept confirmation before coding. |
| `ui-studio` | All-in-one UI design, implementation, verification, and read-only audit workbench. |
| `write-studio` | Unified engineering writing workbench covering `chat` (unslop), `commit` (Git commit messages), and `doc` (standalone technical documents with independent review). |

## Templates, Local Adapters & Machine-Specific Setup

1. **Built-In Design-Doc Template (`write-studio` `mode="doc"`, `doc_type="design-doc"`)**:
   The default design-doc template is bundled directly at `skills/write-studio/references/DESIGN-DOC.md`—no manual copy to `~/.codex/templates/` is required. `write-studio` resolves templates dynamically in priority order: explicit user path/link > optional `references/local-adapter.md` > built-in `references/DESIGN-DOC.md` (and fails closed if the resolved source cannot be read).
2. **Optional `references/local-adapter.md` Extension**:
   Skills such as `model-router` and `write-studio` check for an optional untracked `references/local-adapter.md` inside their skill directory to apply machine-specific guardrails, external bridge restrictions, or custom template sources. When the file is absent, every skill runs cleanly on its generic cross-platform rules.
3. **Optional UI Style Starter (`ui-studio` / `ui-grill-me`)**:
   Copy `templates/UI-STYLE.md` to `~/.agents/UI-STYLE.md` only if you want the starter UI style preferences and do not already have your own.
4. **Model Catalog & Dynamic Bridge Discovery (`model-router` / `model-council`)**:
   `skills/model-router/references/model-matrix.md` holds pure vendor tier mappings and benchmark data. At runtime, `model-router/references/platform-adapters.md` discovers native pipelines plus any registered read-only `*-bridge` MCP servers symmetrically (with anti-loop protection) and falls back cleanly to local native pipelines when no bridge is configured.

## Public Repository Hygiene

This repository tracks only portable skills and generic templates. Never commit credentials, OAuth tokens, local absolute paths, `node_modules/`, machine-local `references/local-adapter.md` overrides, or harness runtime directories (`~/.gemini/antigravity/`, `~/.codex/sessions/`, `~/.codex/auth.json`).
