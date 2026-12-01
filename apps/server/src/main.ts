import { writeFileSync } from 'node:fs';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler } from 'better-auth/node';
import type { Express } from 'express';
import helmet from 'helmet';
import { AppModule } from '@/app.module.js';
import { createOpenApiDocument } from '@/openapi/create-document.js';
import { AUTH, type Auth } from '@/shared/auth/auth.js';
import type { AppConfig } from '@/shared/config/configuration.js';
import {
  AppLogger,
  createRootLogger,
  requestLogging,
} from '@/shared/logging/logger.js';
import { originCheck } from '@/shared/security/origin-check.js';

const exportingOpenApi = process.argv.includes('--openapi');
const BODY_LIMIT = '100kb';

await bootstrap();

async function bootstrap() {
  const app = await createApplication();
  const settings = readSettings(app);
  const logger = createRootLogger(settings.app);

  // Logger
  if (!exportingOpenApi) {
    app.useLogger(new AppLogger(logger));
  }

  // Headers, proxy trust, and request logs.
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy(settings.auth.trustedProxies));
  app.use(requestLogging(logger));
  app.use(helmet());
  app.enableCors({ origin: settings.auth.trustedOrigins, credentials: true });

  // Better Auth
  mountBetterAuth(app);
  app.use(originCheck(settings.auth.trustedOrigins));

  // Nest routes
  parseRequestBodies(app);
  app.useGlobalPipes(validationPipe());
  app.enableShutdownHooks();

  if (exportingOpenApi) {
    await writeOpenApiAndExit(app);

    return;
  }

  await app.listen(settings.app.port);
}

function createApplication() {
  return NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    bufferLogs: !exportingOpenApi,
    ...(exportingOpenApi ? { logger: ['error'] } : {}),
  });
}

function readSettings(app: NestExpressApplication) {
  const config = app.get<ConfigService<AppConfig, true>>(ConfigService);

  return {
    app: config.get('app', { infer: true }),
    auth: config.get('auth', { infer: true }),
  };
}

function trustProxy(proxies: string[]) {
  return proxies.length > 0 ? proxies : false;
}

function mountBetterAuth(app: NestExpressApplication) {
  const http: Express = app.getHttpAdapter().getInstance();

  http.all('/api/auth/*splat', toNodeHandler(app.get<Auth>(AUTH)));
}

function parseRequestBodies(app: NestExpressApplication) {
  app.useBodyParser('json', { limit: BODY_LIMIT });
  app.useBodyParser('urlencoded', { extended: true, limit: BODY_LIMIT });
}

function validationPipe() {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}

async function writeOpenApiAndExit(app: NestExpressApplication) {
  const document = createOpenApiDocument(app);
  const destination = new URL('../openapi.json', import.meta.url);

  writeFileSync(destination, `${JSON.stringify(document, null, 2)}\n`);
  await app.close();
}
