import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminMobileNav } from '@/components/admin/AdminMobileNav';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/signin?callbackUrl=/admin');
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const isAdmin = session.user.email === adminEmail;

  if (!isAdmin) {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-light-grey">
      <AdminSidebar />

      {/* Mobile header - only visible on mobile */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-charcoal/10 bg-white px-4 py-3 md:hidden">
        <h1 className="font-heading text-lg font-bold text-charcoal">Admin Panel</h1>
        <AdminMobileNav />
      </div>

      <main className="md:pl-64">
        <div className="min-h-screen">{children}</div>
      </main>
    </div>
  );
}
