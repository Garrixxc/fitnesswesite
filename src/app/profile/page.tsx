import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Trophy, Target, Zap, Award, Edit } from 'lucide-react';
import ProfileEditForm from './ProfileEditForm';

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

  // Calculate stats - ONLY count CONFIRMED registrations
  const confirmedRegistrations = user.registrations.filter(r => r.status === 'CONFIRMED');
  const totalEvents = confirmedRegistrations.length;
  const upcomingEvents = confirmedRegistrations.filter(
    r => new Date(r.event.startDate) > new Date()
  ).length;
  const completedEvents = confirmedRegistrations.filter(
    r => new Date(r.event.startDate) <= new Date()
  ).length;

  const totalSpent = confirmedRegistrations
    .filter(r => r.payment && r.payment.status === 'COMPLETED')
    .reduce((sum: number, r: any) => sum + (r.payment?.amount || 0), 0);

  // Separate upcoming and past - ONLY show CONFIRMED registrations
  const upcomingRegistrations = user.registrations.filter(
    r => r.status === 'CONFIRMED' && new Date(r.event.startDate) > new Date()
  );
  const pastRegistrations = user.registrations.filter(
    r => r.status === 'CONFIRMED' && new Date(r.event.startDate) <= new Date()
  );

  // Check if profile is complete
  const isProfileComplete = !!(
    user.name &&
    user.phone &&
    user.dateOfBirth &&
    user.gender &&
    user.addressLine1 &&
    user.city &&
    user.state &&
    user.country &&
    user.pincode &&
    user.emergencyContactName &&
    user.emergencyContactPhone &&
    user.bloodGroup &&
    user.idProofType &&
    user.idProofNumber &&
    user.tshirtSize
  );

  return (
    <div className="min-h-screen bg-brand-background text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-primary/10 via-transparent to-accent/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(15,118,110,0.15),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-6 py-12">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-primary/50 bg-gradient-to-br from-primary to-accent">
                  {user.image ? (
                    <Image src={user.image} alt={user.name || 'User'} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl font-bold">
                      {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <h1 className="font-heading text-4xl font-extrabold">{user.name || 'Athlete'}</h1>
                  <p className="mt-1 text-text-muted">{user.email}</p>
                  {user.city && (
                    <p className="mt-1 flex items-center gap-1 text-sm text-text-muted">
                      <MapPin className="h-3 w-3" />
                      {user.city}, {user.state}
                    </p>
                  )}
                </div>
              </div>

              {/* Profile Completion Warning */}
              {!isProfileComplete && (
                <div className="mt-4 rounded-lg border border-accent/30 bg-accent/10 p-3">
                  <p className="text-sm text-accent">
                    ⚠️ Complete your profile to register for events
                  </p>
                </div>
              )}
            </div>
            <Link
              href="/events"
              className="btn-primary flex items-center gap-2"
            >
              <Zap className="h-4 w-4" />
              Find Events
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-glass p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-muted">Total Events</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-primary-300">{totalEvents}</p>
                </div>
                <div className="rounded-full bg-primary/20 p-3">
                  <Trophy className="h-6 w-6 text-primary-300" />
                </div>
              </div>
            </div>

            <div className="card-glass p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-muted">Upcoming</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-primary-300">{upcomingEvents}</p>
                </div>
                <div className="rounded-full bg-primary/20 p-3">
                  <Target className="h-6 w-6 text-primary-300" />
                </div>
              </div>
            </div>

            <div className="card-glass p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-muted">Completed</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-accent">{completedEvents}</p>
                </div>
                <div className="rounded-full bg-accent/20 p-3">
                  <Award className="h-6 w-6 text-accent" />
                </div>
              </div>
            </div>

            <div className="card-glass p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-muted">Total Spent</p>
                  <p className="mt-1 font-heading text-3xl font-bold text-accent">₹{totalSpent.toLocaleString()}</p>
                </div>
                <div className="rounded-full bg-accent/20 p-3">
                  <Trophy className="h-6 w-6 text-accent" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Left: Registrations (2/3 width) */}
          <div className="lg:col-span-2">
            {/* Upcoming Events */}
            {upcomingRegistrations.length > 0 && (
              <section className="mb-16">
                <div className="mb-6">
                  <h2 className="font-heading text-3xl font-bold">Your Upcoming Events</h2>
                  <p className="mt-1 text-text-muted">Get ready for these amazing experiences!</p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {upcomingRegistrations.map((registration: any) => (
                    <Link
                      key={registration.id}
                      href={`/events/${registration.event.slug}`}
                      className="group card-glass overflow-hidden transition-all hover:scale-[1.02] hover:shadow-card-hover"
                    >
                      {/* Event Image */}
                      <div className="relative h-48 w-full overflow-hidden bg-brand-surface">
                        {registration.event.coverImage ? (
                          <Image
                            src={registration.event.coverImage}
                            alt={registration.event.title}
                            fill
                            className="object-cover transition-transform group-hover:scale-110"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary to-accent text-6xl">
                            🏃
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-transparent to-transparent" />
                      </div>

                      {/* Event Details */}
                      <div className="p-6">
                        <h3 className="text-xl font-bold group-hover:text-primary-300">{registration.event.title}</h3>

                        {registration.registrationOption && (
                          <p className="mt-1 text-sm text-primary-300">
                            {registration.registrationOption.name}
                          </p>
                        )}

                        <div className="mt-4 space-y-2 text-sm text-text-muted">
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
                          <div className="mt-4 rounded-lg border border-primary/30 bg-primary/10 p-3">
                            <p className="text-xs text-text-muted">Bib Number</p>
                            <p className="font-heading text-2xl font-bold text-primary-300">{registration.bibNumber}</p>
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Empty State */}
            {upcomingRegistrations.length === 0 && (
              <section className="mb-16">
                <div className="card-glass border-dashed p-12 text-center">
                  <div className="mx-auto max-w-md">
                    <div className="text-6xl mb-4">🎯</div>
                    <h3 className="font-heading text-2xl font-bold">No Upcoming Events</h3>
                    <p className="mt-2 text-text-muted">
                      You haven't registered for any upcoming events yet. Let's change that!
                    </p>
                    <Link
                      href="/events"
                      className="btn-primary mt-6 inline-flex items-center gap-2"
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
                  <h2 className="font-heading text-2xl font-bold">Past Events</h2>
                  <p className="mt-1 text-text-muted">Your fitness journey so far</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {pastRegistrations.map((registration: any) => (
                    <Link
                      key={registration.id}
                      href={`/events/${registration.event.slug}`}
                      className="group card-glass p-4 opacity-75 transition-all hover:opacity-100"
                    >
                      <h4 className="truncate font-semibold group-hover:text-primary-300">
                        {registration.event.title}
                      </h4>
                      {registration.registrationOption && (
                        <p className="text-xs text-text-muted">{registration.registrationOption.name}</p>
                      )}
                      <p className="mt-1 text-xs text-text-muted">
                        {new Date(registration.event.startDate).toLocaleDateString('en-IN', {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right: Profile Edit Form (1/3 width) */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <div className="mb-4 flex items-center gap-2">
                <Edit className="h-5 w-5 text-primary-300" />
                <h2 className="font-heading text-2xl font-bold">Edit Profile</h2>
              </div>
              <p className="mb-6 text-sm text-text-muted">
                Complete your profile to register for events
              </p>
              <ProfileEditForm user={user} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
