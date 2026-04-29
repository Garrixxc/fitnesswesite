import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await auth();

        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        const discountCode = await prisma.discountCode.update({
            where: { id: params.id },
            data: {
                code: data.code?.toUpperCase(),
                description: data.description,
                type: data.type,
                value: data.value ? parseFloat(data.value) : undefined,
                applicableToAllEvents: data.applicableToAllEvents,
                minAmount: data.minAmount !== undefined ? (data.minAmount ? parseFloat(data.minAmount) : null) : undefined,
                maxDiscount: data.maxDiscount !== undefined ? (data.maxDiscount ? parseFloat(data.maxDiscount) : null) : undefined,
                usageLimit: data.usageLimit !== undefined ? (data.usageLimit ? parseInt(data.usageLimit) : null) : undefined,
                perUserLimit: data.perUserLimit !== undefined ? (data.perUserLimit ? parseInt(data.perUserLimit) : null) : undefined,
                validFrom: data.validFrom ? new Date(data.validFrom) : undefined,
                validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
                active: data.active,
            },
        });

        return NextResponse.json(discountCode);
    } catch (error: any) {
        console.error('Update discount code error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to update discount code' },
            { status: 500 }
        );
    }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await auth();

        if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await prisma.discountCode.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Delete discount code error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to delete discount code' },
            { status: 500 }
        );
    }
}
