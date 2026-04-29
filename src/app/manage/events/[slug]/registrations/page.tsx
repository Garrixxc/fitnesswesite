import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { ManageHeader } from '@/components/manage/ManageHeader';
import { ExportCSVButton } from '@/components/manage/ExportCSVButton';
import { notFound } from 'next/navigation';
import { Search, Users } from 'lucide-react';
import Link from 'next/link';

export default async function EventRegistrationsPage(
    props: {
        params: Promise<{ slug: string }>;
    }
) {
    const params = await props.params;
    const session = await auth();

    const user = await prisma.user.findUnique({
        where: { email: session!.user!.email! },
    });

    const event = await prisma.event.findUnique({
        where: { slug: params.slug },
        include: {
            registrations: {
                include: {
                    registrationOption: true,
                    payment: true,
                },
                orderBy: { createdAt: 'desc' },
            },
        },
    });

    if (!event || event.organizerId !== user!.id) {
        notFound();
    }

    const registrations = event.registrations;

    return (
        <>
            <ManageHeader
                title="Registrations"
                description={`${event.title}`}
                showBack
                backHref="/manage/events"
            >
                <ExportCSVButton
                    data={registrations}
                    filename={`registrations-${event.slug}`}
                />
            </ManageHeader>

            <div className="p-8">
                <div className="bg-white rounded-2xl border border-charcoal/10 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-charcoal/10 bg-light-grey/20 flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/40" />
                            <input
                                type="text"
                                placeholder="Search by name, email, bib..."
                                className="w-full bg-white border border-charcoal/10 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-charcoal/60 px-2">
                                {registrations.length} total participants
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-light-grey/40 text-xs font-bold uppercase tracking-wider text-charcoal/50">
                                    <th className="px-6 py-4">Participant</th>
                                    <th className="px-6 py-4">Contact</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Bib #</th>
                                    <th className="px-6 py-4">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-charcoal/5 text-sm">
                                {registrations.map((reg) => (
                                    <tr key={reg.id} className="hover:bg-light-grey/20 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-charcoal">{reg.name}</p>
                                            <p className="text-xs text-charcoal/50 uppercase font-semibold">{reg.gender || 'N/A'}, {reg.age || 'N/A'} yrs</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-charcoal font-medium">{reg.email}</p>
                                            <p className="text-xs text-charcoal/50">{reg.phone}</p>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-charcoal/70">
                                            {reg.registrationOption?.name || 'Standard'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${reg.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' :
                                                    reg.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {reg.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-mono font-bold text-charcoal">
                                            {reg.bibNumber || '—'}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-charcoal">
                                            {reg.payment?.amount ? `₹${reg.payment.amount}` : 'Free'}
                                        </td>
                                    </tr>
                                ))}
                                {registrations.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center">
                                            <Users className="h-12 w-12 text-charcoal/10 mx-auto mb-3" />
                                            <p className="text-charcoal/40 font-bold uppercase tracking-widest text-xs">No registrations found</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
