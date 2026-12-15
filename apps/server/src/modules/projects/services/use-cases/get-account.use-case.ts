import { Injectable, NotFoundException } from '@nestjs/common';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import {
  toAccountDto,
  visibleAccounts,
} from '@/modules/projects/services/account.presenter.js';
import type { AccountDto } from '@/modules/projects/services/dto/project.dto.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class GetAccountUseCase {
  constructor(private readonly projects: ProjectRepositoryPort) {}

  async execute(actor: AuthUser, accountId: string): Promise<AccountDto> {
    const workspaces = await this.projects.findWorkspacesForUser(actor.id);

    for (const workspace of workspaces) {
      const account = visibleAccounts(workspace).find(
        (item) => item.id === accountId,
      );

      if (account) {
        return toAccountDto(workspace, account);
      }
    }

    // Same answer for another client's account and a missing one.
    throw new NotFoundException('Account not found');
  }
}
