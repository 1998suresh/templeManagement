import { Module } from '@nestjs/common';
import { InboxService } from './inbox.service';
import { KafkaConsumerService } from './kafka-consumer.service';
@Module({ providers: [InboxService, KafkaConsumerService], exports: [InboxService] })
export class InboxModule {}
