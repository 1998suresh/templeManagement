# Production release gates (must all pass)

This repository is a starter implementation. Do not onboard real families, process donations or store identity documents until these gates are completed and signed off.

## Identity and access
- [ ] Integrate trusted OIDC provider; validate issuer, audience, expiry, nonce and signing-key rotation.
- [ ] Implement refresh-token rotation/revocation, MFA and account recovery controls.
- [ ] Add permission matrix and endpoint-level role/ownership checks for every module.
- [ ] Add family-sharing authorization; do not assume asset owner can authorize every family viewer.

## Data integrity
- [ ] Apply tenant RLS to every tenant-owned table, including future events, donations, payments and audit tables.
- [ ] Ensure runtime DB role is not table owner and has no BYPASSRLS.
- [ ] Test cross-tenant reads/writes and missing tenant context.
- [ ] Add optimistic concurrency/version checks and integration tests for family-head concurrent assignment.
- [ ] Add migrations for all Prisma models and test clean install + upgrade from previous release.

## Media Server A
- [ ] Replace shared-secret header with mTLS/service identity and request signing/replay protection.
- [ ] Run ClamAV in production and fail closed; verify scanner signature DB freshness and scanner health.
- [ ] Configure private bucket, exact-origin CORS, encryption, lifecycle, versioning and storage quotas.
- [ ] Verify presigned POST policy enforces size/content-type on selected S3-compatible provider.
- [ ] Add callback signing if asynchronous media processing is introduced.
- [ ] Add rate limiting, per-tenant quotas, upload cleanup and signed GET authorization tests.

## Messaging and reliability
- [ ] Run outbox relay and Kafka consumers as dedicated worker deployments, not API lifecycle hooks.
- [ ] Add retry/backoff, DLQ/poison event handling, schema validation/compatibility and topic provisioning.
- [ ] Add per-aggregate ordering/version enforcement and replay runbooks.
- [ ] Add integration tests for crash after publish-before-mark and duplicate inbox delivery.
- [ ] Configure BullMQ attempts/backoff/retention and worker concurrency per job class.

## Payments and privacy
- [ ] Integrate gateway order creation and signed webhook verification; reconcile uncertain states.
- [ ] Implement refund saga and immutable transaction/audit history.
- [ ] Obtain appropriate consent, data-retention rules and deletion/export workflows for family data.
- [ ] Redact phone, email, documents, tokens, OTPs and signed URLs from logs.

## Operations
- [ ] Pin dependencies and commit `pnpm-lock.yaml`; build with frozen lockfile.
- [ ] Add CI typecheck, unit/integration/e2e, SAST, dependency and container scans.
- [ ] Add non-root hardened images, SBOM, signed images, resource limits and network policies.
- [ ] Configure metrics, traces, dashboards, alerting, on-call runbooks and incident response.
- [ ] Configure encrypted backups, point-in-time recovery and successful restore drills.
- [ ] Complete load, soak, failover and penetration testing.
