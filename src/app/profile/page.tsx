import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Trophy, Target, Zap, TrendingUp, CheckCircle, Clock, Award } from 'lucide-react';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect('/signin?callbackUrl=/profile');
  }

  // Get user with all registrations
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      registrations: {
        include: {
          event: true,
          registrationOption: true,
          payment: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!user) {
    redirect('/signin');
  }

  // Calculate stats
  const totalEvents = user.registrations.length;
  const confirmedEvents = user.registrations.filter(r => r.status === 'CONFIRMED').length;
  const upcomingEvents = user.registrations.filter(
    r => r.status === 'CONFIRMED' && new Date(r.event.startDate) > new Date()
  ).length;
  const completedEvents = user.registrations.filter(
    r => r.status === 'CONFIRMED' && new Date(r.event.startDate) <= new Date()
  ).length;

  const totalSpent = user.registrations
    .filter(r => r.payment && r.payment.status === 'COMPLETED')
    .reduce((sum, r) => sum + (r.payment?.amount || 0), 0);

  // Separate upcoming and past
  const upcomingRegistrations = user.registrations.filter(
    r => new Date(r.event.startDate) > new Date()
  );
  const pastRegistrations = user.registrations.filter(
    r => new Date(r.event.startDate) <= new Date()
  );

  return (
    <div className="min-h-screen bg-[rgb(9,15,25)] text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-indigo-900/20 via-purple-900/10 to-pink-900/20">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative mx-auto max-w-7xl px-6 py-12">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-indigo-500/50 bg-gradient-to-br from-indigo-500 to-purple-600">
                  {user.image ? (
                    <Image src={user.image} alt={user.name || 'User'} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl font-bold">
                      {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <h1 className="text-4xl font-extrabold">{user.name || 'Athlete'}</h1>
                  <p className="mt-1 text-white/60">{user.email}</p>
                  {user.city && (
                    <p className="mt-1 flex items-center gap-1 text-sm text-white/50">
                      <MapPin className="h-3 w-3" />
                      {user.city}, {user.state}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <Link
              href="/events"
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/50 transition-all hover:shadow-xl hover:shadow-indigo-500/70"
            >
              <span className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Find Events
              </span>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/60">Total Events</p>
                  <p className="mt-1 text-3xl font-bold text-indigo-400">{totalEvents}</p>
                </div>
                <div className="rounded-full bg-indigo-500/20 p-3">
                  <Trophy className="h-6 w-6 text-indigo-400" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/60">Upcoming</p>
                  <p className="mt-1 text-3xl font-bold text-emerald-400">{upcomingEvents}</p>
                </div>
                <div className="rounded-full bg-emerald-500/20 p-3">
                  <Target className="h-6 w-6 text-emerald-400" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/60">Completed</p>
                  <p className="mt-1 text-3xl font-bold text-purple-400">{completedEvents}</p>
                </div>
                <div className="rounded-full bg-purple-500/20 p-3">
                  <Award className="h-6 w-6 text-purple-400" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/60">Total Spent</p>
                  <p className="mt-1 text-3xl font-bold text-yellow-400">₹{totalSpent.toLocaleString()}</p>
                </div>
                <div className="rounded-full bg-yellow-500/20 p-3">
                  <TrendingUp className="h-6 w-6 text-yellow-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        {/* Upcoming Events */}
        {upcomingRegistrations.length > 0 && (
          <section className="mb-16">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold">Your Upcoming Events</h2>
                <p className="mt-1 text-white/60">Get ready for these amazing experiences!</p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingRegistrations.map((registration) => (
                <Link
                  key={registration.id}
                  href={`/events/${registration.event.slug}`}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 to-slate-900/50 transition-all hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/20"
                >
                  {/* Event Image */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-800">
                    {registration.event.coverImage ? (
                      <Image
                        src={registration.event.coverImage}
                        alt={registration.event.title}
                        fill
                        className="object-cover transition-transform group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-900 to-purple-900">
                        <span className="text-6xl">
                          {registration.event.sport === 'RUN' && '🏃'}
                          {registration.event.sport === 'CYCLING' && '🚴'}
                          {registration.event.sport === 'SWIM' && '🏊'}
                          {registration.event.sport === 'TRIATHLON' && '🏊🚴🏃'}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />

                    {/* Status Badge */}
                    <div className="absolute right-3 top-3">
                      {registration.status === 'CONFIRMED' ? (
                        <div className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400 backdrop-blur-sm">
                          <CheckCircle className="h-3 w-3" />
                          Confirmed
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 rounded-full border border-yellow-500/30 bg-yellow-500/20 px-3 py-1 text-xs font-semibold text-yellow-400 backdrop-blur-sm">
                          <Clock className="h-3 w-3" />
                          Pending
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold group-hover:text-indigo-400">{registration.event.title}</h3>

                    {registration.registrationOption && (
                      <p className="mt-1 text-sm text-indigo-400">
                        {registration.registrationOption.name}
                      </p>
                    )}

                    <div className="mt-4 space-y-2 text-sm text-white/60">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {new Date(registration.event.startDate).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {registration.event.city}, {registration.event.state}
                      </div>
                    </div>

                    {registration.bibNumber && (
                      <div className="mt-4 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3">
                        <p className="text-xs text-white/60">Bib Number</p>
                        <p className="text-2xl font-bold text-indigo-400">{registration.bibNumber}</p>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Empty State for No Upcoming Events */}
        {upcomingRegistrations.length === 0 && (
          <section className="mb-16">
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-12 text-center">
              <div className="mx-auto max-w-md">
                <div className="text-6xl mb-4">🎯</div>
                <h3 className="text-2xl font-bold">No Upcoming Events</h3>
                <p className="mt-2 text-white/60">
                  You haven't registered for any upcoming events yet. Let's change that!
                </p>
                <Link
                  href="/events"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/50 transition-all hover:shadow-xl hover:shadow-indigo-500/70"
                >
                  <Zap className="h-4 w-4" />
                  Explore Events
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Past Events */}
        {pastRegistrations.length > 0 && (
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold">Past Events</h2>
              <p className="mt-1 text-white/60">Your fitness journey so far</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pastRegistrations.map((registration) => (
                <Link
                  key={registration.id}
                  href={`/events/${registration.event.slug}`}
                  className="group rounded-xl border border-white/10 bg-white/5 p-4 opacity-75 transition-all hover:opacity-100 hover:border-white/20"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg">
                      {registration.event.coverImage ? (
                        <Image
                          src={registration.event.coverImage}
                          alt={registration.event.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800 text-2xl">
                          {registration.event.sport === 'RUN' && '🏃'}
                          {registration.event.sport === 'CYCLING' && '🚴'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate font-semibold group-hover:text-indigo-400">
                        {registration.event.title}
                      </h4>
                      {registration.registrationOption && (
                        <p className="text-xs text-white/50">{registration.registrationOption.name}</p>
                      )}
                      <p className="mt-1 text-xs text-white/40">
                        {new Date(registration.event.startDate).toLocaleDateString('en-IN', {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
