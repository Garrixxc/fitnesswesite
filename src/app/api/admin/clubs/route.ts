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

// GET - List all clubs (with pagination)
export async function GET(req: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const search = searchParams.get('search') || '';

        const skip = (page - 1) * limit;

        const where: any = {};
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { location: { contains: search, mode: 'insensitive' } },
            ];
        }

        const [clubs, total] = await Promise.all([
            prisma.club.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.club.count({ where }),
        ]);

        return NextResponse.json({
            clubs,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error: any) {
        console.error('GET clubs error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch clubs' },
            { status: 500 }
        );
    }
}

// POST - Create new club
export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        // Validate required fields
        if (!data.name || !data.description) {
            return NextResponse.json(
                { error: 'Missing required fields (name, description)' },
                { status: 400 }
            );
        }

        // Generate unique slug
        let slug = generateSlug(data.name);
        let slugExists = await prisma.club.findUnique({ where: { slug } });
        let counter = 1;
        while (slugExists) {
            slug = `${generateSlug(data.name)}-${counter}`;
            slugExists = await prisma.club.findUnique({ where: { slug } });
            counter++;
        }

        const club = await prisma.club.create({
            data: {
                name: data.name,
                slug,
                description: data.description,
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

        return NextResponse.json(club, { status: 201 });
    } catch (error: any) {
        console.error('POST club error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to create club' },
            { status: 500 }
        );
    }
}
