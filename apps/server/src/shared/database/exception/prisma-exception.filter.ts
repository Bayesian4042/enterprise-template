import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import { Prisma } from '@repo/database';
import {
  GlobalExceptionFilter,
  toErrorResponse,
} from '@/shared/exception/global-exception.filter.js';
import { currentRequestContext } from '@/shared/logging/request-context.js';

const TO_HTTP = {
  P2002: () => new ConflictException('Already exists'),
  P2003: () => new ConflictException('Linked record is missing or in use'),
  P2025: () => new NotFoundException('Record not found'),
};

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const http = TO_HTTP[exception.code as keyof typeof TO_HTTP]?.();

    if (!http) {
      new GlobalExceptionFilter().catch(exception, host);

      return;
    }

    const response = host.switchToHttp().getResponse<Response>();

    response
      .status(http.getStatus())
      .json(
        toErrorResponse(
          http.getStatus(),
          http.getResponse(),
          currentRequestContext()?.requestId,
        ),
      );
  }
}
