import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { Calendar, Users, Building2, Award, Activity } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { StatCard } from '@/components/admin/StatCard';
import Link from 'next/link';
import { requireAdminPage } from '@/lib/admin-page';

export default async function AdminDashboard() {
  await requireAdminPage();
  const session = await auth();

  const [eventsCount, expertsCount, clubsCount, registrationsCount] = await Promise.all([
    prisma.event.count(),
    prisma.expert.count(),
    prisma.club.count(),
    prisma.registration.count(),
  ]);

  const recentEvents = await prisma.event.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      startDate: true,
      location: true,
      status: true,
      _count: { select: { registrations: true } },
    } as any,
  }) as any;

  // Community Insights
  const allPreferences = await prisma.userPreferences.findMany({
    select: {
      sports: true,
      fitnessLevel: true,
    }
  });

  const sportCounts: Record<string, number> = {};
  const fitnessCounts: Record<string, number> = {};

  allPreferences.forEach(pref => {
    pref.sports.forEach(sport => {
      sportCounts[sport] = (sportCounts[sport] || 0) + 1;
    });
    if (pref.fitnessLevel) {
      fitnessCounts[pref.fitnessLevel] = (fitnessCounts[pref.fitnessLevel] || 0) + 1;
    }
  });

  const topSports = Object.entries(sportCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const fitnessLevels = Object.entries(fitnessCounts)
    .sort(([, a], [, b]) => b - a);

  return (
    <>
      <AdminHeader
        title="Dashboard"
        description={`Welcome back, ${session?.user?.name || 'Admin'}`}
      />

      <div className="space-y-8 p-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Events"
            value={eventsCount}
            icon={Calendar}
            color="primary"
            trend={{ value: 12, isPositive: true }}
          />
          <StatCard
            title="Total Registrations"
            value={registrationsCount}
            icon={Users}
            color="accent"
            trend={{ value: 8, isPositive: true }}
          />
          <StatCard
            title="Experts"
            value={expertsCount}
            icon={Award}
            color="green"
          />
          <StatCard
            title="Clubs"
            value={clubsCount}
            icon={Building2}
            color="blue"
          />
        </div>

        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-charcoal">Recent Events</h2>
              <p className="mt-1 text-sm text-charcoal/70">Latest created events</p>
            </div>
            <Link
              href="/admin/events"
              className="rounded-full border border-charcoal/20 bg-white px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-light-grey"
            >
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recentEvents.length === 0 ? (
              <p className="py-8 text-center text-charcoal/70">No events yet</p>
            ) : (
              recentEvents.map((event: any) => (
                <Link
                  key={event.id}
                  href={`/admin/events/${event.id}/edit`}
                  className="flex items-center justify-between rounded-xl border border-charcoal/10 bg-light-grey/50 p-4 transition-colors hover:bg-light-grey"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-charcoal">{event.title}</h3>
                    <p className="mt-1 text-sm text-charcoal/70">
                      {new Date(event.startDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                      {' • '}
                      {event.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-charcoal/70">Registrations</p>
                      <p className="font-semibold text-charcoal">{event._count.registrations}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${event.status === 'PUBLISHED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : event.status === 'DRAFT'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-charcoal/10 text-charcoal/70'
                        }`}
                    >
                      {event.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Sport Interests */}
          <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-heading text-xl font-bold text-charcoal flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                Top Sports Interests
              </h2>
              <p className="mt-1 text-sm text-charcoal/70">Based on user preferences</p>
            </div>
            <div className="space-y-4">
              {topSports.length === 0 ? (
                <p className="py-8 text-center text-charcoal/40 italic">No preference data yet</p>
              ) : (
                topSports.map(([sport, count]) => (
                  <div key={sport} className="space-y-2">
                    <div className="flex justify-between text-sm font-bold text-charcoal">
                      <span>{sport}</span>
                      <span>{count} users</span>
                    </div>
                    <div className="h-2 w-full bg-light-grey rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${(count / Math.max(allPreferences.length, 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Fitness Levels */}
          <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="font-heading text-xl font-bold text-charcoal flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                Fitness Level Distribution
              </h2>
              <p className="mt-1 text-sm text-charcoal/70">Community breakdown</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {fitnessLevels.length === 0 ? (
                <p className="col-span-2 py-8 text-center text-charcoal/40 italic">No level data yet</p>
              ) : (
                fitnessLevels.map(([level, count]) => (
                  <div key={level} className="p-4 rounded-xl bg-light-grey/50 border border-charcoal/5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-charcoal/40 truncate">{level}</p>
                    <p className="text-2xl font-bold text-charcoal mt-1">{count}</p>
                    <p className="text-xs text-charcoal/60">users</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
          <h2 className="mb-6 font-heading text-xl font-bold text-charcoal">Quick Actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/admin/events/new"
              className="group rounded-xl border border-charcoal/10 bg-white p-6 transition-all hover:border-charcoal/20 hover:bg-light-grey"
            >
              <Calendar className="h-10 w-10 text-charcoal transition-transform group-hover:scale-110" />
              <h3 className="mt-4 font-heading text-lg font-semibold text-charcoal">Create Event</h3>
              <p className="mt-2 text-sm text-charcoal/70">Add a new fitness event</p>
            </Link>

            <Link
              href="/admin/experts/new"
              className="group rounded-xl border border-charcoal/10 bg-white p-6 transition-all hover:border-charcoal/20 hover:bg-light-grey"
            >
              <Award className="h-10 w-10 text-charcoal transition-transform group-hover:scale-110" />
              <h3 className="mt-4 font-heading text-lg font-semibold text-charcoal">Add Expert</h3>
              <p className="mt-2 text-sm text-charcoal/70">Add a fitness expert</p>
            </Link>

            <Link
              href="/admin/clubs/new"
              className="group rounded-xl border border-charcoal/10 bg-white p-6 transition-all hover:border-charcoal/20 hover:bg-light-grey"
            >
              <Building2 className="h-10 w-10 text-charcoal transition-transform group-hover:scale-110" />
              <h3 className="mt-4 font-heading text-lg font-semibold text-charcoal">Add Club</h3>
              <p className="mt-2 text-sm text-charcoal/70">Add a running club</p>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
