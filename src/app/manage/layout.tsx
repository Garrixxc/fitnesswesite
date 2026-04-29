import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ManageSidebar } from '@/components/manage/ManageSidebar';
import { AdminMobileNav } from '@/components/admin/AdminMobileNav';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function ManageLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user?.email) {
        redirect('/signin?callbackUrl=/manage');
    }

    // Check if user is active and has ORGANIZER or ADMIN role
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
        redirect('/');
    }

    // Allow organizers and admins to manage events
    const isOrganizer = user.role === 'ORGANIZER' || user.role === 'ADMIN';

    if (!isOrganizer) {
        // If they aren't an organizer, but tried to access /manage, we could redirect to profile
        redirect('/profile');
    }

    return (
        <div className="min-h-screen bg-light-grey-alt">
            <ManageSidebar />

            {/* Mobile header */}
            <div className="sticky top-0 z-40 flex items-center justify-between border-b border-charcoal/10 bg-white px-4 py-3 md:hidden">
                <h1 className="font-heading text-lg font-bold text-charcoal">Organizer Hub</h1>
                <AdminMobileNav />
            </div>

            <main className="md:pl-64">
                <div className="min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
}
