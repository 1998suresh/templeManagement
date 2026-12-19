# Operations runbook

## Local startup
1. Copy `.env.example` to `.env`; change all local passwords.
2. `docker compose up -d postgres redis kafka minio`
3. `corepack enable && pnpm install`
4. `pnpm exec prisma generate && pnpm exec prisma migrate deploy`
5. Start API/media/web in separate terminals.

## Production process split
- API: stateless replicas; readiness checks DB and required dependencies.
- Outbox relay: dedicated worker deployment; horizontal replicas coordinate through row leases and `SKIP LOCKED`.
- BullMQ workers: independent deployment with bounded concurrency and graceful shutdown.
- Kafka consumers: consumer groups, bounded concurrency, retry topics/DLQ and lag alerts.
- Media: independent Server A deployment with storage and malware scanning only.

## Required dashboards
API p50/p95/p99 latency, 4xx/5xx, DB pool saturation, Redis hit rate, BullMQ waiting/active/failed, Kafka consumer lag, outbox oldest pending age, inbox duplicate count, upload rejection/scanning latency, media storage growth and payment reconciliation drift.
