import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { currentRequestContext } from '@/shared/logging/request-context.js';
import type { Email } from '@/shared/notifications/domain/email.js';
import type { EmailQueuePort } from '@/shared/notifications/ports/email-queue.port.js';

export const EMAIL_QUEUE = 'email';

export type EmailJob = Email & { requestId?: string };

@Injectable()
export class EmailQueue implements EmailQueuePort {
  constructor(
    @InjectQueue(EMAIL_QUEUE) private readonly queue: Queue<EmailJob>,
  ) {}

  async enqueue(email: Email): Promise<void> {
    const requestId = currentRequestContext()?.requestId;

    await this.queue.add('send', {
      ...email,
      ...(requestId ? { requestId } : {}),
    });
  }
}
