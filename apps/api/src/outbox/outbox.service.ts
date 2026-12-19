import { Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';

export interface DomainEventInput {
  tenantId: string; aggregateType: string; aggregateId: string;
  aggregateVersion: number; eventType: string; payload: Prisma.InputJsonValue;
  correlationId?: string;
}

@Injectable()
export class OutboxService {
  async append(tx: Prisma.TransactionClient, event: DomainEventInput): Promise<void> {
    await tx.outboxEvent.create({ data: {
      tenantId: event.tenantId, aggregateType: event.aggregateType,
      aggregateId: event.aggregateId, aggregateVersion: event.aggregateVersion,
      eventType: event.eventType, payload: event.payload,
      correlationId: event.correlationId ?? randomUUID(),
    }});
  }

  // Use this method for business writes; never write the business row outside this transaction.
  async transaction<T>(db: PrismaClient, work: (tx: Prisma.TransactionClient) => Promise<T>, event: DomainEventInput): Promise<T> {
    return db.$transaction(async (tx) => {
      const result = await work(tx);
      await this.append(tx, event);
      return result;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 10_000 });
  }
}
