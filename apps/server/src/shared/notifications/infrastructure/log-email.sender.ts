import { Logger } from '@nestjs/common';
import type { Email } from '@/shared/notifications/domain/email.js';
import type { EmailSenderPort } from '@/shared/notifications/ports/email-sender.port.js';

export class LogEmailSender implements EmailSenderPort {
  private readonly logger = new Logger('Notifications');

  async send(email: Email): Promise<void> {
    this.logger.log({
      msg: 'Email not sent: no provider configured',
      ...email,
    });
  }
}
