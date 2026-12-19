import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.module';

@Injectable()
export class InboxService {
  constructor(private readonly prisma: PrismaService) {}

  // The consumer's business effect MUST run in this same transaction.
  async processOnce<T>(consumerId: string, eventId: string, effect: (tx: any) => Promise<T>): Promise<{ duplicate: boolean; result?: T }> {
    return this.prisma.$transaction(async (tx) => {
      const inserted = await tx.$queryRaw<Array<{ event_id: string }>>`
        INSERT INTO inbox_events (consumer_id, event_id)
        VALUES (${consumerId}, ${eventId}::uuid)
        ON CONFLICT (consumer_id, event_id) DO NOTHING
        RETURNING event_id`;
      if (inserted.length === 0) return { duplicate: true };
      const result = await effect(tx);
      return { duplicate: false, result };
    }, { timeout: 15_000 });
  }
}
