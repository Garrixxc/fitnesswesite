import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    try {
        const { slug } = params;

        const preferences = await prisma.userPreferences.findUnique({
            where: { publicProfileSlug: slug },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                    },
                },
            },
        });

        if (!preferences || !preferences.isPublic) {
            return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
        }

        // Return only public data (no email)
        return NextResponse.json({
            athleteCard: {
                displayName: preferences.displayName || preferences.user.name,
                homeCity: preferences.homeCity,
                sports: preferences.sports,
                goal: preferences.goal,
                mantra: preferences.mantra,
                image: preferences.user.image,
            },
        });
    } catch (e: any) {
        console.error('GET /api/profile/[slug] error:', e);
        return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
    }
}
