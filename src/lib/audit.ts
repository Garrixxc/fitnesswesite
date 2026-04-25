// src/lib/audit.ts
// Admin audit logging helper.
// Writes structured logs to the AdminAuditLog table for every admin mutation.
// Sensitive fields (email, phone, etc.) are automatically redacted from
// beforeJson and afterJson snapshots.

import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';

/** Fields that must be redacted in audit log snapshots. */
const REDACTED_FIELDS = new Set([
    'email',
    'phone',
    'phoneE164',
    'passwordHash',
    'otpHash',
    'token',
    'verificationToken',
]);

const REDACTED = '[REDACTED]';

/** Remove sensitive fields from an object snapshot (shallow). */
function redactSnapshot(obj: Record<string, unknown> | null | undefined): Record<string, unknown> | null {
    if (!obj) return null;
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
        result[k] = REDACTED_FIELDS.has(k) ? REDACTED : v;
    }
    return result;
}

export interface AuditLogOptions {
    adminUserId: string;
    action: string;        // e.g. "event.create", "event.update", "event.delete"
    entityType: string;    // e.g. "Event", "Club", "Expert"
    entityId: string;
    before?: Record<string, unknown> | null;
    after?: Record<string, unknown> | null;
    req?: Request | { headers: Headers };
}

/**
 * Write an admin audit log entry.
 * This is fire-and-forget: failures are logged but never propagate to the caller.
 */
export async function logAdminAction(opts: AuditLogOptions): Promise<void> {
    const { adminUserId, action, entityType, entityId, before, after, req } = opts;

    const ip = req
        ? (req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1')
        : undefined;
    const userAgent = req ? (req.headers.get('user-agent') ?? undefined) : undefined;

    try {
        await prisma.adminAuditLog.create({
            data: {
                adminUserId,
                action,
                entityType,
                entityId,
                beforeJson: (before ? redactSnapshot(before) : undefined) as any,
                afterJson: (after ? redactSnapshot(after) : undefined) as any,
                ip,
                userAgent,
            },
        });
    } catch (err) {
        // Audit log failures must not break the main flow
        logger.error('[audit] Failed to write audit log', { action, entityType, entityId, err });
    }
}

// ─── Bulk audit logging ───────────────────────────────────────────────────────

export interface BulkAuditLogOptions {
    adminUserId: string;
    action: string;        // e.g. "event.bulk_publish", "event.bulk_delete"
    entityType: string;    // "Event"
    targetIds: string[];
    metadata?: Record<string, unknown>;  // skipped reasons, request body, etc.
    req?: Request | { headers: Headers };
}

/**
 * Write a single audit log row for a bulk admin action.
 * Stores all targetIds and metadata in the afterJson field.
 * Fire-and-forget: failures are logged but never propagate.
 */
export async function logBulkAdminAction(opts: BulkAuditLogOptions): Promise<void> {
    const { adminUserId, action, entityType, targetIds, metadata, req } = opts;

    const ip = req
        ? (req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1')
        : undefined;
    const userAgent = req ? (req.headers.get('user-agent') ?? undefined) : undefined;

    try {
        await prisma.adminAuditLog.create({
            data: {
                adminUserId,
                action,
                entityType,
                entityId: 'bulk',
                afterJson: { targetIds, ...metadata } as any,
                ip,
                userAgent,
            },
        });
    } catch (err) {
        logger.error('[audit] Failed to write bulk audit log', { action, entityType, targetIds: targetIds.length, err });
    }
}

