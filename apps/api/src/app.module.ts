import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { HealthController } from './health/health.controller';
import { OutboxModule } from './outbox/outbox.module';
import { FamiliesModule } from './families/families.module';
import { AuthModule } from './auth/auth.module';
import { MediaModule } from './media/media.module';
import { BullModule } from '@nestjs/bullmq';
import { JobsModule } from './jobs/jobs.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { InboxModule } from './inbox/inbox.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../../.env', '.env'] }), ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]), BullModule.forRoot({ connection: { host: new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').hostname, port: Number(new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').port || 6379), password: new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').password || undefined, maxRetriesPerRequest: null } }), PrismaModule, AuthModule, OutboxModule, FamiliesModule, MediaModule, JobsModule, InboxModule],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
