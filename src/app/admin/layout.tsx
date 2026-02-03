import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    // Check if user is logged in
    if (!session?.user) {
        redirect('/signin?callbackUrl=/admin');
    }

    // Check admin access
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin = session.user.email === adminEmail;

    if (!isAdmin) {
        redirect('/');
    }

    return (
        <div className="min-h-screen bg-[#0F111A]">
            {/* Sidebar */}
            <AdminSidebar />

            {/* Main Content */}
            <main className="pl-64">
                <div className="min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
}
