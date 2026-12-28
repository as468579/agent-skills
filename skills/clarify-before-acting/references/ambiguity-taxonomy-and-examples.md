# Ambiguity Taxonomy, Question Craft & Optional Adapters

Reference material for `clarify-before-acting`. Consult when diagnosing what is missing in a vague request, crafting high-signal questions, or deciding whether to use a platform's structured prompt tool.

## 1. Six Ambiguity Dimensions (Scan Quietly)

Use these dimensions internally to spot decision-shaping gaps—never read them out as a survey checklist.

| Dimension | Core Check | Ask When Missing? |
| :--- | :--- | :--- |
| **1. Goal & Why** | What problem is being solved and what outcome matters? | Yes—if the request names a generic artifact ("build a dashboard") without the underlying job to be done. |
| **2. Audience & Context** | Who uses this (personal script, internal team, external customers) and in what environment? | Yes—if audience drastically changes UX, polish, auth, or error handling. |
| **3. Scope & Out-of-Scope** | Which components, inputs, or behaviors are included vs. explicitly excluded? | Yes—if a broad label ("user management", "refactor auth") hides multiple subsystems. |
| **4. Constraints & Trade-offs** | Binding limits (compatibility, performance target, tech choice, simplicity vs. extensibility). | Only when two reasonable choices pull in opposite directions and the repo doesn't already decide it. |
| **5. Definition of Done** | Concrete acceptance signal, expected output format, or key edge case. | Only when success is subjective ("make it better/faster") with no target or example. |
| **6. Safety & Reversibility** | Destructive changes, migrations, external side effects, permissions, or rollout risk. | Always confirm before irreversible or high-blast-radius actions. |

## 2. High-Signal Ambiguity & Buzzword Cues

Watch for phrases that sound specific on the surface but hide major forks:

| User Phrase / Pattern | Hidden Ambiguity | How to Probe |
| :--- | :--- | :--- |
| "Make it faster / optimize this" | Target metric (latency, memory, build time), hotspot, and acceptable trade-offs. | Check code/metrics first, then ask what bottleneck or target matters most. |
| "Refactor / clean up this module" | Readability tweak vs. API redesign vs. splitting modules vs. behavior change. | Offer 2–3 concrete scope levels with a recommended default (e.g., preserve public API). |
| "Add login / auth / notifications" | Provider/mechanism, storage, roles, and MVP vs. full flow. | Inspect existing stack first, then clarify the minimum required flow and constraints. |
| "Build a dashboard / report" | Audience, key decisions the view supports, and data source. | Ask one crisp intent question: who checks it and what decision they make from it. |
| "Make it scalable / modern / clean" | Convention buzzwords without a concrete requirement. | Ask what concrete problem or failure mode they want to prevent right now. |
| Dangling reference ("fix it", "update that") | Unclear target file, symbol, or broken behavior. | Check recent context/git diff first; if still ambiguous, ask which target and expected behavior. |

## 3. Question Craft: Good vs. Bad

### A. Check Facts Before Asking

- **Bad**: "What language and test framework does this repo use, and where is the login handler?"
- **Good**: *(Inspect repo first)* "I found the login flow in `src/auth/login.ts` using JWT cookies. Should password reset invalidate existing sessions immediately, or let current tokens expire naturally? *(Recommended: invalidate immediately for security.)*"

### B. Respect the Frontier (Independent Questions Only)

- **Bad**: "1. Should we build a CLI or a web app? 2. Which React component library should the web app use? 3. Where should we deploy the web server?" *(Questions 2 and 3 assume an unanswered Question 1.)*
- **Good**: "Should this be a local CLI tool or a small web app? *(Recommended: local CLI—faster to run in your workflow unless you need to share it via URL.)*"

### C. Concise Options + Recommended Default

- **Bad**: "Can you tell me all your requirements, constraints, non-functional requirements, edge cases, and preferred architecture?"
- **Good**:
  > Before I modify the export flow, two quick decisions will shape the implementation:
  > 1. **Output format**: CSV only *(Recommended — matches existing importer)*, or both CSV and JSON?
  > 2. **Large datasets (>10k rows)**: Stream directly to download *(Recommended — avoids memory spikes)*, or generate asynchronously with a status check?
  >
  > Reply with `1a 2a`, "use defaults", or any adjustment.

### D. Explain What the Answer Changes (When Intent Is Open)

- **Bad**: "Who is your target audience?"
- **Good**: "Is this tool just for your own daily use, or will teammates run it too? If it's personal, I can keep config minimal and local; if shared, we'll want validation and clearer error messages."

## 4. Isolated Optional Platform Adapters

The portable core works on every agent client using plain-text numbered questions. Apply the adapter below **only** when the active platform provides a native interactive multiple-choice prompt tool:

- **When to use native prompt tools** (e.g., `ask_question`, `AskUserQuestion`):
  - All 1–3 frontier questions have clean, discrete options (multiple choice).
  - Put the recommended choice first and mark it clearly (e.g., `(Recommended)`).
- **When to stay in plain text**:
  - Open-ended intent discovery ("what problem are you trying to solve?").
  - A single trivial yes/no confirmation.
  - Any environment where no native structured question tool is available.
