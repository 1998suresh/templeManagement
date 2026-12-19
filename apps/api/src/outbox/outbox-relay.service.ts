import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';
import { PrismaService } from '../prisma/prisma.module';

@Injectable()
export class OutboxRelayService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxRelayService.name);
  private producer!: Producer;
  private timer?: NodeJS.Timeout;
  private running = false;
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',');
    this.producer = new Kafka({ clientId: 'temple-outbox-relay', brokers }).producer({ idempotent: true, maxInFlightRequests: 5 });
    await this.producer.connect();
    this.timer = setInterval(() => void this.poll(), 2_000);
    this.timer.unref();
  }
  async onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
    await this.producer?.disconnect();
  }

  async poll() {
    if (this.running) return;
    this.running = true;
    try {
      // Claim a bounded batch using SKIP LOCKED. Lease makes crashes recoverable.
      const rows = await this.prisma.$queryRaw<any[]>`
        WITH picked AS (
          SELECT id FROM outbox_events
          WHERE published_at IS NULL AND (locked_until IS NULL OR locked_until < now())
          ORDER BY occurred_at
          FOR UPDATE SKIP LOCKED LIMIT 50
        )
        UPDATE outbox_events o SET locked_until = now() + interval '60 seconds', attempts = attempts + 1
        FROM picked WHERE o.id = picked.id
        RETURNING o.*`;
      for (const row of rows) {
        try {
          await this.producer.send({ topic: row.event_type, acks: -1, messages: [{
            key: `${row.aggregate_type}:${row.aggregate_id}`,
            value: JSON.stringify({ id: row.id, tenantId: row.tenant_id, type: row.event_type,
              aggregateType: row.aggregate_type, aggregateId: row.aggregate_id,
              aggregateVersion: row.aggregate_version, correlationId: row.correlation_id,
              occurredAt: row.occurred_at, payload: row.payload }),
            headers: { eventId: String(row.id), correlationId: String(row.correlation_id) },
          }] });
          await this.prisma.$executeRaw`UPDATE outbox_events SET published_at = now(), locked_until = NULL, last_error = NULL WHERE id = ${row.id}::uuid`;
        } catch (error) {
          const message = error instanceof Error ? error.message.slice(0, 2000) : 'Unknown publish error';
          await this.prisma.$executeRaw`UPDATE outbox_events SET locked_until = NULL, last_error = ${message} WHERE id = ${row.id}::uuid`;
          this.logger.error(`Outbox publish failed for ${row.id}: ${message}`);
        }
      }
    } catch (error) {
      this.logger.error('Outbox poll failed', error instanceof Error ? error.stack : String(error));
    } finally { this.running = false; }
  }
}
