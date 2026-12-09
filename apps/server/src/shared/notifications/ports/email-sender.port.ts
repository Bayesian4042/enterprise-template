import type { Email } from '@/shared/notifications/domain/email.js';

export abstract class EmailSenderPort {
  abstract send(email: Email): Promise<void>;
}
