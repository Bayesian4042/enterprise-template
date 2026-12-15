import { Injectable } from '@nestjs/common';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import {
  toAccountSummary,
  visibleAccounts,
} from '@/modules/projects/services/account.presenter.js';
import type { AccountSummaryDto } from '@/modules/projects/services/dto/project.dto.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class ListAccountsUseCase {
  constructor(private readonly projects: ProjectRepositoryPort) {}

  async execute(actor: AuthUser): Promise<AccountSummaryDto[]> {
    const workspaces = await this.projects.findWorkspacesForUser(actor.id);

    return workspaces.flatMap((workspace) =>
      visibleAccounts(workspace).map((account) =>
        toAccountSummary(workspace, account)));
  }
}
