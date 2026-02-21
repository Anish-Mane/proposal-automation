import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Check for auth session cookie
    const authSession = request.cookies.get('auth-session');

    // If trying to access login page while authenticated, redirect to home
    if (pathname.startsWith('/login') && authSession) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    // Allow access to login page (if not authenticated), auth API routes, and static assets
    if (
        pathname.startsWith('/login') ||
        pathname.startsWith('/api/auth') ||
        pathname.startsWith('/_next') ||
        pathname.startsWith('/favicon.ico')
    ) {
        return NextResponse.next();
    }

    // Check for auth session cookie
    // const authSession = request.cookies.get('auth-session'); // Moved up

    if (!authSession) {
        // Redirect to login if not authenticated
        const loginUrl = new URL('/login', request.url);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - Static asset extensions: images, fonts, etc.
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|eot|otf)$).*)',
    ],
};
