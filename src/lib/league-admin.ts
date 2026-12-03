// src/lib/league-admin.ts
// Shared guard + error handling for /api/admin/league/* routes.

import { NextResponse } from 'next/server';
import { requireAuth, requireAdmin, AuthError, errorResponse } from '@/lib/rbac';
import { logAdminAction } from '@/lib/audit';
import { logger } from '@/lib/logger';

type Admin = Awaited<ReturnType<typeof requireAuth>>;

/** Run an admin-only league handler with consistent auth + error responses. */
export async function leagueAdmin(
  req: Request,
  name: string,
  fn: (admin: Admin, body: any) => Promise<Response>,
): Promise<Response> {
  try {
    const admin = await requireAuth();
    requireAdmin(admin);
    const body = req.method === 'GET' || req.method === 'DELETE' ? null : await req.json().catch(() => ({}));
    return await fn(admin, body);
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    if (error?.code === 'P2002') return errorResponse(409, 'DUPLICATE', 'That already exists (check the match number)');
    if (error?.code === 'P2025') return errorResponse(404, 'NOT_FOUND', 'Not found');
    logger.error(`${name} error`, { error });
    return errorResponse(500, 'SERVER_ERROR', 'Something went wrong');
  }
}

export function invalid(issues: { message: string }[]) {
  return errorResponse(400, 'VALIDATION_ERROR', issues[0]?.message || 'Invalid input');
}

export function audit(req: Request, adminUserId: string, action: string, entityType: string, entityId: string, after?: unknown, before?: unknown) {
  return logAdminAction({ adminUserId, action, entityType, entityId, before: before as any, after: after as any, req })
    .catch((err: unknown) => logger.error('league audit failed', { err }));
}

export const ok = (data: unknown = { ok: true }) => NextResponse.json(data);
