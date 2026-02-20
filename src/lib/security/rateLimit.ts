import { prisma } from "@/lib/prisma";

export interface RateLimitOptions {
    key: string;
    limit: number;
    windowSeconds: number;
}

/**
 * Database-backed rate limiter for serverless environments.
 * @returns { success: boolean; remaining: number; reset: Date }
 */
export async function rateLimit(options: RateLimitOptions) {
    const { key, limit, windowSeconds } = options;
    const now = new Date();

    // Find or create the rate limit record
    const record = await prisma.rateLimit.findUnique({
        where: { key },
    });

    if (!record || record.expiresAt < now) {
        // New or expired: Reset/Initialize
        const expiresAt = new Date(now.getTime() + windowSeconds * 1000);
        const updated = await prisma.rateLimit.upsert({
            where: { key },
            update: {
                count: 1,
                expiresAt,
            },
            create: {
                key,
                count: 1,
                expiresAt,
            },
        });

        return {
            success: true,
            remaining: limit - 1,
            reset: expiresAt,
        };
    }

    if (record.count >= limit) {
        // Rate limit exceeded
        return {
            success: false,
            remaining: 0,
            reset: record.expiresAt,
        };
    }

    // Increment count
    const updated = await prisma.rateLimit.update({
        where: { key },
        data: {
            count: { increment: 1 },
        },
    });

    return {
        success: true,
        remaining: limit - updated.count,
        reset: updated.expiresAt,
    };
}

/**
 * Utility to get IP from request headers in Next.js
 */
export function getIp(req: Request) {
    return req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
}
