import { Module } from '@nestjs/common';
import { UsersController } from '@/modules/users/controllers/users.controller.js';
import { UserRepository } from '@/modules/users/infrastructure/user.repository.js';
import { UserRepositoryPort } from '@/modules/users/ports/user.repository.port.js';
import { GetUserUseCase } from '@/modules/users/services/use-cases/get-user.use-case.js';
import { ListUsersUseCase } from '@/modules/users/services/use-cases/list-users.use-case.js';
import { RenameUserUseCase } from '@/modules/users/services/use-cases/rename-user.use-case.js';
import { UsersService } from '@/modules/users/services/users.service.js';
import { AuthModule } from '@/shared/auth/auth.module.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';
import { NotificationsModule } from '@/shared/notifications/notifications.module.js';

@Module({
  imports: [PrismaModule, AuthModule, NotificationsModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    GetUserUseCase,
    ListUsersUseCase,
    RenameUserUseCase,
    { provide: UserRepositoryPort, useClass: UserRepository },
  ],
  exports: [UsersService],
})
export class UsersModule {}
