import { EmailClient } from '@azure/communication-email';
import type { Email } from '@/shared/notifications/domain/email.js';
import type { EmailSenderPort } from '@/shared/notifications/ports/email-sender.port.js';

interface AzureEmailSettings {
  connectionString: string;
  from: string;
}

export class AzureEmailSender implements EmailSenderPort {
  private readonly client: EmailClient;
  private readonly from: string;

  constructor({ connectionString, from }: AzureEmailSettings) {
    this.client = new EmailClient(connectionString);
    this.from = from;
  }

  async send(email: Email): Promise<void> {
    const poller = await this.client.beginSend({
      senderAddress: this.from,
      recipients: { to: [{ address: email.to }] },
      content: { subject: email.subject, plainText: email.text },
    });

    const result = await poller.pollUntilDone();

    if (result.status !== 'Succeeded') {
      throw new Error(
        `Azure email ${result.id} ended as ${result.status}: ${result.error?.message ?? 'no reason given'}`,
      );
    }
  }
}
