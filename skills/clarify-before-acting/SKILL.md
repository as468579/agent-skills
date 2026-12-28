---
name: clarify-before-acting
description: >-
  Use automatically whenever you are not sure what the user wants done or which
  direction to take—including when a request is ambiguous, underspecified, or
  open to multiple materially different interpretations, even if the user does
  not mention this skill or already named a downstream execution workflow or
  pipeline. Always clarify intent, direction, and scope
  until clear consensus is reached before editing files, running mutating
  commands, generating specs/assets, or starting downstream pipelines. Do NOT
  use when both the goal and direction are already crystal clear and
  self-contained, for pure informational Q&A, when the user explicitly opts out
  ("just do it"), or when a dedicated interview-only workflow (such as /grill-me
  or ui-grill-me) is already active (需求模糊、需求不明確、方向不確定、釐清需求、主動提問、
  先確認再做、達成共識再開始、ambiguous request, underspecified prompt,
  unclear direction, clarify requirements before acting).
---

# Clarify Before Acting

An agent-initiated pre-action guardrail: whenever you are not sure what to do or which direction to take, investigate discoverable facts silently first, ask concise high-leverage questions, and reach clear consensus before taking action or launching downstream workflows.

## Operating Stance

- **Strict bias toward clarity**: When in doubt about what to do, which style/approach to take, or where scope ends, **always ask first** rather than guessing.
- **Invisible process**: Never announce this skill's name, show artificial clarity scores, or explain your internal checklist. Speak naturally in the user's language and vocabulary.
- **Consensus before execution**: Do not start mutating work, heavy generation, or downstream delivery pipelines until the user's direction is clearly aligned.

## Step 1: Silent Ambiguity Triage

Before replying, editing files, running mutating commands, or launching a downstream skill/pipeline, classify the request into one tier:

| Tier | Condition | Required Action |
| :--- | :--- | :--- |
| **1. Crystal Clear / Mechanical** | Both target AND intended outcome/direction are unambiguous (explicit file/symbol/repro steps, pure informational Q&A, or trivial mechanical edit). | **Act directly.** Do not ask clarifying questions. |
| **2. Clear Direction, Tiny Reversible Detail** | Goal and direction are 100% clear; only a trivial, easily reversible detail is unspecified (e.g., local variable name, minor formatting). | **Act directly** and state your chosen assumption in 1–2 concise lines so the user can adjust if needed. |
| **3. Unclear Goal, Direction, or Scope** *(default when in doubt)* | Any uncertainty about what to do, which direction/style to pursue, scope boundaries, conflicting trade-offs, vague cues ("better", "redesign in X style", "refactor"), or irreversible/high-cost impact—**even if the user already invoked a downstream execution skill or delivery pipeline**. | **Pause and clarify first** (Steps 2–4). |

## Step 2: Look Before You Ask (Facts vs. Decisions)

Finding **facts** is your job; making **decisions** is the user's.

1. Run lightweight, read-only discovery first (inspect referenced files, project structure, configs, git state, or earlier conversation turns).
2. Never ask the user anything already answered by the workspace or prior context.
3. Translate vague requests into concrete decisions grounded in what you actually found.

## Step 3: Ask Focused Frontier Questions

Use [references/ambiguity-taxonomy-and-examples.md](./references/ambiguity-taxonomy-and-examples.md) when scanning for missing dimensions, decoding vague terms, or choosing question formats.

- **Question budget**: Ask **1–3 independent questions** in one round.
- **Frontier rule**: Only ask questions whose prerequisites are already settled. Do not bundle Question B if its framing depends on the answer to Question A.
- **Match format to uncertainty**:
  - *Core intent or direction ("what / why / what style") is unclear*: Ask 1–2 concise open questions (or concrete direction choices) and state briefly what the answer changes.
  - *Intent is clear, scope or trade-offs are open*: Present numbered options with a clearly marked **recommended default** so the user can reply quickly (e.g., `1a 2b` or "use defaults").
- **Hard pause**: While blocking questions remain unanswered, do not modify files, install packages, run mutating commands, launch downstream delivery pipelines, or generate specs, concept images, or full implementations dependent on unknowns. *(For UI requests, clarify high-level direction, style mood, and scope only—never present plain-text/ASCII layouts as UI proposals.)*

## Step 4: Reach Consensus, Honor Opt-Out, and Act

- **1–2 round cap**: Aim to converge in **1 round** (at most **2 rounds**). If key direction is still unsettled after 2 rounds, present 2 concrete directions with trade-offs and wait for the user's pick rather than continuing to interrogate.
- **Consensus check before starting**:
  - If the user's reply cleanly settles all open questions (e.g., concrete choices or explicit confirmation), summarize the agreed goal, direction, and **out-of-scope** boundary in 2–4 lines and proceed immediately into execution or the requested downstream workflow.
  - If the user's reply is still vague, partial, or opens a new fork, run a brief Round 2 confirmation ("Here is the direction I'm taking: ... Confirm to start?") and **wait for explicit agreement** before acting.
- **Opt-out / delegation**: If the user explicitly says "just do it", "you decide", or asks for speed over verification, respect it—state your chosen direction, key assumptions, and **out-of-scope** boundary in 2–4 lines, then proceed. *(Exception: still confirm before destructive or irreversible operations such as data deletion, force-pushes, or production changes.)*

## Non-Interactive Environment Fallback

When running in CI, scheduled automations, headless pipelines, or background tasks without a live user:

- **Never wait for interactive replies.**
- If safe, reversible defaults exist, proceed and explicitly log every assumption and non-goal in your output.
- If the ambiguity carries high risk or irreversible impact, stop cleanly and report the exact blocking questions needed to proceed.

## Anti-Rationalization Guardrails

| Tempting Shortcut | Required Behavior |
| :--- | :--- |
| "I'm ~70% sure what they mean—close enough to start." | Not sure = ask first. Start only after reaching clear consensus on the goal and direction. |
| "The user already named a downstream skill or pipeline, so skip clarifying." | If what to do or which direction to take is still unclear, clarify intent and direction first before launching downstream pipelines or generating specs/assets. |
| "I'll guess and fix it later if they complain." | Rework after edits or asset generation costs far more than 1–3 targeted questions upfront. Pause at Tier 3. |
| "Better ask 6 questions to cover every edge case." | Over-asking creates friction. Cap at 1–3 independent, decision-shaping questions per round. |
| "Let me ask which framework or file they're using." | Check the workspace first. Never offload discoverable facts onto the user. |
| "I should confirm even though both goal and direction are crystal clear." | Respect Tier 1 and Tier 2. Unnecessary questions slow down clear mechanical requests. |
| "They said 'whatever you think', so I'll silently assume." | Honor the opt-out, but state your assumptions and out-of-scope line explicitly before acting. |
| "I should announce that I'm running `clarify-before-acting`." | Keep the process invisible. Just ask the right question plainly in the user's terms. |
