// src/lib/admin-page.ts
// Guard for server-component admin pages.
//
// src/app/admin/layout.tsx redirects non-admins, but Next.js renders layouts and pages
// in parallel, so a page that queries the database would still stream its data in the
// same response. Call this at the top of every admin page before fetching anything.

import { notFound } from 'next/navigation';
import { auth } from '@/auth';

/** Same rule as the admin layout: the signed-in email must match ADMIN_EMAIL. */
export async function requireAdminPage(): Promise<void> {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail || !session?.user?.email || session.user.email !== adminEmail) {
    notFound();
  }
}
