import Link from 'next/link';
import { ArrowRight, Calendar, MapPin, Youtube } from 'lucide-react';
import { CricketHero } from '@/components/cricket/CricketHero';
import { StadiumBackdrop, LedTicker, PitchEnd } from '@/components/cricket/Stadium';
import { Reveal, ScrollBall, Countdown, BowledBall, SixHit } from '@/components/cricket/Motion';
import { anton } from '@/components/cricket/font';
import t from '@/components/cricket/theme.module.css';
import { formatPoints } from '@/lib/league';
import type { EventPromo } from '@/lib/discount';
import { EarlyBirdBanner } from '@/components/cricket/Promo';
import { Perks } from '@/components/cricket/Perks';
import { EventActions } from './EventActions';
import { EventRegistrationSection } from './EventRegistrationSection';
import { UpiRegistrationFlow, type UpiRegistrationState } from './UpiRegistrationFlow';

interface Props {
  event: {
    id: string; slug: string; title: string; description: string; sport: any; status: any; registrationMode: any;
    startDate: Date; venue: string | null; location: string | null; city: string | null; state: string | null;
    coverImage: string | null; upiId: string | null; upiPayeeName: string | null;
    registrationTypes: { price: number | null }[];
    league: { name: string; tagline: string | null; season: number | null; teamCount: number; pointsPerTeam: number; liveStreamUrl: string | null };
  } & Record<string, any>;
  user: any;
  isOwnerOrAdmin: boolean;
  usesUpi: boolean;
  upiData: {
    spotsLeft: number | null;
    prefill: { name: string; phone: string };
    existing: UpiRegistrationState | null;
    upiLink: string | null;
  } | null;
  upiRegistrationOpen: boolean;
  promo: EventPromo | null;
}

/** Full stadium-themed page for cricket league events (logo slam hero, scoreboard, the over, SIX!). */
export function CricketEventView({ event, user, isOwnerOrAdmin, usesUpi, upiData, upiRegistrationOpen, promo }: Props) {
  const league = event.league;
  const price = event.registrationTypes[0]?.price ?? 0;
  const purse = formatPoints(league.pointsPerTeam);
  const when = event.startDate;
  const dateLong = when.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const dateShort = when.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).toUpperCase();
  const time = when.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const place = event.venue || event.location || event.city || '';
  const shortPlace = place.split(',').slice(0, 2).join(',').trim();
  const base = `/events/${event.slug}/league`;
  // Only advertise the coupon while registration is open
  const deal = upiRegistrationOpen ? promo : null;
  const pay = deal ? deal.finalAmount : price;
  const dealEnds = deal
    ? new Date(deal.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
    : null;

  const facts = [
    deal
      ? { big: `₹${deal.finalAmount}`, small: `Early bird entry · ₹${price} after ${dealEnds}` }
      : { big: `₹${price}`, small: 'Entry per player' },
    { big: purse, small: 'Points purse per team' },
    { big: String(league.teamCount), small: 'Teams · mystery owners' },
    { big: upiData?.spotsLeft != null ? String(upiData.spotsLeft) : '1', small: upiData?.spotsLeft != null ? 'Spots left' : 'Trophy up for grabs' },
  ];

  const over = [
    { title: 'Register', body: 'Fill in your details, playing role and a photo for your player card.' },
    deal
      ? { title: `Pay ₹${deal.finalAmount}`, body: `Code ${deal.code} takes ₹${deal.discountAmount} off until ${dealEnds}. Scan the UPI QR, then upload the payment screenshot.` }
      : { title: `Pay ₹${price}`, body: 'Scan the UPI QR, then upload the payment screenshot. Coupon? Apply it first.' },
    { title: 'Get verified', body: 'We check the payment and your player card goes live on the league page.' },
    { title: 'Owners reveal', body: `${league.teamCount} team owners are revealed one by one. Who’s bidding for you?` },
    { title: 'The auction', body: `Owners bid for players with ${purse} points each. Every player goes under the hammer.` },
    { title: 'Match day', body: `${dateLong} at ${shortPlace}. Live scores on this site, streams on YouTube.` },
  ];

  const ticker = [
    `${league.name}${league.season ? ` · Season ${league.season}` : ''}`,
    dateShort,
    shortPlace,
    ...(deal ? [`Early bird ₹${deal.finalAmount} · code ${deal.code}`] : [`₹${price} entry`]),
    'Personalised jerseys',
    'Food & sports drinks',
    'Awards in multiple categories',
    `${purse} purse`,
    'Register · Get auctioned · Play',
  ];

  return (
    <main className={`${anton.variable} relative isolate min-h-screen overflow-x-clip text-white`}>
      <StadiumBackdrop />
      <ScrollBall />

      <div className="relative mx-auto max-w-5xl px-4 pt-5 sm:px-6 md:pt-8">
        {isOwnerOrAdmin && (
          <EventActions slug={event.slug} status={event.status} registrationMode={event.registrationMode} />
        )}

        {/* Hero */}
        <section className="overflow-hidden rounded-3xl shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
          <CricketHero logoUrl={event.coverImage} name={league.name} season={league.season} />
        </section>

        <Reveal className="mt-7 sm:mt-9">
          <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#f2c14e]">
            Box cricket · Auction league{event.city ? ` · ${event.city}` : ''}
          </div>
          <h1 className={`${t.display} mt-2 text-[2.9rem] leading-[0.95] sm:text-7xl`}>{league.name}</h1>
          {league.tagline && <p className="mt-3 text-lg text-white/70 sm:text-xl">{league.tagline}</p>}
          <div className="mt-5 flex flex-col gap-2 text-sm text-white/80 sm:flex-row sm:flex-wrap sm:gap-x-6">
            <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-[#f2c14e]" />{dateLong} · {time}</span>
            <span className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f2c14e]" />{place}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#register" className="rounded-full bg-[#f2c14e] px-6 py-3 text-sm font-black uppercase tracking-wider text-[#0b1530] shadow-[0_10px_30px_-10px_rgba(242,193,78,0.8)] transition hover:bg-[#ffd76e] active:scale-95">
              Register · {deal && <span className="mr-1 opacity-50 line-through">₹{price}</span>}₹{pay}
            </a>
            <Link href={base} className="rounded-full bg-white/10 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/20 active:scale-95">
              League hub
            </Link>
          </div>
        </Reveal>

        {deal && (
          <Reveal className="mt-8" from="zoom">
            <EarlyBirdBanner code={deal.code} price={price} finalAmount={deal.finalAmount} validUntil={deal.validUntil} />
          </Reveal>
        )}

        <Reveal className="mt-8" from="zoom">
          <Countdown to={when.toISOString()} />
        </Reveal>
      </div>

      <div className="mt-8">
        <LedTicker items={ticker} />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        {/* Key numbers */}
        <section className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {facts.map((f, i) => (
            <Reveal key={f.small} delay={i * 0.08} className={`${t.card} rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm sm:p-5`}>
              <div className={`${t.display} ${i === 1 ? t.shimmer : 'text-white'} text-4xl leading-none sm:text-5xl`}>{f.big}</div>
              <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/55">{f.small}</div>
            </Reveal>
          ))}
        </section>

        <Perks
          price={pay}
          extra={[{ emoji: '🍽️', title: 'Dinner on auction day', body: 'Players and owners eat together the night the bids fly.' }]}
        />

        {/* The over */}
        <section className="mt-16">
          <Reveal>
            <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#f2c14e]">How it works</div>
            <h2 className={`${t.display} mt-1 text-4xl sm:text-5xl`}>One over. Six balls.</h2>
          </Reveal>
          <ol className="relative mt-7 space-y-3">
            <div className={`absolute bottom-6 left-[21px] top-6 w-[2px] sm:left-[23px]`} style={{ backgroundImage: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.3) 0 8px, transparent 8px 16px)' }} aria-hidden />
            {over.map((o, i) => (
              <Reveal as="li" key={o.title} from="right" delay={0.05} className="relative flex items-start gap-4">
                <BowledBall n={i + 1} delay={0.1} />
                <div className={`${t.card} flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 sm:px-5 sm:py-4`}>
                  <div className="font-heading text-lg font-bold">{o.title}</div>
                  <p className="mt-0.5 text-sm leading-relaxed text-white/65">{o.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Register */}
        <section className="mt-14 scroll-mt-20">
          <Reveal>
            <SixHit caption="Tap to hit it again" />
            <h2 className={`${t.display} text-4xl sm:text-5xl`}>Your turn to bat</h2>
            <p className="mt-1 text-white/65">Register in two minutes. Your player card goes live once the payment is verified.</p>
          </Reveal>
          {deal && (
            <div className="mt-5">
              <EarlyBirdBanner compact code={deal.code} price={price} finalAmount={deal.finalAmount} validUntil={deal.validUntil} />
            </div>
          )}
          <div className="mt-6 text-charcoal">
            {usesUpi && upiData ? (
              <UpiRegistrationFlow
                event={{ slug: event.slug, title: event.title, sport: event.sport, upiId: event.upiId!, upiPayeeName: event.upiPayeeName }}
                price={price}
                signedIn={!!user}
                registrationOpen={upiRegistrationOpen}
                spotsLeft={upiData.spotsLeft}
                prefill={upiData.prefill}
                existing={upiData.existing}
                upiLink={upiData.upiLink}
                promoCode={deal?.code ?? null}
              />
            ) : (
              <EventRegistrationSection event={event as any} user={user} />
            )}
          </div>
        </section>

        {/* League hub */}
        <Reveal className="mt-12" from="zoom">
          <Link href={base} className={`${t.card} group relative flex items-center gap-4 overflow-hidden rounded-3xl border border-[#f2c14e]/30 bg-gradient-to-br from-[#13245a] to-[#0b1530] p-5 sm:p-7`}>
            <span className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#f2c14e]/15 blur-2xl" />
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f2c14e] text-3xl">🏆</span>
            <span className="relative min-w-0 flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-[0.25em] text-[#f2c14e]">League hub</span>
              <span className={`${t.display} block text-2xl sm:text-3xl`}>Players, owners &amp; live scores</span>
              <span className="block text-sm text-white/60">Player cards, mystery owners, auction results, fixtures and videos</span>
            </span>
            <ArrowRight className="relative h-6 w-6 shrink-0 text-[#f2c14e] transition group-hover:translate-x-1" />
          </Link>
        </Reveal>

        {/* About */}
        <section className="mt-14 grid gap-8 md:grid-cols-[1.4fr_1fr]">
          <Reveal from="left">
            <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#f2c14e]">About</div>
            <div className="mt-3 whitespace-pre-line border-l-2 border-[#f2c14e]/50 pl-5 text-base leading-relaxed text-white/80">
              {event.description}
            </div>
          </Reveal>
          <Reveal from="right" className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/50">Ground</div>
              <div className="mt-1 font-heading text-lg font-bold">{place}</div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}
                target="_blank" rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#f2c14e] hover:underline"
              >
                Open in Maps <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            {league.liveStreamUrl && (
              <a href={league.liveStreamUrl} target="_blank" rel="noopener noreferrer"
                className={`${t.card} flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5`}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600"><Youtube className="h-5 w-5" /></span>
                <span>
                  <span className="block font-heading font-bold">Last season on YouTube</span>
                  <span className="block text-sm text-white/60">Highlights now, live streams on match day</span>
                </span>
              </a>
            )}
          </Reveal>
        </section>

        {/* Sign-off */}
        <Reveal className="mt-16 text-center" from="zoom">
          <div className={`${t.display} text-5xl leading-none text-white/90 sm:text-7xl`}>See you on the pitch</div>
          <div className="mt-3 text-sm font-semibold uppercase tracking-[0.3em] text-[#f2c14e]">{dateShort} · {shortPlace}</div>
          <a href="#register" className="mt-6 inline-flex rounded-full bg-[#f2c14e] px-7 py-3 text-sm font-black uppercase tracking-wider text-[#0b1530] transition hover:bg-[#ffd76e] active:scale-95">
            Register now
          </a>
        </Reveal>
      </div>
      <div className="mt-16">
        <PitchEnd />
      </div>
    </main>
  );
}
