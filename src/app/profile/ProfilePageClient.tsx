'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView, useMotionValue, useSpring } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, MapPin, Trophy, Target, CreditCard, Award } from 'lucide-react';
import ProfileEditForm from './ProfileEditForm';

type Registration = any;

type ProfilePageClientProps = {
  user: {
    name: string | null;
    email: string;
    image: string | null;
    city: string | null;
    state: string | null;
  };
  totalEvents: number;
  upcomingEvents: number;
  completedEvents: number;
  totalSpent: number;
  upcomingRegistrations: Registration[];
  pastRegistrations: Registration[];
};

function useCountUp(target: number, inView: boolean) {
  const value = useMotionValue(0);
  const spring = useSpring(value, { stiffness: 120, damping: 20 });
  if (inView) {
    value.set(target);
  }
  return spring;
}

export function ProfilePageClient({
  user,
  totalEvents,
  upcomingEvents,
  completedEvents,
  totalSpent,
  upcomingRegistrations,
  pastRegistrations,
}: ProfilePageClientProps) {
  const headerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const textY = useTransform(scrollYProgress, [0, 0.5], ['0px', '24px']);

  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: '-80px' });

  const totalMotion = useCountUp(totalEvents, statsInView);
  const upcomingMotion = useCountUp(upcomingEvents, statsInView);
  const completedMotion = useCountUp(completedEvents, statsInView);
  const spendMotion = useCountUp(totalSpent, statsInView);

  const achievements = buildAchievements(totalEvents, completedEvents, totalSpent);

  return (
    <div className="min-h-screen bg-white text-charcoal">
      {/* Header */}
      <section
        ref={headerRef}
        className="relative overflow-hidden border-b border-charcoal/10 bg-gradient-to-br from-warm-beige via-white to-white"
      >
        <motion.div className="absolute inset-0 -z-10 bg-grid-light opacity-60" style={{ y: bgY }} />

        <div className="mx-auto max-w-7xl px-6 pb-10 pt-12 md:pt-16">
          <motion.div
            className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between"
            style={{ y: textY }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-md">
                {user.image ? (
                  <Image src={user.image} alt={user.name || 'Athlete'} fill className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-light-grey text-3xl font-bold">
                    {(user.name || user.email).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl lg:text-4xl">
                  {user.name || 'Athlete'}
                </h1>
                <p className="mt-1 text-sm text-charcoal/70">{user.email}</p>
                {user.city && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-charcoal/60">
                    <MapPin className="h-3 w-3" />
                    {user.city}
                    {user.state ? `, ${user.state}` : ''}
                  </p>
                )}
              </div>
            </div>

            <div className="text-left md:text-right">
              <p className="text-xs uppercase tracking-wide text-charcoal/50">AthleteCult</p>
              <p className="mt-1 font-handwriting text-3xl text-charcoal">
                Your <span className="underline decoration-warm-beige">Journey</span>
              </p>
              <Link
                href="/events"
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-semibold text-charcoal shadow-sm hover:bg-light-grey"
              >
                Browse Events
              </Link>
            </div>
          </motion.div>

          {/* Stats bar */}
          <div ref={statsRef} className="mt-10 overflow-x-auto pb-2">
            <div className="flex gap-3 md:grid md:grid-cols-5 md:gap-4">
              <StatPill
                label="Total Events"
                handwriting="Progress"
                icon={Trophy}
                color="teal"
                motionValue={totalMotion}
              />
              <StatPill
                label="Upcoming"
                handwriting="Keep going!"
                icon={Target}
                color="orange"
                motionValue={upcomingMotion}
              />
              <StatPill
                label="Completed"
                handwriting="Nice!"
                icon={Award}
                color="teal"
                motionValue={completedMotion}
              />
              <StatPill
                label="Total Spend"
                handwriting="Investment"
                icon={CreditCard}
                color="orange"
                motionValue={spendMotion}
                prefix="₹"
              />
              <StatPill
                label="Achievements"
                handwriting="Performance"
                icon={Trophy}
                color="teal"
                motionValue={useCountUp(achievements.length, statsInView)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="border-b border-charcoal/10 bg-light-grey">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-charcoal md:text-xl">
              Achievements
              <span className="ml-2 font-handwriting text-2xl text-charcoal">
                • Your Progress
              </span>
            </h2>
          </div>

          <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-2">
            {achievements.map((a) => (
              <motion.div
                key={a.id}
                whileHover={{ y: -4 }}
                className="flex min-w-[140px] flex-col items-center rounded-2xl border border-charcoal/10 bg-white px-4 py-3 text-center shadow-sm"
              >
                <motion.div
                  animate={{ y: [0, -2, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                  className="mb-2"
                >
                  <span className="text-2xl">{a.icon}</span>
                </motion.div>
                <p className="text-xs font-semibold text-charcoal">{a.title}</p>
                <p className="mt-1 text-[11px] text-charcoal/60">{a.subtitle}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline + Profile form */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10 md:py-14">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)]">
            <EventTimeline
              upcoming={upcomingRegistrations}
              past={pastRegistrations}
            />

            <div>
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wide text-charcoal/50">
                  Profile
                </p>
                <h2 className="mt-1 text-xl font-semibold text-charcoal">
                  Your <span className="font-handwriting text-2xl">Profile</span>
                </h2>
                <p className="mt-1 text-sm text-charcoal/70">
                  Keep your details updated for smoother registrations.
                </p>
              </div>
              <div className="rounded-2xl border border-charcoal/10 bg-light-grey/60 p-4 shadow-sm md:p-6">
                <ProfileEditForm user={user} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

type StatPillProps = {
  label: string;
  handwriting: string;
  icon: typeof Trophy;
  color: 'teal' | 'orange';
  motionValue: any;
  prefix?: string;
};

function StatPill({ label, handwriting, icon: Icon, color, motionValue, prefix }: StatPillProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  const bgClass =
    color === 'teal'
      ? 'from-[#4cc7b0]/16 to-white'
      : 'from-[#ff8c42]/16 to-white';

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.4 }}
      className="flex-1"
    >
      <div className={`flex items-center justify-between rounded-full bg-gradient-to-br ${bgClass} px-4 py-3 shadow-sm`}>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-charcoal/60">{label}</p>
          <motion.p
            className="text-lg font-semibold text-charcoal"
            style={{ opacity: inView ? 1 : 0.5 }}
          >
            {prefix}
            {motionValue && (
              <motion.span>{motionValue.to((v: number) => Math.round(v).toLocaleString())}</motion.span>
            )}
          </motion.p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm">
            <Icon className="h-4 w-4 text-charcoal/80" />
          </div>
          <span className="font-handwriting text-xs text-charcoal/80">{handwriting}</span>
        </div>
      </div>
    </motion.div>
  );
}

type EventTimelineProps = {
  upcoming: Registration[];
  past: Registration[];
};

function EventTimeline({ upcoming, past }: EventTimelineProps) {
  const monthFormatter = new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
  });

  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${now.getMonth()}`;

  const all = [
    ...upcoming.map((r) => ({ ...r, kind: 'upcoming' as const })),
    ...past.map((r) => ({ ...r, kind: 'past' as const })),
  ].sort(
    (a, b) =>
      new Date(a.event.startDate).getTime() - new Date(b.event.startDate).getTime(),
  );

  const groups: Record<string, typeof all> = {};
  all.forEach((r) => {
    const d = new Date(r.event.startDate);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(r);
  });

  return (
    <div>
      <h2 className="text-lg font-semibold text-charcoal md:text-xl">
        Event <span className="font-handwriting text-2xl">Timeline</span>
      </h2>
      <p className="mt-1 text-sm text-charcoal/70">
        Track your <span className="font-handwriting text-lg">Progress</span> and{' '}
        <span className="font-handwriting text-lg">Journey</span>.
      </p>

      {all.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-charcoal/10 bg-light-grey/80 p-6 text-center text-sm text-charcoal/70">
          No events yet. Register for your first event to start your timeline.
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {Object.entries(groups).map(([key, regs]) => {
            const date = new Date(regs[0].event.startDate);
            const isCurrent = key === currentMonthKey;
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                className={`relative rounded-2xl border px-4 py-3 ${
                  isCurrent ? 'border-charcoal bg-light-grey' : 'border-charcoal/10 bg-white'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-charcoal shadow-sm">
                    {monthFormatter.format(date)}
                  </span>
                  {isCurrent && (
                    <span className="font-handwriting text-sm text-charcoal">
                      Current month
                    </span>
                  )}
                </div>

                <div className="space-y-3 border-l border-charcoal/15 pl-4">
                  {regs.map((r) => {
                    const d = new Date(r.event.startDate);
                    const day = d.getDate();
                    const isUpcoming = r.kind === 'upcoming';

                    return (
                      <div key={r.id} className="relative flex gap-3">
                        <div className="absolute -left-4 top-1.5 h-2.5 w-2.5 rounded-full border border-white bg-charcoal" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <p className="truncate text-sm font-semibold text-charcoal">
                              {r.event.title}
                            </p>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] ${
                                isUpcoming
                                  ? 'bg-[#4cc7b0]/12 text-[#1b7a66]'
                                  : 'bg-charcoal/5 text-charcoal/60'
                              }`}
                            >
                              {isUpcoming ? 'Upcoming' : 'Completed'}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-charcoal/70">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {day}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {r.event.city || r.event.location}
                            </span>
                            {r.registrationOption && (
                              <span>{r.registrationOption.name}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function buildAchievements(totalEvents: number, completedEvents: number, totalSpent: number) {
  const list: { id: string; title: string; subtitle: string; icon: string }[] = [];
  if (totalEvents > 0) {
    list.push({
      id: 'first',
      title: 'First Finish',
      subtitle: 'Completed your first event',
      icon: '🥇',
    });
  }
  if (completedEvents >= 5) {
    list.push({
      id: '5x',
      title: 'Consistency',
      subtitle: '5+ completed events',
      icon: '🔥',
    });
  }
  if (completedEvents >= 10) {
    list.push({
      id: '10x',
      title: 'Endurance',
      subtitle: '10+ completed events',
      icon: '🏆',
    });
  }
  if (totalSpent > 0) {
    list.push({
      id: 'supporter',
      title: 'Committed',
      subtitle: 'Investing in your performance',
      icon: '💳',
    });
  }
  if (list.length === 0) {
    list.push({
      id: 'starter',
      title: 'Ready to Begin',
      subtitle: 'Your journey starts now',
      icon: '🚀',
    });
  }
  return list;
}

