import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, errorResponse, AuthError } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';
import { logger } from '@/lib/logger';

// GET - List all experts (with pagination)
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
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('GET admin experts list error:', { error });
        return NextResponse.json(
            { error: error.message || 'Failed to fetch experts' },
            { status: 500 }
        );
    }
}

// POST - Create new expert
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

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

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'expert.create',
            entityType: 'Expert',
            entityId: expert.id,
            after: expert as unknown as Record<string, unknown>,
            req,
        });

        return NextResponse.json(expert, { status: 201 });
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('POST admin expert create error:', { error });
        return NextResponse.json(
            { error: error.message || 'Failed to create expert' },
            { status: 500 }
        );
    }
}
