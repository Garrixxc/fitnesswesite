'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Building2,
  Award,
  Settings,
  ChevronRight,
  Activity,
  Trophy,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Events', href: '/admin/events', icon: Calendar },
  { name: 'Scrape Runs', href: '/admin/scrape-runs', icon: Activity },
  { name: 'Registrations', href: '/admin/registrations', icon: Users },
  { name: 'League', href: '/admin/league', icon: Trophy },
  { name: 'Experts', href: '/admin/experts', icon: Award },
  { name: 'Clubs', href: '/admin/clubs', icon: Building2 },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-charcoal/10 bg-white md:block">
      <div className="flex h-16 items-center border-b border-charcoal/10 px-6">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-charcoal">
            <span className="font-heading text-lg font-bold text-white">A</span>
          </div>
          <span className="font-heading text-xl font-bold text-charcoal">AthleteCult</span>
        </Link>
      </div>

      <nav className="space-y-1 p-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all ${isActive
                ? 'bg-charcoal/10 text-charcoal'
                : 'text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal'
                }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${isActive ? 'text-charcoal' : 'text-charcoal/60'}`} />
                <span>{item.name}</span>
              </div>
              {isActive && <ChevronRight className="h-4 w-4 text-charcoal" />}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 border-t border-charcoal/10 p-4">
        <div className="rounded-xl bg-light-grey/80 p-4">
          <p className="text-xs font-medium text-charcoal/60">Admin Panel</p>
          <p className="mt-1 text-sm font-semibold text-charcoal">AthleteCult</p>
        </div>
      </div>
    </aside>
  );
}
