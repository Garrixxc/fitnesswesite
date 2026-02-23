// src/lib/__tests__/rbac.test.ts
// Unit tests for the RBAC helpers in src/lib/rbac.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

// We mock the underlying getCurrentUser dependency
vi.mock('../auth', () => ({
    getCurrentUser: vi.fn(),
    canManageEvent: vi.fn(),
}));

import { requireAuth, requireAdmin, requirePhoneVerified, requireEventAccess, AuthError, errorResponse } from '../rbac';
import { getCurrentUser, canManageEvent } from '../auth';

// ─── requireAuth ────────────────────────────────────────────────────────────
describe('requireAuth', () => {
    it('returns the user when authenticated', async () => {
        const mockUser = { id: 'u1', email: 'a@test.com', role: 'USER', phoneVerified: false };
        (getCurrentUser as any).mockResolvedValue(mockUser);
        const user = await requireAuth();
        expect(user).toBe(mockUser);
    });

    it('throws AuthError(401) when not authenticated', async () => {
        (getCurrentUser as any).mockResolvedValue(null);
        await expect(requireAuth()).rejects.toThrow(AuthError);
        await expect(requireAuth()).rejects.toMatchObject({ status: 401, code: 'UNAUTHENTICATED' });
    });
});

// ─── requireAdmin ────────────────────────────────────────────────────────────
describe('requireAdmin', () => {
    it('does not throw for ADMIN role', () => {
        const admin = { id: 'u1', email: 'a@test.com', role: 'ADMIN', phoneVerified: true };
        expect(() => requireAdmin(admin as any)).not.toThrow();
    });

    it('throws AuthError(403) for USER role', () => {
        const user = { id: 'u2', email: 'b@test.com', role: 'USER', phoneVerified: true };
        expect(() => requireAdmin(user as any)).toThrow(AuthError);
        try {
            requireAdmin(user as any);
        } catch (e: any) {
            expect(e.status).toBe(403);
            expect(e.code).toBe('FORBIDDEN');
        }
    });

    it('throws AuthError(403) for ORGANIZER role', () => {
        const organizer = { id: 'u3', email: 'c@test.com', role: 'ORGANIZER', phoneVerified: true };
        expect(() => requireAdmin(organizer as any)).toThrow(AuthError);
    });
});

// ─── requirePhoneVerified ────────────────────────────────────────────────────
describe('requirePhoneVerified', () => {
    it('does not throw when phoneVerified is true', () => {
        const user = { id: 'u1', role: 'ADMIN', phoneVerified: true };
        expect(() => requirePhoneVerified(user as any)).not.toThrow();
    });

    it('throws AuthError(403) when phoneVerified is false', () => {
        const user = { id: 'u1', role: 'ADMIN', phoneVerified: false };
        expect(() => requirePhoneVerified(user as any)).toThrow(AuthError);
        try {
            requirePhoneVerified(user as any);
        } catch (e: any) {
            expect(e.status).toBe(403);
            expect(e.code).toBe('PHONE_VERIFICATION_REQUIRED');
        }
    });
});

// ─── requireEventAccess ─────────────────────────────────────────────────────
describe('requireEventAccess', () => {
    beforeEach(() => {
        (canManageEvent as any).mockReset();
    });

    it('does not throw when canManageEvent returns true', () => {
        (canManageEvent as any).mockReturnValue(true);
        const user = { id: 'u1', role: 'ORGANIZER', phoneVerified: true };
        expect(() => requireEventAccess(user as any, { organizerId: 'u1' })).not.toThrow();
    });

    it('throws AuthError(403) when canManageEvent returns false', () => {
        (canManageEvent as any).mockReturnValue(false);
        const user = { id: 'u2', role: 'USER', phoneVerified: true };
        expect(() => requireEventAccess(user as any, { organizerId: 'u1' })).toThrow(AuthError);
        try {
            requireEventAccess(user as any, { organizerId: 'u1' });
        } catch (e: any) {
            expect(e.status).toBe(403);
        }
    });
});

// ─── errorResponse ───────────────────────────────────────────────────────────
describe('errorResponse', () => {
    it('returns a Response with the correct status and JSON body', async () => {
        const res = errorResponse(404, 'NOT_FOUND', 'Event not found');
        expect(res.status).toBe(404);
        const body = await res.json();
        expect(body.error.code).toBe('NOT_FOUND');
        expect(body.error.message).toBe('Event not found');
    });

    it('includes details when provided', async () => {
        const res = errorResponse(400, 'VALIDATION_ERROR', 'Bad input', { field: 'title' });
        const body = await res.json();
        expect(body.error.details).toEqual({ field: 'title' });
    });
});
