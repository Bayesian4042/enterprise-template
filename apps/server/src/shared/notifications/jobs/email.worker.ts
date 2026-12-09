import { randomUUID } from 'node:crypto';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { runInRequestContext } from '@/shared/logging/request-context.js';
import {
  EMAIL_QUEUE,
  type EmailJob,
} from '@/shared/notifications/infrastructure/email.queue.js';
import { DeliverEmailUseCase } from '@/shared/notifications/services/use-cases/deliver-email.use-case.js';

@Processor(EMAIL_QUEUE)
export class EmailWorker extends WorkerHost {
  private readonly logger = new Logger('Notifications');

  constructor(private readonly deliverEmail: DeliverEmailUseCase) {
    super();
  }

  process(job: Job<EmailJob>): Promise<void> {
    const { requestId, ...email } = job.data;

    return runInRequestContext({ requestId: requestId ?? randomUUID() }, () =>
      this.deliverEmail.execute(email));
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<EmailJob> | undefined, error: Error): void {
    this.logger.warn({
      msg: 'Email delivery failed',
      jobId: job?.id,
      requestId: job?.data.requestId,
      attempt: job?.attemptsMade,
      subject: job?.data.subject,
      err: error,
    });
  }
}
