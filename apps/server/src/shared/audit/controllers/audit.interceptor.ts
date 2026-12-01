import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { catchError, Observable, tap, throwError } from 'rxjs';
import type { AuthenticatedRequest } from '@/shared/auth/auth-user.js';
import {
  AUDIT_METADATA,
  type AuditMetadata,
} from '@/shared/audit/controllers/audit.decorator.js';
import type { AuditOutcome } from '@/shared/audit/domain/audit-event.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly audit: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = this.reflector.getAllAndOverride<
      AuditMetadata | undefined
    >(AUDIT_METADATA, [context.getHandler(), context.getClass()]);
    if (!metadata || context.getType() !== 'http') {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const record = (outcome: AuditOutcome, status?: number) => {
      const targetId = metadata.targetParam
        ? request.params[metadata.targetParam]
        : undefined;

      this.audit.record({
        action: metadata.action,
        outcome,
        actorId: request.user?.id,
        target: metadata.target
          ? {
              type: metadata.target,
              id: typeof targetId === 'string' ? targetId : undefined,
            }
          : undefined,
        metadata: { method: request.method, path: request.path, status },
      });
    };

    return next.handle().pipe(
      tap(() =>
        record(
          'success',
          context.switchToHttp().getResponse<{ statusCode: number }>()
            .statusCode,
        )),
      catchError((error: unknown) => {
        record(
          'failure',
          error instanceof HttpException ? error.getStatus() : 500,
        );
        return throwError(() => error);
      }),
    );
  }
}
