import type { RequestHandler } from 'express';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function originCheck(trustedOrigins: string[]): RequestHandler {
  const trusted = new Set(trustedOrigins);

  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method) || !req.headers.cookie) {
      next();
      return;
    }

    const origin = req.headers.origin ?? originOf(req.headers.referer);
    if (!origin || !trusted.has(origin)) {
      reject(res);
      return;
    }

    next();
  };
}

function originOf(url: string | undefined): string | undefined {
  if (!url) {
    return undefined;
  }

  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

function reject(res: Parameters<RequestHandler>[1]) {
  res.status(403).json({
    statusCode: 403,
    message: 'Cross-origin request blocked',
    error: 'Forbidden',
  });
}
