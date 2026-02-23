import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, errorResponse } from '@/lib/rbac';
import { UpdateClubSchema } from '@/lib/validators/club';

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
        const user = await requireAuth();
        requireAdmin(user);

        const club = await prisma.club.findUnique({
            where: { id: params.id },
        });

        if (!club) {
            return errorResponse(404, 'NOT_FOUND', 'Club not found');
        }

        return NextResponse.json(club);
    } catch (error: any) {
        if (error.status) return errorResponse(error.status, 'UNAUTHORIZED', error.message);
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
        const user = await requireAuth();
        requireAdmin(user);

        const existingClub = await prisma.club.findUnique({
            where: { id: params.id },
        });

        if (!existingClub) {
            return errorResponse(404, 'NOT_FOUND', 'Club not found');
        }

        const body = await req.json();
        const parsed = UpdateClubSchema.safeParse(body);

        if (!parsed.success) {
            return errorResponse(400, 'VALIDATION_ERROR', 'Invalid club data', parsed.error.flatten());
        }

        const data = parsed.data;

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
                ...data,
                slug,
                sourceUrls: data.sourceUrls !== undefined ? (data.sourceUrls || []) : undefined,
            },
        });

        return NextResponse.json(club);
    } catch (error: any) {
        if (error.status) return errorResponse(error.status, 'UNAUTHORIZED', error.message);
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
        const user = await requireAuth();
        requireAdmin(user);

        await prisma.club.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: 'Club deleted successfully' });
    } catch (error: any) {
        if (error.status) return errorResponse(error.status, 'UNAUTHORIZED', error.message);
        console.error('DELETE club error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete club' },
            { status: 500 }
        );
    }
}
