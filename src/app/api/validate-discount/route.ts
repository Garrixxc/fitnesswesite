import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function POST(req: NextRequest) {
    try {
        const { code, eventId, amount, userId } = await req.json();

        if (!code || !amount) {
            return NextResponse.json({ valid: false, error: 'Missing required fields' }, { status: 400 });
        }

        // Find discount code
        const discount = await prisma.discountCode.findUnique({
            where: { code: code.toUpperCase() },
            include: {
                applicableEvents: true,
                registrations: userId ? {
                    where: { userId },
                } : false,
            },
        });

        if (!discount) {
            return NextResponse.json({ valid: false, error: 'Invalid discount code' });
        }

        if (!discount.active) {
            return NextResponse.json({ valid: false, error: 'This discount code is no longer active' });
        }

        // Check validity period
        const now = new Date();
        if (now < discount.validFrom) {
            return NextResponse.json({
                valid: false,
                error: `This code will be valid from ${discount.validFrom.toLocaleDateString()}`
            });
        }

        if (now > discount.validUntil) {
            return NextResponse.json({ valid: false, error: 'This discount code has expired' });
        }

        // Check usage limit
        if (discount.usageLimit && discount.usageCount >= discount.usageLimit) {
            return NextResponse.json({ valid: false, error: 'This discount code has reached its usage limit' });
        }

        // Check per-user limit
        if (userId && discount.perUserLimit && Array.isArray(discount.registrations)) {
            if (discount.registrations.length >= discount.perUserLimit) {
                return NextResponse.json({
                    valid: false,
                    error: 'You have already used this discount code the maximum number of times'
                });
            }
        }

        // Check event applicability
        if (!discount.applicableToAllEvents && eventId) {
            const isApplicable = discount.applicableEvents.some(e => e.id === eventId);
            if (!isApplicable) {
                return NextResponse.json({
                    valid: false,
                    error: 'This discount code is not applicable to this event'
                });
            }
        }

        // Check minimum amount
        if (discount.minAmount && amount < discount.minAmount) {
            return NextResponse.json({
                valid: false,
                error: `Minimum amount ₹${discount.minAmount} required to use this code`
            });
        }

        // Calculate discount
        let discountAmount = 0;
        if (discount.type === 'PERCENTAGE') {
            discountAmount = (amount * discount.value) / 100;
            if (discount.maxDiscount) {
                discountAmount = Math.min(discountAmount, discount.maxDiscount);
            }
        } else {
            discountAmount = discount.value;
        }

        // Ensure discount doesn't exceed amount
        discountAmount = Math.min(discountAmount, amount);

        return NextResponse.json({
            valid: true,
            discountCodeId: discount.id,
            discountAmount: Math.round(discountAmount * 100) / 100, // Round to 2 decimals
            finalAmount: Math.round((amount - discountAmount) * 100) / 100,
            description: discount.description,
            code: discount.code,
        });
    } catch (error: any) {
        console.error('Validate discount error:', error);
        return NextResponse.json(
            { valid: false, error: 'Failed to validate discount code' },
            { status: 500 }
        );
    }
}
