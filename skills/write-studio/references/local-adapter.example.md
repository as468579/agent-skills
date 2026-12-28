# Local Adapter Example (`references/local-adapter.md`)

Copy this file to `references/local-adapter.md` (gitignored) to overlay
environment-specific writing formats, templates, or review policies on top of
generic `write-studio`.

> **Non-Relaxable Boundary**: A local adapter may override formatting, templates,
> custom document routes, and review policies listed below. It must **never**
> bypass VCS/tool safety contracts or weaken the Six-Category Engineering
> Invariance Lock (`references/unslop-core.md` Section 3).

---

## 1. `extra_doc_types` (Optional Custom Document Routes)

Declare any environment-specific document types not in the 5 built-in routes.
Each entry must specify a base profile, template source (if any), and review
tier (`tier-a`, `tier-b`, or `0`).

```yaml
extra_doc_types:
  - name: rfc
    aliases: ["work-rfc", "internal-rfc"]
    base_profile: references/types/design-doc.md
    template: /path/to/company/RFC-TEMPLATE.md
    review_tier: tier-a
```

## 2. `template_overrides` (Optional Template Paths or Links)

Overrides the built-in template for a route (takes precedence over
`references/DESIGN-DOC.md`; still overridden by an explicit path/link provided
by the user in the current turn). Use absolute paths, URLs, or repo-root paths
— never `..` relative links.

```yaml
template_overrides:
  design-doc: /path/to/company/DESIGN-DOC.md
```

## 3. `commit_format_override` (Optional Commit Conventions)

Overrides built-in defaults in `workflows/commit.md` (still overridden by an
explicit user request for the current turn).

```yaml
commit_format_override:
  style: "Conventional Commits (e.g., feat(scope): imperative summary)"
  allow_parenthetical_scope: true
  required_trailers:
    - "Bug: <ticket-id>"
```

## 4. `pr_format` (Optional PR Description / Release Notes Format)

Applied alongside `references/unslop-core.md` when polishing PR descriptions or
release notes (without `workflows/chat.md` macro-reordering).

```yaml
pr_format:
  sections: ["Summary", "Testing", "Rollout / Risks"]
```

## 5. `review_policy_override` (Optional Compliance / Vendor Guardrails)

Controls independent review execution in `workflows/doc.md` and
`references/review-tiers.md` for confidential or restricted environments.

```yaml
review_policy_override:
  allowed_vendors: ["internal-approved-vendor"]
  # Set review_tier_override: 0 only when external multi-model review is prohibited.
  review_tier_override: null
```
