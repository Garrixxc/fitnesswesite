import { NextResponse } from 'next/server';
import { auth } from '@/auth';

export async function GET() {
    const session = await auth();

    return NextResponse.json({
        hasSession: !!session,
        userEmail: session?.user?.email,
        userName: session?.user?.name,
        adminEmailSet: !!process.env.ADMIN_EMAIL,
        adminEmailLength: process.env.ADMIN_EMAIL?.length || 0,
        adminEmailFirstChar: process.env.ADMIN_EMAIL?.charAt(0) || 'N/A',
        adminEmailLastChar: process.env.ADMIN_EMAIL?.charAt(process.env.ADMIN_EMAIL.length - 1) || 'N/A',
        emailsMatch: session?.user?.email?.toLowerCase().trim() === process.env.ADMIN_EMAIL?.toLowerCase().trim(),
    });
}
