import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
    try {
        const { password, name } = await request.json();
        const correctPassword = process.env.APP_PASSWORD;

        if (!correctPassword) {
            return NextResponse.json(
                { error: 'Server configuration error' },
                { status: 500 }
            );
        }

        if (password === correctPassword) {
            // Set session cookie (expires in 7 days)
            const cookieStore = await cookies();

            // Auth Session - No maxAge means it expires when browser is closed (Session Cookie)
            // Note: Some browsers might persist session cookies if "Continue where you left off" is enabled.
            cookieStore.set('auth-session', 'authenticated', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
            });

            // Store User Name
            if (name) {
                cookieStore.set('auth-user-name', name, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'lax',
                    path: '/',
                });
            }

            return NextResponse.json({ success: true });
        } else {
            return NextResponse.json(
                { error: 'Invalid password' },
                { status: 401 }
            );
        }
    } catch (error) {
        return NextResponse.json(
            { error: 'An error occurred' },
            { status: 500 }
        );
    }
}
