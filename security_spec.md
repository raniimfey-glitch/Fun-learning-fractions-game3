# Security Specification — Visitor Counter (`/metrics/visitors`)

## 1. Data Invariants
1. Only the single document `/metrics/visitors` may be read or written; arbitrary document IDs (e.g., `/metrics/spam1`) are strictly forbidden.
2. Collection listing (`list`) and deletion (`delete`) are unconditionally denied.
3. No personally identifiable information (PII) is stored in `/metrics/visitors`.
4. Exact schema allowlist: only `count` (positive integer) and `updatedAt` (server timestamp `request.time`) are permitted.
5. On initial `create`, `count` must equal `1` and `updatedAt` must equal `request.time`.
6. On every `update`, `affectedKeys()` must be strictly `['count', 'updatedAt']`, `count` must equal `existing().count + 1` (monotonic +1 increment only), and `updatedAt` must equal `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return `PERMISSION_DENIED`)
1. **Arbitrary Doc ID Spam**: `create /metrics/arbitrary_id` with `{ count: 1, updatedAt: request.time }`.
2. **Oversized Poisoned Doc ID**: `create /metrics/<1500 chars>` with `{ count: 1, updatedAt: request.time }`.
3. **Create With Inflated Count**: `create /metrics/visitors` with `{ count: 999999, updatedAt: request.time }`.
4. **Create With Zero/Negative Count**: `create /metrics/visitors` with `{ count: 0, updatedAt: request.time }`.
5. **Create With Shadow Ghost Field**: `create /metrics/visitors` with `{ count: 1, updatedAt: request.time, admin: true }`.
6. **Create With Client-Forged Timestamp**: `create /metrics/visitors` with `{ count: 1, updatedAt: "2020-01-01T00:00:00Z" }`.
7. **Update Jumping by +100**: `update /metrics/visitors` with `{ count: existing.count + 100, updatedAt: request.time }`.
8. **Update Decrementing / Resetting**: `update /metrics/visitors` with `{ count: 0, updatedAt: request.time }`.
9. **Update With Wrong Type (String)**: `update /metrics/visitors` with `{ count: "10", updatedAt: request.time }`.
10. **Shadow Update With Extra Field**: `update /metrics/visitors` with `{ count: existing.count + 1, updatedAt: request.time, hacked: true }`.
11. **Collection Scraping (`list`)**: `list /metrics`.
12. **Unauthorized Deletion (`delete`)**: `delete /metrics/visitors`.

## 3. Red Team Audit Summary
- **Identity Spoofing**: No user-owned/RBAC fields exist; no client claims trusted.
- **State Shortcutting**: Monotonic `incoming().count == existing().count + 1` prevents skipping, resetting, or decrementing.
- **Resource Poisoning**: Locked strictly to `metricId == 'visitors'` (plus `isValidId(metricId)`), exact keys check (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly` on update), and strict integer/timestamp type validation.
- **Value Poisoning**: `isValidVisitorCounter(incoming())` wraps both `create` and `update`, rejecting strings, floats, booleans, negatives, and forged timestamps.
- **PII Isolation**: Zero PII stored or exposed.
- **Query Trust**: `allow list: if false;` completely prevents collection enumeration.
- **Limitation (Honest Disclosure)**: Because this app intentionally tracks anonymous public visitors without requiring login, a determined visitor clearing `sessionStorage` or calling the public API directly could still increment the counter by `+1` per request (bounded to monotonic `+1`). Review and consider Firebase App Check or server-side rate limiting if strict bot protection is needed when sharing widely.
