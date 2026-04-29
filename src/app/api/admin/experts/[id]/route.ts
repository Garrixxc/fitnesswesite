import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, errorResponse, AuthError } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';
import { logger } from '@/lib/logger';

// GET - Get single expert
export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const expert = await prisma.expert.findUnique({
            where: { id: params.id },
        });

        if (!expert) {
            return NextResponse.json({ error: 'Expert not found' }, { status: 404 });
        }

        return NextResponse.json(expert);
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('GET admin expert error:', { expertId: params.id, error });
        return NextResponse.json(
            { error: error.message || 'Failed to fetch expert' },
            { status: 500 }
        );
    }
}

// PUT - Update expert
export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const existingExpert = await prisma.expert.findUnique({
            where: { id: params.id },
        });

        if (!existingExpert) {
            return NextResponse.json({ error: 'Expert not found' }, { status: 404 });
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

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'expert.update',
            entityType: 'Expert',
            entityId: params.id,
            before: existingExpert as unknown as Record<string, unknown>,
            after: expert as unknown as Record<string, unknown>,
            req,
        });

        return NextResponse.json(expert);
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('PUT admin expert error:', { expertId: params.id, error });
        return NextResponse.json(
            { error: error.message || 'Failed to update expert' },
            { status: 500 }
        );
    }
}

// DELETE - Delete expert
export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const expert = await prisma.expert.delete({
            where: { id: params.id },
        });

        // Audit log
        void logAdminAction({
            adminUserId: user.id,
            action: 'expert.delete',
            entityType: 'Expert',
            entityId: params.id,
            before: expert as unknown as Record<string, unknown>,
            req,
        });

        return NextResponse.json({ message: 'Expert deleted successfully' });
    } catch (error: any) {
        if (error instanceof AuthError) {
            return errorResponse(error.status, error.code, error.message);
        }
        logger.error('DELETE admin expert error:', { expertId: params.id, error });
        return NextResponse.json(
            { error: error.message || 'Failed to delete expert' },
            { status: 500 }
        );
    }
}
