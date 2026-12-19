# Temple Community & Family Management System

Production-oriented monorepo foundation for React Web, Flutter Mobile, NestJS API, isolated NestJS Media service, PostgreSQL, Redis, BullMQ and Kafka.

> This repository is a deployable development foundation, not a security-audited production release. Authentication, tenant guards/RLS, malware scanning, signed callbacks, full media grant proxying, payment integration and operational controls must pass the release checklist before real personal data or payments are processed.

## Repository
- `apps/api`: NestJS core API, Prisma, family module, outbox relay and inbox idempotency.
- `apps/media`: isolated media API, private S3-compatible storage grants, image signature checks and Sharp re-encoding.
- `apps/web`: React + TypeScript dashboard and upload client.
- `apps/mobile`: Flutter application shell and media upload flow.
- `prisma`: relational model and SQL migration.
- `docs`: architecture, security and operations.
- `docker-compose.yml`: local PostgreSQL, Redis, Kafka, MinIO and optional ClamAV.

## Prerequisites
Node.js 22+, pnpm 10+, Docker Compose, Flutter 3.24+ (for mobile), PostgreSQL client (optional).

## Start local infrastructure
```bash
cp .env.example .env
# Change all passwords/secrets before use.
docker compose --profile security up -d postgres redis kafka minio clamav
corepack enable
pnpm install
pnpm exec prisma generate
pnpm exec prisma migrate deploy
```

Generate a local RSA key pair for JWT verification (the API only verifies tokens; use a trusted OIDC issuer/token service to issue them):
```bash
mkdir -p secrets
openssl genrsa -out secrets/jwt-private.pem 3072
openssl rsa -in secrets/jwt-private.pem -pubout -out secrets/jwt-public.pem
```
Keep the private key outside the API container and never commit either key. Configure `JWT_PUBLIC_KEY_PATH` to the public key path. Configure the MinIO bucket CORS policy from `infra/minio-cors.json` for local React uploads; in production replace localhost with exact trusted origins.

Set `DATABASE_URL` and service variables in the shell or your environment manager. Start services:
```bash
pnpm dev:api
pnpm dev:media
pnpm dev:web
```
Flutter:
```bash
cd apps/mobile
flutter pub get
flutter run --dart-define=API_URL=http://10.0.2.2:3000/api/v1
```

## Important integration gaps before production
1. Implement OIDC/JWT guards and derive identity/tenant from verified claims. The family and media controllers now derive tenant/user identity from a verified RS256 JWT. Provide a trusted issuer and public key before starting the API.
2. Add the Server B media facade that calls Server A, persists PENDING `media_assets`, verifies callback HMAC/mTLS and issues download grants. Media grant/finalize/download routes are scaffolded; wire the verified Server A result into your audit/callback flow and add purpose-specific shared-asset authorization.
3. Integrate ClamAV using INSTREAM and fail closed. Current scanner decodes/re-encodes images but does not perform malware scanning.
4. Harden Kafka topic provisioning, retry/DLQ, schema validation and aggregate ordering. Run relay as a separate worker process.
5. Add full family-head business constraints (maximum two active heads, active member validation) in a transaction/trigger and test concurrency.
6. Add payment gateway adapter and signed webhook verification; never mark paid from client redirect.
7. Add automated integration/e2e tests, migrations review, observability, backups, restore drills and production deployment manifests.

See `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/OPERATIONS.md` and mandatory `docs/RELEASE-GATES.md`.
