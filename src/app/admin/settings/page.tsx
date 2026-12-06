import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
    CheckCircle2,
    XCircle,
    Database,
    Cloud,
    ChartBar,
    Shield,
    Globe,
    Mail,
    ExternalLink
} from 'lucide-react';
import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin-page';

// Service status checker
async function checkDatabaseConnection(): Promise<boolean> {
    try {
        await prisma.$queryRaw`SELECT 1`;
        return true;
    } catch {
        return false;
    }
}

function checkEnvVar(name: string): boolean {
    return !!process.env[name];
}

export default async function AdminSettingsPage() {
    await requireAdminPage();
    const session = await auth();

    // Check service statuses
    const dbConnected = await checkDatabaseConnection();

    // Environment checks
    const envChecks = {
        database: checkEnvVar('DATABASE_URL'),
        auth: checkEnvVar('AUTH_SECRET'),
        google: checkEnvVar('AUTH_GOOGLE_ID') && checkEnvVar('AUTH_GOOGLE_SECRET'),
        aws: checkEnvVar('AWS_ACCESS_KEY_ID') && checkEnvVar('AWS_SECRET_ACCESS_KEY'),
        s3Bucket: checkEnvVar('AWS_S3_BUCKET_NAME'),
        analytics: checkEnvVar('NEXT_PUBLIC_GA_MEASUREMENT_ID'),
    };

    // Get some stats
    const [usersCount, registrationsCount] = await Promise.all([
        prisma.user.count(),
        prisma.registration.count(),
    ]);

    const StatusBadge = ({ isActive }: { isActive: boolean }) => (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${isActive
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-red-100 text-red-700'
            }`}>
            {isActive ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
                <XCircle className="h-3.5 w-3.5" />
            )}
            {isActive ? 'Active' : 'Not Configured'}
        </span>
    );

    return (
        <>
            <AdminHeader
                title="Settings"
                description="System configuration and service status"
            />

            <div className="space-y-6 p-8">
                {/* Site Information */}
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <Globe className="h-6 w-6 text-charcoal" />
                        <h2 className="font-heading text-xl font-bold text-charcoal">Site Information</h2>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-xl bg-light-grey/50 p-4">
                            <p className="text-sm text-charcoal/70">Site URL</p>
                            <p className="mt-1 font-medium text-charcoal">athletecult.com</p>
                        </div>
                        <div className="rounded-xl bg-light-grey/50 p-4">
                            <p className="text-sm text-charcoal/70">Total Users</p>
                            <p className="mt-1 font-medium text-charcoal">{usersCount}</p>
                        </div>
                        <div className="rounded-xl bg-light-grey/50 p-4">
                            <p className="text-sm text-charcoal/70">Total Registrations</p>
                            <p className="mt-1 font-medium text-charcoal">{registrationsCount}</p>
                        </div>
                        <div className="rounded-xl bg-light-grey/50 p-4">
                            <p className="text-sm text-charcoal/70">Admin Email</p>
                            <p className="mt-1 font-medium text-charcoal">{session?.user?.email || 'N/A'}</p>
                        </div>
                        <div className="rounded-xl bg-light-grey/50 p-4">
                            <p className="text-sm text-charcoal/70">Environment</p>
                            <p className="mt-1 font-medium text-charcoal capitalize">{process.env.NODE_ENV}</p>
                        </div>
                    </div>
                </div>

                {/* Service Status */}
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <Shield className="h-6 w-6 text-charcoal" />
                        <h2 className="font-heading text-xl font-bold text-charcoal">Service Status</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between rounded-xl border border-charcoal/10 bg-light-grey/30 p-4">
                            <div className="flex items-center gap-3">
                                <Database className="h-5 w-5 text-charcoal/70" />
                                <div>
                                    <p className="font-medium text-charcoal">Database (PostgreSQL)</p>
                                    <p className="text-sm text-charcoal/60">AWS RDS Connection</p>
                                </div>
                            </div>
                            <StatusBadge isActive={dbConnected} />
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-charcoal/10 bg-light-grey/30 p-4">
                            <div className="flex items-center gap-3">
                                <Cloud className="h-5 w-5 text-charcoal/70" />
                                <div>
                                    <p className="font-medium text-charcoal">AWS S3 Storage</p>
                                    <p className="text-sm text-charcoal/60">File uploads and images</p>
                                </div>
                            </div>
                            <StatusBadge isActive={envChecks.aws && envChecks.s3Bucket} />
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-charcoal/10 bg-light-grey/30 p-4">
                            <div className="flex items-center gap-3">
                                <Shield className="h-5 w-5 text-charcoal/70" />
                                <div>
                                    <p className="font-medium text-charcoal">Google OAuth</p>
                                    <p className="text-sm text-charcoal/60">User authentication</p>
                                </div>
                            </div>
                            <StatusBadge isActive={envChecks.google} />
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-charcoal/10 bg-light-grey/30 p-4">
                            <div className="flex items-center gap-3">
                                <ChartBar className="h-5 w-5 text-charcoal/70" />
                                <div>
                                    <p className="font-medium text-charcoal">Google Analytics</p>
                                    <p className="text-sm text-charcoal/60">Site analytics tracking</p>
                                </div>
                            </div>
                            <StatusBadge isActive={envChecks.analytics} />
                        </div>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <ExternalLink className="h-6 w-6 text-charcoal" />
                        <h2 className="font-heading text-xl font-bold text-charcoal">External Links</h2>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <a
                            href="https://vercel.com/garrixxcs-projects/fitnesswesite"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 rounded-xl border border-charcoal/10 p-4 transition-colors hover:bg-light-grey"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-charcoal text-white">
                                ▲
                            </div>
                            <div>
                                <p className="font-medium text-charcoal">Vercel Dashboard</p>
                                <p className="text-sm text-charcoal/60">Deployments & Analytics</p>
                            </div>
                        </a>

                        <a
                            href="https://analytics.google.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 rounded-xl border border-charcoal/10 p-4 transition-colors hover:bg-light-grey"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500 text-white">
                                <ChartBar className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-medium text-charcoal">Google Analytics</p>
                                <p className="text-sm text-charcoal/60">Detailed site analytics</p>
                            </div>
                        </a>

                        <a
                            href="https://console.aws.amazon.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 rounded-xl border border-charcoal/10 p-4 transition-colors hover:bg-light-grey"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 text-white">
                                <Cloud className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-medium text-charcoal">AWS Console</p>
                                <p className="text-sm text-charcoal/60">Database & Storage</p>
                            </div>
                        </a>

                        <a
                            href="https://github.com/Garrixxc/fitnesswesite"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 rounded-xl border border-charcoal/10 p-4 transition-colors hover:bg-light-grey"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-charcoal text-white">
                                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                </svg>
                            </div>
                            <div>
                                <p className="font-medium text-charcoal">GitHub Repository</p>
                                <p className="text-sm text-charcoal/60">Source code</p>
                            </div>
                        </a>
                    </div>
                </div>

                {/* Admin Contact */}
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center gap-3">
                        <Mail className="h-6 w-6 text-charcoal" />
                        <h2 className="font-heading text-xl font-bold text-charcoal">Admin Contact</h2>
                    </div>
                    <p className="text-charcoal/70">
                        For system issues or configuration changes, contact the administrator at{' '}
                        <span className="font-medium text-charcoal">{process.env.ADMIN_EMAIL || 'admin@athletecult.com'}</span>
                    </p>
                </div>
            </div>
        </>
    );
}
