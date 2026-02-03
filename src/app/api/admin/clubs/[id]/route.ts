import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// Helper function to generate slug from name
function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

// GET - Get single club
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const club = await prisma.club.findUnique({
            where: { id: params.id },
        });

        if (!club) {
            return NextResponse.json({ error: 'Club not found' }, { status: 404 });
        }

        return NextResponse.json(club);
    } catch (error: any) {
        console.error('GET club error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch club' },
            { status: 500 }
        );
    }
}

// PUT - Update club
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

        // Check if club exists
        const existingClub = await prisma.club.findUnique({
            where: { id: params.id },
        });

        if (!existingClub) {
            return NextResponse.json({ error: 'Club not found' }, { status: 404 });
        }

        // Update slug if name changed
        let slug = existingClub.slug;
        if (data.name && data.name !== existingClub.name) {
            slug = generateSlug(data.name);
            let slugExists = await prisma.club.findFirst({
                where: { slug, id: { not: params.id } },
            });
            let counter = 1;
            while (slugExists) {
                slug = `${generateSlug(data.name)}-${counter}`;
                slugExists = await prisma.club.findFirst({
                    where: { slug, id: { not: params.id } },
                });
                counter++;
            }
        }

        const club = await prisma.club.update({
            where: { id: params.id },
            data: {
                name: data.name,
                slug,
                description: data.description,
                logo: data.logo,
                location: data.location,
                website: data.website,
                instagram: data.instagram,
                facebook: data.facebook,
                twitter: data.twitter,
                email: data.email,
                phone: data.phone,
            },
        });

        return NextResponse.json(club);
    } catch (error: any) {
        console.error('PUT club error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update club' },
            { status: 500 }
        );
    }
}

// DELETE - Delete club
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await prisma.club.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: 'Club deleted successfully' });
    } catch (error: any) {
        console.error('DELETE club error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete club' },
            { status: 500 }
        );
    }
}
