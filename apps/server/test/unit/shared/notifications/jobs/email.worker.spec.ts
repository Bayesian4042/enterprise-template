import type { Job, Queue } from 'bullmq';
import {
  currentRequestContext,
  runInRequestContext,
} from '@/shared/logging/request-context.js';
import type { Email } from '@/shared/notifications/domain/email.js';
import {
  EmailQueue,
  type EmailJob,
} from '@/shared/notifications/infrastructure/email.queue.js';
import { EmailWorker } from '@/shared/notifications/jobs/email.worker.js';
import { EmailSenderPort } from '@/shared/notifications/ports/email-sender.port.js';
import { DeliverEmailUseCase } from '@/shared/notifications/services/use-cases/deliver-email.use-case.js';

const email: Email = {
  to: 'member@example.com',
  subject: 'Hello',
  text: 'Hi there',
};

class RecordingEmailSender extends EmailSenderPort {
  readonly sent: { email: Email; requestId?: string | undefined }[] = [];

  async send(delivered: Email): Promise<void> {
    this.sent.push({
      email: delivered,
      requestId: currentRequestContext()?.requestId,
    });
  }
}

function recordingQueue() {
  const added: EmailJob[] = [];
  const queue = {
    add: async (_name: string, data: EmailJob) => {
      added.push(data);
    },
  } as unknown as Queue<EmailJob>;

  return { queue, added };
}

describe('EmailQueue', () => {
  it('stores the request id with the queued email', async () => {
    const { queue, added } = recordingQueue();

    await runInRequestContext({ requestId: 'req-123' }, () =>
      new EmailQueue(queue).enqueue(email));

    expect(added).toEqual([{ ...email, requestId: 'req-123' }]);
  });

  it('queues the email alone outside a request', async () => {
    const { queue, added } = recordingQueue();

    await new EmailQueue(queue).enqueue(email);

    expect(added).toEqual([email]);
  });
});

describe('EmailWorker', () => {
  it('delivers the email under the request id it was queued with', async () => {
    const sender = new RecordingEmailSender();
    const worker = new EmailWorker(new DeliverEmailUseCase(sender));

    await worker.process({
      data: { ...email, requestId: 'req-123' },
    } as Job<EmailJob>);

    expect(sender.sent).toEqual([{ email, requestId: 'req-123' }]);
  });

  it('gives a job without a request id a fresh one', async () => {
    const sender = new RecordingEmailSender();
    const worker = new EmailWorker(new DeliverEmailUseCase(sender));

    await worker.process({ data: email } as Job<EmailJob>);

    expect(sender.sent[0]?.requestId).toEqual(expect.any(String));
  });
});
