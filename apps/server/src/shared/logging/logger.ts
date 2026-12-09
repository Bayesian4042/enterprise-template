import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { LoggerService } from '@nestjs/common';
import type { RequestHandler } from 'express';
import { pino, type Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import type { AppConfig } from '@/config/configuration.js';
import {
  currentRequestContext,
  runInRequestContext,
} from '@/shared/logging/request-context.js';

const REDACTED_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-api-key"]',
  'res.headers["set-cookie"]',
  '*.password',
  '*.newPassword',
  '*.currentPassword',
  '*.token',
  '*.secret',
  '*.backupCodes',
];

const REQUEST_ID = /^[\w-]{1,128}$/;

export function createRootLogger(
  app: Pick<AppConfig['app'], 'env' | 'logLevel'>,
) {
  return pino({
    level: app.logLevel,
    redact: { paths: REDACTED_PATHS, censor: '[redacted]' },
    ...(app.env === 'development'
      ? { transport: { target: 'pino-pretty', options: { singleLine: true } } }
      : {}),
  });
}

export function requestLogging(root: Logger): RequestHandler {
  const http = pinoHttp<IncomingMessage, ServerResponse>({
    logger: root,
    genReqId: (req, res) => {
      const incoming = req.headers['x-request-id'];
      const id =
        typeof incoming === 'string' && REQUEST_ID.test(incoming)
          ? incoming
          : randomUUID();
      res.setHeader('x-request-id', id);
      return id;
    },
    autoLogging: {
      ignore: (req) => req.url?.startsWith('/api/health') ?? false,
    },
    customLogLevel: (_req, res, error) =>
      error || res.statusCode >= 500
        ? 'error'
        : res.statusCode >= 400
          ? 'warn'
          : 'info',
  });

  return (req, res, next) => {
    http(req, res);
    runInRequestContext(
      {
        logger: req.log,
        requestId: typeof req.id === 'string' ? req.id : randomUUID(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
      next,
    );
  };
}

export class AppLogger implements LoggerService {
  constructor(private readonly root: Logger) {}

  log(message: unknown, ...params: unknown[]) {
    this.write('info', message, params);
  }

  error(message: unknown, ...params: unknown[]) {
    this.write('error', message, params);
  }

  warn(message: unknown, ...params: unknown[]) {
    this.write('warn', message, params);
  }

  debug(message: unknown, ...params: unknown[]) {
    this.write('debug', message, params);
  }

  verbose(message: unknown, ...params: unknown[]) {
    this.write('trace', message, params);
  }

  fatal(message: unknown, ...params: unknown[]) {
    this.write('fatal', message, params);
  }

  private write(
    level: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace',
    message: unknown,
    params: unknown[],
  ) {
    const logger = this.contextLogger();
    const rest = [...params];
    const context =
      typeof rest.at(-1) === 'string' ? (rest.pop() as string) : undefined;
    const fields: Record<string, unknown> = context ? { context } : {};

    if (level === 'error' || level === 'fatal') {
      const stack = rest.find((param) => typeof param === 'string');
      if (stack) {
        fields['stack'] = stack;
      }
    }

    if (message instanceof Error) {
      logger[level]({ ...fields, err: message }, message.message);
    } else if (typeof message === 'object' && message !== null) {
      logger[level]({ ...fields, ...message });
    } else {
      logger[level](fields, String(message));
    }
  }

  private contextLogger(): Logger {
    const context = currentRequestContext();

    if (!context) {
      return this.root;
    }

    return context.logger ?? this.root.child({ reqId: context.requestId });
  }
}
