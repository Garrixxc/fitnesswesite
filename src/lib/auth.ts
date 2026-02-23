// src/lib/auth.ts
// Centralised auth helpers — uses real NextAuth session
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type SessionUser = {
  id: string;
  email: string;
  role: "USER" | "ORGANIZER" | "ADMIN";
  phoneVerified: boolean;
} | null;

/**
 * Get the current authenticated user from the NextAuth session.
 * Works in Server Components, Route Handlers, and Server Actions.
 */
export async function getCurrentUser(): Promise<SessionUser> {
  // ── E2E TEST BYPASS ──────────────────────────────────────────────
  // Allow Playwright to bypass real auth during local E2E tests.
  // Requires NEXT_PUBLIC_E2E_TEST_MODE=true.
  if (process.env.NEXT_PUBLIC_E2E_TEST_MODE === "true") {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const testEmail = cookieStore.get("e2e-test-user")?.value;

    if (testEmail) {
      const user = await prisma.user.findUnique({
        where: { email: testEmail },
        select: { id: true, email: true, role: true, phoneVerified: true }
      });
      if (user) {
        return {
          id: user.id,
          email: user.email,
          role: user.role as "USER" | "ORGANIZER" | "ADMIN",
          phoneVerified: user.phoneVerified
        };
      }
    }
  }
  // ────────────────────────────────────────────────────────────────

  const session = await auth();
  if (!session?.user) return null;

  const user = session.user;
  const id = user.id ?? null;
  const email = user.email ?? null;
  const role = (user.role as "USER" | "ORGANIZER" | "ADMIN") ?? "USER";
  const phoneVerified = (user as any).phoneVerified === true;

  if (!id || !email) return null;

  return { id, email, role, phoneVerified };
}

/** Common guard: only ADMIN or the event organizer can manage */
export function canManageEvent(
  user: SessionUser,
  organizerId: string | null | undefined
): boolean {
  if (!user) return false;
  if (user.role === "ADMIN") return true;
  if (!organizerId) return false;
  return user.id === organizerId;
}
