# Document Profile: `api-spec` (API & Interface Specification Reference)

Author or overhaul lookup-optimized reference documentation for HTTP endpoints, library functions, CLI contracts, schemas, or message protocols.

---

## 1. Language & Style Rules

- **Language**: Concise, exact **English** technical prose.
- **Lookup-First Design**: Readers jump directly to one endpoint, function, or schema—do not write sequential tutorial prose, analogies, or motivational filler.
- **Identifier Exactness**: Match every route, method, parameter name, type, enum value, status code, and default verbatim against the source code or schema.
- **Prose Hygiene**: Obey `references/unslop-core.md`.

---

## 2. Required Contract Elements (Per Endpoint / Interface)

1. **Signature / Endpoint**: Exact method, path, or function signature plus authentication/permission scope.
2. **Parameters / Request Schema**: Table with `Name`, `Type`, `Required`, `Default`, `Constraints`, and exact behavior.
3. **Response / Return Contract**: Exact success payload/type, invariants, idempotency/side-effect guarantees, and pagination/rate limits where applicable.
4. **Error States**: Concrete status codes / error codes, trigger conditions, and whether retry is safe.
5. **Minimal Working Example**: Smallest valid request and response illustrating real types without bloated boilerplate.

---

## 3. Review Requirement

- **Tier B (1 independent heterogeneous reviewer)**, max 2 cycles: cross-checks every signature, type, constraint, error code, and example against source code/schema and trims filler. See `references/review-tiers.md`.
