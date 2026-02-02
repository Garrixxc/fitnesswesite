import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        const discountCode = await prisma.discountCode.create({
            data: {
                code: data.code.toUpperCase(),
                description: data.description || null,
                type: data.type,
                value: parseFloat(data.value),
                applicableToAllEvents: data.applicableToAllEvents ?? true,
                minAmount: data.minAmount ? parseFloat(data.minAmount) : null,
                maxDiscount: data.maxDiscount ? parseFloat(data.maxDiscount) : null,
                usageLimit: data.usageLimit ? parseInt(data.usageLimit) : null,
                perUserLimit: data.perUserLimit ? parseInt(data.perUserLimit) : null,
                validFrom: new Date(data.validFrom),
                validUntil: new Date(data.validUntil),
                active: data.active ?? true,
                createdBy: session.user.email,
            },
        });

        return NextResponse.json(discountCode);
    } catch (error: any) {
        console.error('Create discount code error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to create discount code' },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const discountCodes = await prisma.discountCode.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { registrations: true },
                },
            },
        });

        return NextResponse.json(discountCodes);
    } catch (error: any) {
        console.error('Get discount codes error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to fetch discount codes' },
            { status: 500 }
        );
    }
}
