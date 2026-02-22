import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id as string;

        const profile = await prisma.fitnessProfile.findUnique({
            where: { userId },
        });

        return NextResponse.json({ profile });
    } catch (error) {
        console.error('Error fetching fitness profile:', error);
        return NextResponse.json(
            { error: 'Failed to fetch fitness profile' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id as string;
        const body = await request.json();
        const { age, heightCm, weightKg, sex } = body;

        if (!age || !heightCm || !weightKg) {
            return NextResponse.json(
                { error: 'Age, height, and weight are required' },
                { status: 400 }
            );
        }

        const profile = await prisma.fitnessProfile.upsert({
            where: { userId },
            update: {
                age: parseInt(age),
                heightCm: parseInt(heightCm),
                weightKg: parseFloat(weightKg),
                sex: sex || null,
            },
            create: {
                userId,
                age: parseInt(age),
                heightCm: parseInt(heightCm),
                weightKg: parseFloat(weightKg),
                sex: sex || null,
            },
        });

        return NextResponse.json({ profile });
    } catch (error) {
        console.error('Error saving fitness profile:', error);
        return NextResponse.json(
            { error: 'Failed to save fitness profile' },
            { status: 500 }
        );
    }
}
