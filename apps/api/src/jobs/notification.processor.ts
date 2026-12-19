import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
@Processor('notifications', { concurrency: 10 })
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);
  async process(job: Job<{ tenantId: string; recipient: string; template: string; data: Record<string, unknown> }>): Promise<void> {
    // Replace with provider adapter; never log recipient PII or OTP content.
    this.logger.log(`Notification job ${job.id} accepted for template ${job.data.template}`);
  }
}
