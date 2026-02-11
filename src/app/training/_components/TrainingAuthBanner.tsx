'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { User, Dumbbell } from 'lucide-react';

export function TrainingAuthBanner() {
    const { data: session, status } = useSession();

    if (status === 'loading') {
        return null;
    }

    if (!session?.user) {
        return (
            <div className="mb-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-center">
                <p className="text-sm text-charcoal/70">
                    <Link href="/signin?callbackUrl=/training" className="font-semibold text-primary hover:underline">
                        Sign in
                    </Link>{' '}
                    to access expert-designed training plans and track your progress
                </p>
            </div>
        );
    }

    return (
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-charcoal/10 bg-light-grey/50 p-4">
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Dumbbell className="h-5 w-5 text-primary" />
                </div>
                <div>
                    <p className="text-sm font-medium text-charcoal">
                        Ready for your next session, {session.user.name ?? session.user.email?.split('@')[0]}?
                    </p>
                    <p className="text-xs text-charcoal/60">Choose a plan that fits your goals</p>
                </div>
            </div>
            <Link
                href="/profile"
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-charcoal hover:text-white"
            >
                My Profile
            </Link>
        </div>
    );
}
