import { Injectable, Logger } from '@nestjs/common';
import type { Email } from '@/shared/notifications/domain/email.js';
import { EmailQueuePort } from '@/shared/notifications/ports/email-queue.port.js';

@Injectable()
export class QueueEmailUseCase {
  private readonly logger = new Logger('Notifications');

  constructor(private readonly queue: EmailQueuePort) {}

  async execute(email: Email): Promise<void> {
    try {
      await this.queue.enqueue(email);
    } catch (error) {
      this.logger.error({
        msg: 'Failed to queue email',
        subject: email.subject,
        err: error,
      });
    }
  }
}
