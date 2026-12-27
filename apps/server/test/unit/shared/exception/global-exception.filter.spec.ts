import {
  BadRequestException,
  HttpException,
  type ArgumentsHost,
} from '@nestjs/common';
import type { Response } from 'express';
import { GlobalExceptionFilter } from '@/shared/exception/global-exception.filter.js';
import { runInRequestContext } from '@/shared/logging/request-context.js';

describe('GlobalExceptionFilter', () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  const response = { status } as unknown as Response;
  const host = {
    switchToHttp: () => ({ getResponse: () => response }),
  } as unknown as ArgumentsHost;
  const filter = new GlobalExceptionFilter();

  beforeEach(() => {
    json.mockClear();
    status.mockClear();
  });

  it('keeps an HTTP exception and adds the request id', () => {
    runInRequestContext(
      {
        logger: { error: vi.fn() } as never,
        requestId: 'req-1',
      },
      () => {
        filter.catch(new HttpException('User not found', 404), host);
      },
    );

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'User not found',
      requestId: 'req-1',
    });
  });

  it('keeps validation field errors and drops anything else', () => {
    filter.catch(
      new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        error: 'Bad Request',
        errors: [{ path: ['email'], message: 'Required', code: 'custom' }],
        sql: 'select secret',
      }),
      host,
    );

    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      message: 'Validation failed',
      errors: [{ path: ['email'], message: 'Required' }],
    });
    expect(JSON.stringify(json.mock.calls)).not.toContain('select secret');
  });

  it('hides an unexpected error behind a 500', () => {
    const error = vi.fn();

    runInRequestContext(
      { logger: { error } as never, requestId: 'req-2' },
      () => {
        filter.catch(new Error('password=secret'), host);
      },
    );

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Internal server error',
      requestId: 'req-2',
    });
    expect(error).toHaveBeenCalledWith({ err: expect.any(Error) as Error });
    expect(JSON.stringify(json.mock.calls)).not.toContain('password=secret');
  });
});
