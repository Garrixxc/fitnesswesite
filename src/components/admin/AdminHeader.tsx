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
    <header className="sticky top-0 z-30 border-b border-charcoal/10 bg-white/95 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between px-8">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">{title}</h1>
          {description && (
            <p className="mt-0.5 text-sm text-charcoal/70">{description}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            className="relative rounded-xl bg-light-grey p-2.5 text-charcoal/70 transition-colors hover:bg-charcoal/5 hover:text-charcoal"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3 rounded-xl bg-light-grey/80 px-4 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="text-sm">
              <p className="font-medium text-charcoal">{session?.user?.name || 'Admin'}</p>
              <p className="text-xs text-charcoal/60">{session?.user?.email}</p>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="rounded-xl bg-red-50 p-2.5 text-red-600 transition-colors hover:bg-red-100"
            title="Sign Out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
