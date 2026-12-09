import { Module } from '@nestjs/common';
import { UsersController } from '@/modules/users/controllers/users.controller.js';
import { UserRepository } from '@/modules/users/infrastructure/user.repository.js';
import { GetUserUseCase } from '@/modules/users/services/use-cases/get-user.use-case.js';
import { ListUsersUseCase } from '@/modules/users/services/use-cases/list-users.use-case.js';
import { RenameUserUseCase } from '@/modules/users/services/use-cases/rename-user.use-case.js';
import { UsersService } from '@/modules/users/services/users.service.js';
import { AuthModule } from '@/shared/auth/auth.module.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    GetUserUseCase,
    ListUsersUseCase,
    RenameUserUseCase,
    UserRepository,
  ],
  exports: [UsersService],
})
export class UsersModule {}
