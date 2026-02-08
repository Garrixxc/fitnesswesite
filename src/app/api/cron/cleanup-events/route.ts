import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Cleanup expired events based on registration deadline or end date
 * 
 * Deletion Logic:
 * 1. If registrationDeadline is set → delete after this date
 * 2. Else if endDate is set → delete after this date
 * 3. Else (neither set) → keep event indefinitely
 * 
 * Protected by CRON_SECRET environment variable
 * Can be triggered by Vercel Cron or external cron service
 */
export async function GET(req: NextRequest) {
    try {
        // Verify authorization
        const authHeader = req.headers.get('authorization');
        const cronSecret = process.env.CRON_SECRET;

        if (!cronSecret) {
            console.error('CRON_SECRET not configured');
            return NextResponse.json(
                { error: 'Cron job not configured' },
                { status: 500 }
            );
        }

        if (authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const now = new Date();
        const dryRun = req.nextUrl.searchParams.get('dryRun') === 'true';

        // Find events to delete
        const eventsToDelete = await prisma.event.findMany({
            where: {
                OR: [
                    // Has registration deadline that has passed
                    {
                        registrationDeadline: {
                            not: null,
                            lt: now,
                        },
                    },
                    // No registration deadline but has end date that has passed
                    {
                        AND: [
                            { registrationDeadline: null },
                            {
                                endDate: {
                                    not: null,
                                    lt: now,
                                },
                            },
                        ],
                    },
                ],
            },
            select: {
                id: true,
                title: true,
                slug: true,
                registrationDeadline: true,
                endDate: true,
                _count: {
                    select: {
                        registrations: true,
                        registrationTypes: true,
                        discountCodes: true,
                    },
                },
            },
        });

        if (dryRun) {
            return NextResponse.json({
                success: true,
                dryRun: true,
                message: 'Dry run - no events deleted',
                eventsToDelete: eventsToDelete.map((e) => ({
                    id: e.id,
                    title: e.title,
                    slug: e.slug,
                    registrationDeadline: e.registrationDeadline,
                    endDate: e.endDate,
                    relatedRecords: e._count,
                })),
                count: eventsToDelete.length,
            });
        }

        // Delete events (cascade will handle related records via Prisma)
        const eventIds = eventsToDelete.map((e) => e.id);

        if (eventIds.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No expired events to delete',
                deletedCount: 0,
            });
        }

        // Perform deletion
        const deleteResult = await prisma.event.deleteMany({
            where: {
                id: { in: eventIds },
            },
        });

        console.log(`Deleted ${deleteResult.count} expired events:`, eventsToDelete.map(e => e.title));

        return NextResponse.json({
            success: true,
            message: `Successfully deleted ${deleteResult.count} expired events`,
            deletedCount: deleteResult.count,
            deletedEvents: eventsToDelete.map((e) => ({
                id: e.id,
                title: e.title,
                slug: e.slug,
                registrationDeadline: e.registrationDeadline,
                endDate: e.endDate,
            })),
        });
    } catch (error: any) {
        console.error('Event cleanup error:', error);
        return NextResponse.json(
            {
                success: false,
                error: error.message || 'Failed to cleanup events',
            },
            { status: 500 }
        );
    }
}
