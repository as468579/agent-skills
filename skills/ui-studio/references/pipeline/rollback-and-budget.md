# Retry Budgets, Dirty-Tree-Safe Rollback & Anti-Oscillation

## 1. Strict Retry Budgets

| Scope | Hard Cap | Rule |
| :--- | :--- | :--- |
| Total fix iterations per run | **3** | Initial build + at most 2 targeted `ui-verify` fix rounds + at most 1 `ui-critic` polish round (total fix rounds across G2/G3/G4 <= 3). |
| Same `{rule_id, target}` defect | **2** | If the exact same rule at the same file/selector fails twice, stop retrying and escalate. |
| `ui-critic` polish rounds | **1** | Subjective taste fixes easily oscillate; allow at most 1 polish pass after G3 passes. |

## 2. Monotonic Progress & Critic Auto-Revert

Define the lexicographic error vector after each iteration `k`:

```text
V(k) = (E_build_new, P0_verify, P1_verify, Critic_blockers, P2_verify)
```

- **During G2/G3 fix iterations**: `V(k)` MUST be strictly smaller than `V(k-1)` in lexicographic order. If `V(k) >= V(k-1)` (regression or no progress), call `run.mjs rollback` to the best recorded checkpoint and emit `ESCALATE`.
- **After a G4 `ui-critic` polish pass**: Re-run G2 and G3. If `E_build_new > 0 || P0_verify > 0 || P1_verify > 0` (polish broke objective verification), **immediately roll back** to the pre-polish G3-passing checkpoint and finalize as `PASS-WITH-NOTES` (objective correctness always outranks subjective polish).

## 3. Deterministic Oscillation Guard

Compute a normalized fingerprint for every finding:

```text
fingerprint = sha1(rule_id + "|" + normalized_file_or_selector)
```

- Never hash LLM prose descriptions (wording changes every round and hides cycles).
- Track the set of active fingerprints per iteration in `run.json`.
- **Trigger `ESCALATE` immediately** if:
  1. An identical fingerprint set reappears (`Set(k) === Set(k-2)`, i.e., `A -> B -> A` seesaw), OR
  2. A previously resolved P0/P1 fingerprint re-emerges after fixing another finding.

## 4. Dirty-Tree-Safe Checkpointing & Rollback

Users frequently run the pipeline on repositories with existing uncommitted work. **Never execute `git reset --hard` or `git checkout -- .`.**

### Primary Mechanism (Git Repositories): Temporary Index Commit-Tree

`scripts/run.mjs checkpoint` captures **both tracked changes and untracked new files** without modifying the user's `HEAD`, branch, staging index, or working tree:

1. Point `GIT_INDEX_FILE` to a temporary file inside `.ui-studio/runs/<run-id>/tmp.index`.
2. Run `git add -A` using that temporary index (excluding `.ui-studio/runs/`).
3. Run `git write-tree` -> `git commit-tree` -> `git update-ref refs/ui-studio/<run-id>/<label> <commit>`.
4. Delete the temporary index file.

Rollback restores ONLY the union of files touched since the `00-pre-run` snapshot (removing newly created run files that did not exist in the target checkpoint and checking out only those touched paths from the checkpoint tree). Pre-run dirty files untouched by the pipeline remain 100% intact.

### Fallback Mechanism (Non-Git or Read-Only `.git/refs/` Sandboxes)

When not inside a Git repo or when `.git/refs/` returns `EPERM`:

1. Copy target/scope files into `.ui-studio/runs/<run-id>/snapshots/<label>/` along with a `manifest.json` recording relative paths and SHA-256 hashes.
2. On rollback, restore tracked snapshot files and unlink only files recorded as newly created after that label.

## 5. Escalation Report Template (`escalation.md`)

When ending in `ESCALATE` or `BLOCKED(env)`, write `escalation.md` containing:
- Final status, iterations used, and active best checkpoint label.
- Exact remaining findings (`rule_id`, severity, `file:line` or selector, evidence).
- Summary of attempted fixes and why progress stalled or oscillated.
- 2-3 concrete next options for the user (never relax gates silently).
