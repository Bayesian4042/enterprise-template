import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import type { ErrorResponse } from '@/shared/exception/error-response.interface.js';
import { currentRequestContext } from '@/shared/logging/request-context.js';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const http = exception instanceof HttpException ? exception : undefined;
    const status = http?.getStatus() ?? HttpStatus.INTERNAL_SERVER_ERROR;
    const body = http?.getResponse() ?? { message: 'Internal server error' };
    const requestId = currentRequestContext()?.requestId;

    if (!http) {
      this.log(exception);
    }

    response.status(status).json(toErrorResponse(status, body, requestId));
  }

  private log(exception: unknown) {
    const logger = currentRequestContext()?.logger;

    if (logger) {
      logger.error({ err: exception });

      return;
    }

    Logger.error(exception, GlobalExceptionFilter.name);
  }
}

export function toErrorResponse(
  statusCode: number,
  body: unknown,
  requestId?: string,
): ErrorResponse {
  const record = isRecord(body) ? body : undefined;
  const message = readMessage(record ? record.message : body);
  const errors = readFieldErrors(record?.errors);

  return {
    statusCode,
    message:
      message ??
      (statusCode >= 500 ? 'Internal server error' : 'Request failed'),
    ...(requestId ? { requestId } : {}),
    ...(errors ? { errors } : {}),
  };
}

function readMessage(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim() !== '') {
    return value;
  }

  if (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === 'string')
  ) {
    return value.join(', ');
  }

  return undefined;
}

function readFieldErrors(value: unknown): ErrorResponse['errors'] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const errors = value.flatMap((item) => {
    if (!isRecord(item) || typeof item.message !== 'string') {
      return [];
    }

    if (!Array.isArray(item.path) || !item.path.every(isPathPart)) {
      return [];
    }

    return [{ path: item.path, message: item.message }];
  });

  return errors.length > 0 ? errors : undefined;
}

function isPathPart(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
