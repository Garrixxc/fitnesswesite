import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, errorResponse } from '@/lib/rbac';
import { ClubSchema } from '@/lib/validators/club';
import { logAdminAction } from '@/lib/audit';
import { logger } from '@/lib/logger';

// Helper function to generate slug from name
function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

// GET - List all clubs (with pagination and basic filters)
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const search = searchParams.get('search') || '';
        const skip = (page - 1) * limit;

        const where: any = {};
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { city: { contains: search, mode: 'insensitive' } },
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
        if (error.status) return errorResponse(error.status, 'UNAUTHORIZED', error.message);
        logger.error('GET admin clubs list error:', { error });
        return NextResponse.json(
            { error: error.message || 'Failed to fetch clubs' },
            { status: 500 }
        );
    }
}

// POST - Create new club
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const body = await req.json();
        const parsed = ClubSchema.safeParse(body);

        if (!parsed.success) {
            return errorResponse(400, 'VALIDATION_ERROR', 'Invalid club data', parsed.error.flatten());
        }

        const data = parsed.data;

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
                ...data,
                slug,
                sourceUrls: data.sourceUrls || [],
            },
        });

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'club.create',
            entityType: 'Club',
            entityId: club.id,
            after: club as unknown as Record<string, unknown>,
            req,
        });

        return NextResponse.json(club, { status: 201 });
    } catch (error: any) {
        if (error.status) return errorResponse(error.status, 'UNAUTHORIZED', error.message);
        logger.error('POST admin club create error:', { error });
        return NextResponse.json(
            { error: error.message || 'Failed to create club' },
            { status: 500 }
        );
    }
}
