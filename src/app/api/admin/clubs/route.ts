import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import slugify from 'slugify';

export async function POST(req: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        // Generate slug from name
        const slug = slugify(data.name, { lower: true, strict: true });

        const club = await prisma.club.create({
            data: {
                name: data.name,
                slug,
                description: data.description || '',
                logo: data.logo || null,
                location: data.location || null,
                website: data.website || null,
                instagram: data.instagram || null,
                facebook: data.facebook || null,
                twitter: data.twitter || null,
                email: data.email || null,
                phone: data.phone || null,
            },
        });

        return NextResponse.json(club);
    } catch (error: any) {
        console.error('Create club error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to create club' },
            { status: 500 }
        );
    }
}
