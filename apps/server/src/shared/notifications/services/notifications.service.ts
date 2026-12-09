import { Injectable } from '@nestjs/common';
import type { Email } from '@/shared/notifications/domain/email.js';
import { QueueEmailUseCase } from '@/shared/notifications/services/use-cases/queue-email.use-case.js';

@Injectable()
export class NotificationsService {
  constructor(private readonly queueEmail: QueueEmailUseCase) {}

  sendEmail(email: Email): Promise<void> {
    return this.queueEmail.execute(email);
  }
}
