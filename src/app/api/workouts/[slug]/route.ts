import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_request: Request, props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    try {
        const { slug } = params;

        const program = await prisma.workoutProgram.findUnique({
            where: { slug, isPublished: true },
            include: {
                steps: {
                    orderBy: { order: 'asc' },
                },
            },
        });

        if (!program) {
            return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
        }

        return NextResponse.json({ program }, { status: 200 });
    } catch (error) {
        console.error('Error fetching workout program:', error);
        return NextResponse.json(
            { error: 'Failed to fetch workout program' },
            { status: 500 }
        );
    }
}
