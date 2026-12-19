import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, Consumer } from 'kafkajs';
import { InboxService } from './inbox.service';

interface DomainEnvelope { id: string; tenantId: string; type: string; aggregateType: string; aggregateId: string; aggregateVersion: number; correlationId: string; payload: Record<string, unknown>; }
@Injectable()
export class KafkaConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private consumer?: Consumer;
  constructor(private readonly inbox: InboxService) {}
  async onModuleInit() {
    const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',');
    const kafka = new Kafka({ clientId: 'temple-api-consumer', brokers });
    this.consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID ?? 'temple-domain-consumers' });
    await this.consumer.connect();
    await this.consumer.subscribe({ topics: ['family.created'], fromBeginning: false });
    await this.consumer.run({ autoCommit: false, eachMessage: async ({ topic, partition, message }) => {
      if (!message.value) return;
      const event = JSON.parse(message.value.toString()) as DomainEnvelope;
      await this.inbox.processOnce('family-projection-v1', event.id, async (_tx) => {
        // Apply the consumer-specific projection/business effect in this transaction.
        // Use withTenant/SET LOCAL RLS context before tenant-owned writes.
        this.logger.log(`Handled ${topic} event ${event.id} (${event.aggregateId})`);
      });
      if (message.offset) await this.consumer!.commitOffsets([{ topic, partition, offset: (BigInt(message.offset) + 1n).toString() }]);
    }});
  }
  async onModuleDestroy() { await this.consumer?.disconnect(); }
}
