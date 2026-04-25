import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logBulkAdminAction } from '@/lib/audit';
import { SCRAPER_CONFIG } from '@/lib/scrapers/config';
import { validateBulkPublishable } from '@/lib/validators/event';

export const dynamic = 'force-dynamic';

const MAX_BATCH_SIZE = 100;

// Scrapers eligible for auto-publish
const AUTO_PUBLISH_SCRAPERS = Object.entries(SCRAPER_CONFIG)
    .filter(([, cfg]) => cfg.autoPublishEligible)
    .map(([key]) => key);

/** Extract scraper name from sourceId like "indiarunning:some-slug" */
function scraperFromSourceId(sourceId: string | null): string | null {
    if (!sourceId) return null;
    const colonIdx = sourceId.indexOf(':');
    return colonIdx > 0 ? sourceId.substring(0, colonIdx) : null;
}

/**
 * Smart publish criteria (on top of the standard validation gate):
 * - source = 'scraped' AND scraper is in the autoPublishEligible list
 * - startDate between 14 and 365 days out
 * - coverImage hosted on our S3 (URL contains 'fitnesshub-uploads')
 */
function isSmartPublishEligible(event: {
    source: string;
    sourceId: string | null;
    startDate: Date | string;
    coverImage: string | null;
}): { ok: true } | { ok: false; reason: string } {
    if (event.source !== 'scraped') {
        return { ok: false, reason: 'Not a scraped event' };
    }

    const scraper = scraperFromSourceId(event.sourceId);
    if (!scraper || !AUTO_PUBLISH_SCRAPERS.includes(scraper)) {
        return { ok: false, reason: `Scraper "${scraper ?? 'unknown'}" is not auto-publish eligible` };
    }

    const now = Date.now();
    const startMs = new Date(event.startDate).getTime();
    const daysOut = (startMs - now) / (1000 * 60 * 60 * 24);

    if (daysOut < 14) {
        return { ok: false, reason: 'Start date is less than 14 days out' };
    }
    if (daysOut > 365) {
        return { ok: false, reason: 'Start date is more than 365 days out' };
    }

    if (!event.coverImage || !event.coverImage.includes('fitnesshub-uploads')) {
        return { ok: false, reason: 'Cover image not hosted on S3' };
    }

    return { ok: true };
}

/**
 * GET /api/admin/events/bulk/smart-publish
 * Preview: returns eligible events without modifying anything.
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const candidates = await prisma.event.findMany({
            where: {
                status: 'DRAFT',
                source: 'scraped',
                deletedAt: null,
            },
            select: {
                id: true,
                title: true,
                status: true,
                source: true,
                sourceId: true,
                coverImage: true,
                startDate: true,
                city: true,
                registrationMode: true,
                externalRegistrationUrl: true,
                _count: { select: { registrationTypes: true } },
            },
        });

        const eligible: Array<{ id: string; title: string; startDate: Date }> = [];

        for (const event of candidates) {
            const smartResult = isSmartPublishEligible(event);
            if (!smartResult.ok) continue;

            const publishResult = validateBulkPublishable(event);
            if (!publishResult.ok) continue;

            eligible.push({ id: event.id, title: event.title, startDate: event.startDate });
        }

        return NextResponse.json({ eligible, count: eligible.length });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('GET /api/admin/events/bulk/smart-publish error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to preview smart publish');
    }
}

/**
 * POST /api/admin/events/bulk/smart-publish
 * Execute smart publish on all eligible events.
 */
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const candidates = await prisma.event.findMany({
            where: {
                status: 'DRAFT',
                source: 'scraped',
                deletedAt: null,
            },
            select: {
                id: true,
                title: true,
                status: true,
                source: true,
                sourceId: true,
                coverImage: true,
                startDate: true,
                city: true,
                registrationMode: true,
                externalRegistrationUrl: true,
                _count: { select: { registrationTypes: true } },
            },
        });

        const succeeded: string[] = [];
        const skipped: Array<{ id: string; title: string; reason: string }> = [];

        for (const event of candidates) {
            const smartResult = isSmartPublishEligible(event);
            if (!smartResult.ok) {
                skipped.push({ id: event.id, title: event.title, reason: smartResult.reason });
                continue;
            }

            const publishResult = validateBulkPublishable(event);
            if (!publishResult.ok) {
                skipped.push({ id: event.id, title: event.title, reason: publishResult.reason });
                continue;
            }

            succeeded.push(event.id);
        }

        if (succeeded.length > MAX_BATCH_SIZE) {
            return errorResponse(
                400,
                'BATCH_TOO_LARGE',
                `${succeeded.length} events eligible — exceeds the ${MAX_BATCH_SIZE} batch cap. Please filter first.`
            );
        }

        if (succeeded.length > 0) {
            await prisma.$transaction(
                succeeded.map(id =>
                    prisma.event.update({
                        where: { id },
                        data: { status: 'PUBLISHED', updatedById: user.id },
                    })
                )
            );
        }

        void logBulkAdminAction({
            adminUserId: user.id,
            action: 'event.smart_publish',
            entityType: 'Event',
            targetIds: succeeded,
            metadata: {
                eligibleScrapers: AUTO_PUBLISH_SCRAPERS,
                candidatesCount: candidates.length,
                skippedCount: skipped.length,
            },
            req,
        });

        return NextResponse.json({ succeeded, skipped, count: succeeded.length });
    } catch (e: unknown) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('POST /api/admin/events/bulk/smart-publish error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to smart publish');
    }
}
