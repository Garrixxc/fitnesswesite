import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET - List all experts (with pagination)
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
                { title: { contains: search, mode: 'insensitive' } },
            ];
        }

        const [experts, total] = await Promise.all([
            prisma.expert.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.expert.count({ where }),
        ]);

        return NextResponse.json({
            experts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error: any) {
        console.error('GET experts error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch experts' },
            { status: 500 }
        );
    }
}

// POST - Create new expert
export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        // Validate required fields
        if (!data.name || !data.title || !data.bio) {
            return NextResponse.json(
                { error: 'Missing required fields (name, title, bio)' },
                { status: 400 }
            );
        }

        const expert = await prisma.expert.create({
            data: {
                name: data.name,
                title: data.title,
                bio: data.bio,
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

        return NextResponse.json(expert, { status: 201 });
    } catch (error: any) {
        console.error('POST expert error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to create expert' },
            { status: 500 }
        );
    }
}
