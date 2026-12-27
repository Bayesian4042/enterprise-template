import { AsyncLocalStorage } from 'node:async_hooks';
import type { Logger } from 'pino';

export interface RequestContext {
  logger?: Logger;
  requestId: string;
  ipAddress?: string | undefined;
  userAgent?: string | undefined;
}

const storage = new AsyncLocalStorage<RequestContext>();

export function runInRequestContext<T>(
  context: RequestContext,
  next: () => T,
): T {
  return storage.run(context, next);
}

export function currentRequestContext(): RequestContext | undefined {
  return storage.getStore();
}
