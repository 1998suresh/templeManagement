# Security release checklist

- [ ] Replace shared-secret service auth with mTLS/service identity; rotate keys and store secrets in a secret manager.
- [ ] Implement OIDC/OAuth2, short-lived access tokens, refresh rotation, MFA and Argon2id password hashing.
- [ ] Derive userId/tenantId from verified identity; remove public tenant/actor headers.
- [ ] Enable PostgreSQL RLS and test cross-tenant access with automated negative tests.
- [ ] Server A has no route to business DB/Redis; only private service-to-service ingress is allowed.
- [ ] Private object storage, bucket policy deny-public, separate quarantine/approved locations.
- [ ] Enforce presigned URL expiry, exact key, content type, size and checksum; no reusable grants.
- [ ] Malware scan fail-closed; decode/re-encode, EXIF stripping, pixel/dimension limits, decompression-bomb protection.
- [ ] Rate limits by account, tenant, IP and operation; upload quotas and abuse alerts.
- [ ] Validate callback HMAC/mTLS, timestamp, nonce, idempotency and ownership.
- [ ] Payment webhook signature verification, idempotency, reconciliation and immutable audit trail.
- [ ] Outbox/inbox idempotency, retry backoff, poison queue, retention and replay runbooks.
- [ ] Structured logs redact PII, tokens, signed URLs and payment secrets.
- [ ] Metrics/traces, SLOs, alerting, backup encryption, restore tests and incident runbooks.
- [ ] Dependency, container and IaC scanning; non-root images, read-only FS and resource limits.
