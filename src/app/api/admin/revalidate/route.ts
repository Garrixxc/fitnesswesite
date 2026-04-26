import { NextResponse } from 'next/server';
import { revalidateTag, revalidatePath } from 'next/cache';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';

/**
 * Admin-only on-demand cache buster.
 * POST /api/admin/revalidate?tag=training-plans
 * POST /api/admin/revalidate?path=/train
 *
 * Use this after seeding new content or directly editing the DB so users
 * see fresh data without waiting for the unstable_cache TTL.
 */
export async function POST(request: Request) {
    try {
        const user = await requireAuth();
        requireAdmin(user);

        const { searchParams } = new URL(request.url);
        const tag  = searchParams.get('tag');
        const path = searchParams.get('path');

        if (!tag && !path) {
            return errorResponse(400, 'MISSING_PARAM', 'Provide ?tag=<name> or ?path=<route>.');
        }

        if (tag)  revalidateTag(tag);
        if (path) revalidatePath(path);

        return NextResponse.json({ ok: true, revalidated: { tag, path } });
    } catch (e) {
        if (e instanceof AuthError) return errorResponse(e.status, e.code, e.message);
        console.error('Revalidate error:', e);
        return errorResponse(500, 'INTERNAL_ERROR', 'Failed to revalidate.');
    }
}
