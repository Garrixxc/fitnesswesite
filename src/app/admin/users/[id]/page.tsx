import { prisma } from '@/lib/prisma';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
    User as UserIcon,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Activity,
    Heart,
    AlertTriangle,
    Award,
    Backpack,
    Shield,
    FileText,
    ArrowLeft
} from 'lucide-react';
import { auth } from '@/auth';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';

export default async function UserDetailPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') {
        redirect('/');
    }

    const user = await prisma.user.findUnique({
        where: { id: params.id },
        include: {
            preferences: true,
            _count: {
                select: {
                    registrations: true,
                    organized: true,
                }
            }
        }
    });

    if (!user) {
        notFound();
    }

    return (
        <>
            <AdminHeader
                title="User Profile"
                description={`Detailed information for ${user.name || user.email}`}
            />

            <div className="p-8 space-y-8 max-w-5xl mx-auto">
                <Link
                    href="/admin/users"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal/60 hover:text-charcoal transition-colors mb-4"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Users
                </Link>

                <div className="grid gap-8 lg:grid-cols-3">
                    {/* Primary Info & Stats */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-2xl border border-charcoal/10 p-6 shadow-sm text-center">
                            <div className="h-24 w-24 rounded-full bg-charcoal/5 flex items-center justify-center mx-auto mb-4">
                                <UserIcon className="h-12 w-12 text-charcoal/20" />
                            </div>
                            <h2 className="text-xl font-bold text-charcoal">{user.name || 'Anonymous'}</h2>
                            <p className="text-sm text-charcoal/50 mb-6">{user.email}</p>

                            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-charcoal/5">
                                <div>
                                    <p className="text-2xl font-bold text-charcoal">{user._count.registrations}</p>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal/40">Registrations</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-charcoal">{user._count.organized}</p>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal/40">Organized</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-charcoal/10 p-6 shadow-sm space-y-4">
                            <h3 className="font-bold text-sm uppercase tracking-wider text-charcoal/40 flex items-center gap-2">
                                <Shield className="h-4 w-4" />
                                Account Safety
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-charcoal/60">Status</span>
                                    <span className={`font-bold ${user.isActive ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {user.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-charcoal/60">Role</span>
                                    <span className="font-bold text-charcoal">{user.role}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-charcoal/60">Joined</span>
                                    <span className="text-charcoal font-medium">{new Date(user.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Information */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Personal & Contact */}
                        <section className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden shadow-sm">
                            <div className="px-6 py-4 bg-light-grey/30 border-b border-charcoal/5">
                                <h3 className="font-bold text-charcoal flex items-center gap-2">
                                    <UserIcon className="h-5 w-5 text-primary" />
                                    Personal & Contact Details
                                </h3>
                            </div>
                            <div className="p-6 grid gap-6 sm:grid-cols-2">
                                <DetailItem icon={Mail} label="Email" value={user.email} />
                                <DetailItem icon={Phone} label="Phone" value={user.phone || 'Not provided'} />
                                <DetailItem icon={Calendar} label="Birthday" value={user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'Not provided'} />
                                <DetailItem icon={MapPin} label="Location" value={`${user.city || ''}, ${user.country || ''}`} />
                                <DetailItem icon={FileText} label="ID Proof" value={user.idProofType ? `${user.idProofType} (Available)` : 'Not provided'} />
                                <DetailItem icon={Backpack} label="Organization" value={user.organization || 'Independent'} />
                            </div>
                        </section>

                        {/* Medical & Safety */}
                        <section className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden shadow-sm">
                            <div className="px-6 py-4 bg-red-50/50 border-b border-red-100">
                                <h3 className="font-bold text-red-900 flex items-center gap-2">
                                    <Heart className="h-5 w-5 text-red-600" />
                                    Medical & Emergency Info
                                </h3>
                            </div>
                            <div className="p-6">
                                <div className="grid gap-6 sm:grid-cols-2 mb-8">
                                    <DetailItem icon={Activity} label="Blood Group" value={user.bloodGroup || 'Not provided'} color="text-red-700" />
                                    <DetailItem icon={AlertTriangle} label="Allergies" value={user.allergies || 'None reported'} color="text-amber-700" />
                                </div>
                                <div className="space-y-4 pt-6 border-t border-red-50">
                                    <div>
                                        <p className="text-xs font-bold text-red-900/40 uppercase mb-2">Emergency Contact</p>
                                        <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                                            <p className="font-bold text-red-900">{user.emergencyContactName || 'No contact listed'}</p>
                                            <p className="text-sm text-red-800/80">{user.emergencyContactPhone} • {user.emergencyContactRelation}</p>
                                        </div>
                                    </div>
                                    <DetailItem icon={FileText} label="Medical Conditions" value={user.medicalConditions || 'None reported'} />
                                </div>
                            </div>
                        </section>

                        {/* Preferences & Insights */}
                        <section className="bg-white rounded-2xl border border-charcoal/10 overflow-hidden shadow-sm">
                            <div className="px-6 py-4 bg-primary/5 border-b border-primary/10">
                                <h3 className="font-bold text-primary flex items-center gap-2">
                                    <Award className="h-5 w-5" />
                                    Community Interests & Insights
                                </h3>
                            </div>
                            <div className="p-6 space-y-8">
                                <div className="grid gap-6 sm:grid-cols-2">
                                    <DetailItem
                                        icon={Activity}
                                        label="Fitness Level"
                                        value={user.preferences?.fitnessLevel || 'Not set'}
                                        color="text-primary"
                                    />
                                    <DetailItem
                                        icon={Award}
                                        label="Training Focus"
                                        value={user.preferences?.trainingFocus || 'Not set'}
                                    />
                                </div>

                                <div>
                                    <p className="text-xs font-bold text-charcoal/40 uppercase mb-3">Interested Sports</p>
                                    <div className="flex flex-wrap gap-2">
                                        {user.preferences?.sports && user.preferences.sports.length > 0 ? (
                                            user.preferences.sports.map(sport => (
                                                <span key={sport} className="px-3 py-1 bg-charcoal/5 rounded-full text-xs font-bold text-charcoal">
                                                    {sport}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-sm text-charcoal/40 italic">No sports preferences selected</span>
                                        )}
                                    </div>
                                </div>

                                {user.preferences?.mantra && (
                                    <div className="bg-light-grey/50 p-6 rounded-2xl border border-charcoal/5 italic text-charcoal/70">
                                        "{user.preferences.mantra}"
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}

function DetailItem({ icon: Icon, label, value, color = "text-charcoal", className = "" }: {
    icon: any,
    label: string,
    value: string,
    color?: string,
    className?: string
}) {
    return (
        <div className={`flex items-start gap-3 ${className}`}>
            <div className={`mt-0.5 p-1.5 rounded-lg bg-light-grey ${color}`}>
                <Icon className="h-4 w-4" />
            </div>
            <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal/40 leading-none mb-1">{label}</p>
                <p className={`text-sm font-bold ${color}`}>{value}</p>
            </div>
        </div>
    );
}
