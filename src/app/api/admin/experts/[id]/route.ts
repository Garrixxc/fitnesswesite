import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET - Get single expert
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const expert = await prisma.expert.findUnique({
            where: { id: params.id },
        });

        if (!expert) {
            return NextResponse.json({ error: 'Expert not found' }, { status: 404 });
        }

        return NextResponse.json(expert);
    } catch (error: any) {
        console.error('GET expert error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch expert' },
            { status: 500 }
        );
    }
}

// PUT - Update expert
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        const expert = await prisma.expert.update({
            where: { id: params.id },
            data: {
                name: data.name,
                title: data.title,
                bio: data.bio,
                image: data.image,
                specialties: data.specialties || [],
                experience: data.experience,
                instagram: data.instagram,
                facebook: data.facebook,
                twitter: data.twitter,
                linkedin: data.linkedin,
                email: data.email,
                phone: data.phone,
            },
        });

        return NextResponse.json(expert);
    } catch (error: any) {
        console.error('PUT expert error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update expert' },
            { status: 500 }
        );
    }
}

// DELETE - Delete expert
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await prisma.expert.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: 'Expert deleted successfully' });
    } catch (error: any) {
        console.error('DELETE expert error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete expert' },
            { status: 500 }
        );
    }
}
