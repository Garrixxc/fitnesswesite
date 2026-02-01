import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        const expert = await prisma.expert.create({
            data: {
                name: data.name,
                title: data.title,
                bio: data.bio || '',
                image: data.image || null,
                specialties: data.specialties || [],
                experience: data.experience || null,
                instagram: data.instagram || null,
                facebook: data.facebook || null,
                twitter: data.twitter || null,
                linkedin: data.linkedin || null,
                email: data.email || null,
                phone: data.phone || null,
            },
        });

        return NextResponse.json(expert);
    } catch (error: any) {
        console.error('Create expert error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to create expert' },
            { status: 500 }
        );
    }
}
