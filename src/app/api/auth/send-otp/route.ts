import { NextRequest, NextResponse } from 'next/server';

// Stub: OTP login disabled - use Google OAuth instead
// Updated: 2026-01-31
export async function POST(req: NextRequest) {
    return NextResponse.json(
        { message: 'OTP login is currently disabled. Please use Google Sign-In.' },
        { status: 501 }
    );
}
