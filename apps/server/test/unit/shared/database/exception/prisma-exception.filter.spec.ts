import type { ArgumentsHost } from '@nestjs/common';
import type { Response } from 'express';
import { Prisma } from '@repo/database';
import { PrismaExceptionFilter } from '@/shared/database/exception/prisma-exception.filter.js';

describe('PrismaExceptionFilter', () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }) as unknown as Response,
    }),
  } as unknown as ArgumentsHost;
  const filter = new PrismaExceptionFilter();

  const fail = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('failed', {
      code,
      clientVersion: '7.10.1',
    });

  beforeEach(() => {
    json.mockClear();
    status.mockClear();
  });

  it.each([
    ['P2002', 409, 'Already exists'],
    ['P2003', 409, 'Linked record is missing or in use'],
    ['P2025', 404, 'Record not found'],
  ])('answers %s with %i', (code, statusCode, message) => {
    filter.catch(fail(code), host);

    expect(status).toHaveBeenCalledWith(statusCode);
    expect(json).toHaveBeenCalledWith({ statusCode, message });
  });

  it('hides an unmapped database error behind a 500', () => {
    filter.catch(fail('P1001'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Internal server error',
    });
    expect(JSON.stringify(json.mock.calls)).not.toContain('failed');
  });
});
