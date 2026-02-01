import { NextRequest, NextResponse } from 'next/server';

// Stub: OTP login disabled - use Google OAuth instead
export async function POST(req: NextRequest) {
    return NextResponse.json(
        { message: 'OTP login is currently disabled. Please use Google Sign-In.' },
        { status: 501 }
    );
}
