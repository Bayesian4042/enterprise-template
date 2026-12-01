import { NextResponse, type NextRequest } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = await hasSession(request.headers.get('cookie') ?? '');

  if (pathname === '/login') {
    if (!signedIn) {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL(returnPath(request), request.url));
  }

  if (signedIn) {
    return NextResponse.next();
  }

  const login = new URL('/login', request.url);
  login.searchParams.set('from', `${pathname}${request.nextUrl.search}`);

  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

function returnPath(request: NextRequest): string {
  const from = request.nextUrl.searchParams.get('from') ?? '/';

  return from.startsWith('/') && !from.startsWith('//') ? from : '/';
}

async function hasSession(cookie: string): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: { cookie },
      cache: 'no-store',
    });

    if (!response.ok) {
      return false;
    }

    const body: unknown = await response.json();

    return isSession(body);
  } catch {
    return false;
  }
}

function isSession(body: unknown): boolean {
  return (
    typeof body === 'object' &&
    body !== null &&
    'session' in body &&
    body.session !== null
  );
}
