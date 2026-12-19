import { Prisma, PrismaClient } from '@prisma/client';

// All tenant-scoped DB work must run through this helper so PostgreSQL RLS sees a transaction-local tenant.
export async function withTenant<T>(db: PrismaClient, tenantId: string, work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  if (!tenantId) throw new Error('Tenant context is required');
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
    return work(tx);
  }, { timeout: 15_000 });
}
