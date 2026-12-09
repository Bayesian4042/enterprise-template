import type { Email } from '@/shared/notifications/domain/email.js';

export abstract class EmailQueuePort {
  abstract enqueue(email: Email): Promise<void>;
}
