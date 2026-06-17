import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE = 'aip_admin_session';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Solo proteger rutas del dashboard admin
  if (pathname.startsWith('/admin/dashboard')) {
    const session = request.cookies.get(SESSION_COOKIE);

    if (!session || session.value !== 'authenticated') {
      const loginUrl = new URL('/admin', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard/:path*'],
};
