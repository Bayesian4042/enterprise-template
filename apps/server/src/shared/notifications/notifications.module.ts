import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '@/config/configuration.js';
import { AzureEmailSender } from '@/shared/notifications/infrastructure/azure-email.sender.js';
import {
  EMAIL_QUEUE,
  EmailQueue,
} from '@/shared/notifications/infrastructure/email.queue.js';
import { LogEmailSender } from '@/shared/notifications/infrastructure/log-email.sender.js';
import { EmailWorker } from '@/shared/notifications/jobs/email.worker.js';
import { EmailQueuePort } from '@/shared/notifications/ports/email-queue.port.js';
import { EmailSenderPort } from '@/shared/notifications/ports/email-sender.port.js';
import { NotificationsService } from '@/shared/notifications/services/notifications.service.js';
import { DeliverEmailUseCase } from '@/shared/notifications/services/use-cases/deliver-email.use-case.js';
import { QueueEmailUseCase } from '@/shared/notifications/services/use-cases/queue-email.use-case.js';

@Module({
  imports: [BullModule.registerQueue({ name: EMAIL_QUEUE })],
  providers: [
    NotificationsService,
    QueueEmailUseCase,
    DeliverEmailUseCase,
    EmailWorker,
    { provide: EmailQueuePort, useClass: EmailQueue },
    {
      provide: EmailSenderPort,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const azure = config.get('notifications.azure', { infer: true });

        return azure ? new AzureEmailSender(azure) : new LogEmailSender();
      },
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
