import { Injectable } from '@nestjs/common';
import type { Email } from '@/shared/notifications/domain/email.js';
import { EmailSenderPort } from '@/shared/notifications/ports/email-sender.port.js';

@Injectable()
export class DeliverEmailUseCase {
  constructor(private readonly sender: EmailSenderPort) {}

  async execute(email: Email): Promise<void> {
    await this.sender.send(email);
  }
}
