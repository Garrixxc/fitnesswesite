import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();

        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await prisma.expert.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: 'Expert deleted successfully' });
    } catch (error: any) {
        console.error('Delete expert error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to delete expert' },
            { status: 500 }
        );
    }
}
