// src/lib/rbac.ts
// Role-based access control helpers
import { getCurrentUser, canManageEvent, type SessionUser } from "./auth";

export { canManageEvent };
export type { SessionUser };

/** Get authenticated user or throw 401 */
export async function requireAuth(): Promise<NonNullable<SessionUser>> {
    const user = await getCurrentUser();
    if (!user) {
        throw new AuthError(401, "UNAUTHENTICATED", "You must be signed in");
    }
    return user;
}

/** Throw 403 if user is not ADMIN */
export function requireAdmin(user: NonNullable<SessionUser>): void {
    if (user.role !== "ADMIN") {
        throw new AuthError(403, "FORBIDDEN", "Admin access required");
    }
}

/** Throw 403 if user is not phone-verified */
export function requirePhoneVerified(user: NonNullable<SessionUser>): void {
    if (!user.phoneVerified) {
        throw new AuthError(403, "PHONE_VERIFICATION_REQUIRED", "Phone verification required to perform this action");
    }
}

/** Throw 403 if user cannot manage the given event */
export function requireEventAccess(
    user: NonNullable<SessionUser>,
    event: { organizerId: string | null | undefined }
): void {
    if (!canManageEvent(user, event.organizerId)) {
        throw new AuthError(403, "FORBIDDEN", "You don't have permission to manage this event");
    }
}

/** Structured error for auth/authz failures */
export class AuthError extends Error {
    constructor(
        public status: number,
        public code: string,
        message: string
    ) {
        super(message);
        this.name = "AuthError";
    }
}

/** Build consistent JSON error response */
export function errorResponse(
    status: number,
    code: string,
    message: string,
    details?: unknown
) {
    return Response.json(
        { error: { code, message, ...(details ? { details } : {}) } },
        { status }
    );
}
