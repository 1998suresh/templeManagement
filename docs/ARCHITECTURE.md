# Architecture and production deployment

## Trust boundaries
- Server A is the only component with object-storage credentials. It has no route to Server B's PostgreSQL or Redis.
- Server B is the only owner of tenant, user, family, event and payment state.
- Browser/mobile clients never receive storage credentials or permanent object keys.
- Server A internal endpoints must be private-network-only and protected with mTLS plus a rotated service credential. The simple shared-secret header in this scaffold is development-only.

## Media protocol
1. Client calls Server B for an upload grant. Server B authenticates the user and checks tenant, role, purpose and quota.
2. Server B calls Server A over authenticated internal transport with server-derived tenant/user IDs and a new asset UUID.
3. Server A returns a short-lived presigned POST policy with a content-length-range condition for a generated quarantine key. Do not allow caller-supplied keys.
4. Client uploads a multipart form directly to the private object store.
5. Client calls Server B finalize. Server B asks Server A to inspect the expected key; Server A validates object size/signature, scans malware, decodes/re-encodes image and strips metadata.
6. Server A returns the verified metadata over the authenticated internal response to Server B. For asynchronous processing, replace this response with a signed callback and verify signature, timestamp, nonce and asset ownership before persisting READY metadata.
7. Downloads require a fresh Server B authorization decision and short-lived signed GET URL.

Use bucket policies to deny public access. Use separate buckets or prefixes for quarantine and approved objects. Enforce object lock/versioning and lifecycle deletion where required. For large files, use multipart uploads with explicit part limits and abort cleanup.

## Outbox and inbox
- Write domain rows and outbox row inside the same Prisma `$transaction`.
- Relay claims rows with `FOR UPDATE SKIP LOCKED`, a lease and bounded batches. It publishes with Kafka key = aggregate ID. The broker acknowledgement precedes setting `published_at`.
- A crash after publish and before marking creates a duplicate by design. Consumers use `(consumer_id,event_id)` uniqueness and insert inbox + apply effect in the same DB transaction.
- The current sample relay is suitable as a pattern reference, not a fully hardened relay: move it to a dedicated worker process, add backoff/jitter, metrics, poison-event quarantine, schema registry/validation, and per-aggregate ordering/claiming before production.

## Tenant isolation
- Resolve tenant/user only from verified JWT claims or server-side session.
- Use PostgreSQL RLS on every tenant-owned table. Set `app.tenant_id` with `SET LOCAL` within each transaction and use a non-owner DB role that cannot bypass RLS.
- Never accept `x-tenant-id` or actor IDs from public clients. The families controller in this scaffold intentionally marks these as TODO and must not be exposed until replaced with guards.

## Saga examples
- Donation: create PENDING order -> gateway create -> verify signed webhook -> mark PAID -> emit event -> receipt job. Timeout leaves PENDING/UNKNOWN and triggers reconciliation. Compensation is refund initiation, not deleting the payment row.
- Family bulk import: create import batch -> validate rows -> persist valid rows -> report rejected rows. Cancellation marks batch cancelled; already committed batches require an explicit compensating correction workflow.

## Production topology
- Server A: private subnet, media API behind WAF/reverse proxy, object storage private endpoint, malware scanner, no DB access, egress allowlist.
- Server B: API replicas, separate worker deployment, managed PostgreSQL, Redis and Kafka on private endpoints. API and worker use different DB roles and least-privilege credentials.
- Use a secrets manager, TLS/mTLS, non-root containers, read-only root filesystem, resource limits, vulnerability scanning, SBOM, signed images, backups and restore drills.

Family-head SQL trigger serializes changes per family with an advisory transaction lock, validates that the selected member is active and belongs to the same family/tenant, and caps active heads at two. Keep this trigger covered by concurrent integration tests.

Core schema includes tenant-scoped temple events, event registrations, donation campaigns, payment transactions and audit logs. Add service/controller modules with the same verified-principal + `withTenant` transaction pattern before exposing those tables.
