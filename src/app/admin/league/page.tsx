import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { Trophy } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminLeagueIndexPage() {
  // Layout redirects non-admins, but pages render in parallel — guard here so no data is streamed.
  const user = await getCurrentUser();
  if (user?.role !== 'ADMIN') notFound();
  const events = await prisma.event.findMany({
    where: { deletedAt: null, OR: [{ sport: 'CRICKET' }, { league: { isNot: null } }] },
    orderBy: { startDate: 'desc' },
    select: {
      id: true, title: true, slug: true, status: true, startDate: true,
      league: { select: { name: true, squadsPublished: true } },
      _count: { select: { leagueTeams: true, leagueMatches: true, registrations: true } },
    },
  });

  return (
    <div className="p-6 md:p-8">
      <h1 className="font-heading text-2xl font-bold text-charcoal">Auction leagues</h1>
      <p className="mt-1 text-sm text-charcoal/60">Owners, auction, fixtures, live scoring and videos for league events.</p>
      <div className="mt-6 space-y-3">
        {events.length === 0 && (
          <p className="rounded-2xl bg-white p-6 text-sm text-charcoal/60">No cricket events yet. Create an event with sport “Cricket” first.</p>
        )}
        {events.map((e) => (
          <Link key={e.id} href={`/admin/league/${e.id}`}
            className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-charcoal/5 transition hover:shadow-card-hover">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b1530] text-amber-300"><Trophy className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold text-charcoal">{e.league?.name ?? e.title}</div>
              <div className="text-xs text-charcoal/55">
                {e.startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}
                {' · '}{e.status.toLowerCase()} · {e._count.registrations} registrations · {e._count.leagueTeams} teams · {e._count.leagueMatches} matches
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${e.league ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {e.league ? 'Manage' : 'Set up league'}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
