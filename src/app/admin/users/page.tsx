import { prisma } from '@/lib/prisma';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { User, Shield, ShieldCheck, UserMinus, UserCheck, Eye, Download } from 'lucide-react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';
import { AdminSearchInput } from './_components/AdminSearchInput';

export default async function AdminUsersPage(
    props: {
        searchParams: Promise<{ q?: string }>
    }
) {
    const searchParams = await props.searchParams;
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') {
        redirect('/');
    }

    const query = searchParams.q?.toLowerCase() || '';

    const users = await prisma.user.findMany({
        where: query ? {
            OR: [
                { name: { contains: query, mode: 'insensitive' } },
                { email: { contains: query, mode: 'insensitive' } },
            ]
        } : {},
        orderBy: { createdAt: 'desc' },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
        }
    });

    async function toggleUserStatus(userId: string, currentStatus: boolean) {
        'use server';
        await prisma.user.update({
            where: { id: userId },
            data: { isActive: !currentStatus }
        });
        revalidatePath('/admin/users');
    }

    return (
        <>
            <AdminHeader
                title="User Management"
                description="Manage permissions and account status"
            />

            <div className="p-8 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <AdminSearchInput defaultValue={query} />
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <a
                            href="/api/admin/users/export"
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-charcoal/10 rounded-xl text-sm font-bold text-charcoal shadow-sm hover:bg-light-grey transition-all"
                        >
                            <Download className="h-4 w-4" />
                            Export Users
                        </a>
                        <div className="text-sm text-charcoal/50 whitespace-nowrap">
                            Total {users.length} users
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-charcoal/10 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-light-grey/40 text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Joined</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-charcoal/5 text-sm">
                                {users.map((user) => (
                                    <tr key={user.id} className="hover:bg-light-grey/20 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-charcoal/5 flex items-center justify-center">
                                                    <User className="h-5 w-5 text-charcoal/40" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-charcoal">{user.name || 'Anonymous'}</p>
                                                    <p className="text-xs text-charcoal/50">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5 font-bold text-xs uppercase">
                                                {user.role === 'ADMIN' ? (
                                                    <span className="flex items-center gap-1 text-primary">
                                                        <ShieldCheck className="h-3.5 w-3.5" />
                                                        Admin
                                                    </span>
                                                ) : user.role === 'ORGANIZER' ? (
                                                    <span className="flex items-center gap-1 text-blue-600">
                                                        <Shield className="h-3.5 w-3.5" />
                                                        Organizer
                                                    </span>
                                                ) : (
                                                    <span className="text-charcoal/40">User</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {user.isActive ? 'Active' : 'Deactivated'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-charcoal/60">
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/admin/users/${user.id}`}
                                                    className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg text-charcoal hover:bg-light-grey transition-all"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    View Profile
                                                </Link>
                                                {user.email !== session.user.email && (
                                                    <form action={async () => {
                                                        'use server';
                                                        await prisma.user.update({
                                                            where: { id: user.id },
                                                            data: { isActive: !user.isActive }
                                                        });
                                                        revalidatePath('/admin/users');
                                                    }}>
                                                        <button
                                                            className={`inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${user.isActive
                                                                ? 'text-red-700 hover:bg-red-50'
                                                                : 'text-emerald-700 hover:bg-emerald-50'
                                                                }`}
                                                        >
                                                            {user.isActive ? (
                                                                <>
                                                                    <UserMinus className="h-3.5 w-3.5" />
                                                                    Deactivate
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <UserCheck className="h-3.5 w-3.5" />
                                                                    Activate
                                                                </>
                                                            )}
                                                        </button>
                                                    </form>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
