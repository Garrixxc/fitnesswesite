'use client';

import { useSession, signOut } from 'next-auth/react';
import { Bell, LogOut, User } from 'lucide-react';

interface AdminHeaderProps {
    title: string;
    description?: string;
}

export function AdminHeader({ title, description }: AdminHeaderProps) {
    const { data: session } = useSession();

    return (
        <header className="sticky top-0 z-30 border-b border-card-border bg-[#0F111A]/95 backdrop-blur-sm">
            <div className="flex h-16 items-center justify-between px-8">
                {/* Title */}
                <div>
                    <h1 className="font-heading text-2xl font-bold text-white">{title}</h1>
                    {description && <p className="mt-0.5 text-sm text-text-muted">{description}</p>}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    {/* Notifications */}
                    <button className="relative rounded-xl bg-card-bg p-2.5 text-text-muted transition-colors hover:bg-card-border hover:text-text">
                        <Bell className="h-5 w-5" />
                        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent"></span>
                    </button>

                    {/* User Menu */}
                    <div className="flex items-center gap-3 rounded-xl bg-card-bg px-4 py-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent">
                            <User className="h-4 w-4 text-white" />
                        </div>
                        <div className="text-sm">
                            <p className="font-medium text-white">{session?.user?.name || 'Admin'}</p>
                            <p className="text-xs text-text-muted">{session?.user?.email}</p>
                        </div>
                    </div>

                    {/* Sign Out */}
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="rounded-xl bg-red-500/10 p-2.5 text-red-400 transition-colors hover:bg-red-500/20"
                        title="Sign Out"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </header>
    );
}
