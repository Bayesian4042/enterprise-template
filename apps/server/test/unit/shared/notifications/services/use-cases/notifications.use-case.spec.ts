import type { Email } from '@/shared/notifications/domain/email.js';
import { EmailQueuePort } from '@/shared/notifications/ports/email-queue.port.js';
import { EmailSenderPort } from '@/shared/notifications/ports/email-sender.port.js';
import { DeliverEmailUseCase } from '@/shared/notifications/services/use-cases/deliver-email.use-case.js';
import { QueueEmailUseCase } from '@/shared/notifications/services/use-cases/queue-email.use-case.js';

const email: Email = {
  to: 'member@example.com',
  subject: 'Hello',
  text: 'Hi there',
};

class InMemoryEmailQueue extends EmailQueuePort {
  readonly emails: Email[] = [];

  async enqueue(queued: Email): Promise<void> {
    this.emails.push(queued);
  }
}

class UnavailableEmailQueue extends EmailQueuePort {
  async enqueue(): Promise<void> {
    throw new Error('Redis is down');
  }
}

class InMemoryEmailSender extends EmailSenderPort {
  readonly sent: Email[] = [];

  async send(delivered: Email): Promise<void> {
    this.sent.push(delivered);
  }
}

class FailingEmailSender extends EmailSenderPort {
  async send(): Promise<void> {
    throw new Error('Provider rejected the message');
  }
}

describe('QueueEmailUseCase', () => {
  it('puts the email on the queue', async () => {
    const queue = new InMemoryEmailQueue();

    await new QueueEmailUseCase(queue).execute(email);

    expect(queue.emails).toEqual([email]);
  });

  it('never fails the caller when the queue is down', async () => {
    const useCase = new QueueEmailUseCase(new UnavailableEmailQueue());

    await expect(useCase.execute(email)).resolves.toBeUndefined();
  });
});

describe('DeliverEmailUseCase', () => {
  it('hands the email to the sender', async () => {
    const sender = new InMemoryEmailSender();

    await new DeliverEmailUseCase(sender).execute(email);

    expect(sender.sent).toEqual([email]);
  });

  it('lets a failed send throw so the queue retries it', async () => {
    const useCase = new DeliverEmailUseCase(new FailingEmailSender());

    await expect(useCase.execute(email)).rejects.toThrow(
      'Provider rejected the message',
    );
  });
});
