import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.module';
import { OutboxService } from '../outbox/outbox.service';
import { withTenant } from '../prisma/tenant-transaction';
import { randomUUID } from 'node:crypto';
@Injectable()
export class FamiliesService {
  constructor(private readonly db: PrismaService, private readonly outbox: OutboxService) {}
  list(tenantId: string) {
    if (!tenantId) throw new BadRequestException('Tenant context required');
    return withTenant(this.db, tenantId, tx => tx.family.findMany({ where: { tenantId, status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 100 }));
  }
  create(tenantId: string, name: string, actorUserId: string) {
    if (!tenantId || !actorUserId || !name?.trim()) throw new BadRequestException('Invalid family input');
    const id = randomUUID();
    return withTenant(this.db, tenantId, async tx => {
      const family = await tx.family.create({ data: { id, tenantId, name: name.trim() } });
      const member = await tx.familyMember.create({ data: { tenantId, familyId: id, userId: actorUserId, fullName: 'Family creator', relationship: 'SELF' } });
      await tx.familyHead.create({ data: { tenantId, familyId: id, familyMemberId: member.id } });
      await this.outbox.append(tx, { tenantId, aggregateType: 'family', aggregateId: id, aggregateVersion: 1,
        eventType: 'family.created', correlationId: randomUUID(), payload: { familyId: id, name: name.trim(), createdBy: actorUserId } });
      return family;
    });
  }
}
