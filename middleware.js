import { NextResponse } from 'next/server';

// Protected route patterns that require authentication
// The actual auth verification is handled by AuthGuard component on the client side
const protectedRoutes = ['/dashboard', '/databases', '/teams', '/activity', '/billing', '/settings', '/help'];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Check if the current path is a protected route
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  // Note: Token is stored in localStorage by Cocobase SDK (client-side only),
  // which middleware on Edge Runtime cannot access. Real authentication verification
  // happens on client side via AuthGuard component using db.auth.isAuthenticated().
  // We allow the request to proceed and let the client-side guards handle auth.

  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    // Match all dashboard routes
    '/dashboard/:path*',
    '/databases/:path*',
    '/teams/:path*',
    '/activity/:path*',
    '/billing/:path*',
    '/settings/:path*',
    '/help/:path*',
  ],
};
