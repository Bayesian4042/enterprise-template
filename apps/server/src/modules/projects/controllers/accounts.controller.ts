import { Controller, Get, Param } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import {
  AccountDto,
  AccountParamsDto,
  AccountSummaryDto,
} from '@/modules/projects/services/dto/project.dto.js';
import { GetAccountUseCase } from '@/modules/projects/services/use-cases/get-account.use-case.js';
import { ListAccountsUseCase } from '@/modules/projects/services/use-cases/list-accounts.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';
import { CurrentUser } from '@/shared/auth/decorators/current-user.decorator.js';

@Controller('accounts')
export class AccountsController {
  constructor(
    private readonly listAccounts: ListAccountsUseCase,
    private readonly getAccount: GetAccountUseCase,
  ) {}

  @Get()
  @ZodResponse({ status: 200, type: [AccountSummaryDto] })
  list(@CurrentUser() actor: AuthUser): Promise<AccountSummaryDto[]> {
    return this.listAccounts.execute(actor);
  }

  @Get(':accountId')
  @ZodResponse({ status: 200, type: AccountDto })
  find(
    @CurrentUser() actor: AuthUser,
    @Param() params: AccountParamsDto,
  ): Promise<AccountDto> {
    return this.getAccount.execute(actor, params.accountId);
  }
}
