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

        await prisma.club.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: 'Club deleted successfully' });
    } catch (error: any) {
        console.error('Delete club error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to delete club' },
            { status: 500 }
        );
    }
}
