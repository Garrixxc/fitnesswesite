import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { prisma } from '@/lib/prisma';
import { formatPoints } from '@/lib/league';
import { getEventPromo } from '@/lib/discount';

export const runtime = 'nodejs';

const W = 1200;
const H = 630;
const GOLD = '#f2c14e';
const NAVY = '#0b1530';

const fontDir = path.join(process.cwd(), 'src/assets/fonts');
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: 'normal' }[]> | null = null;
function loadFonts() {
  fonts ??= Promise.all([
    readFile(path.join(fontDir, 'Anton.woff')).then((data) => ({ name: 'Anton', data, weight: 400 as const, style: 'normal' as const })),
    readFile(path.join(fontDir, 'Outfit-400.woff')).then((data) => ({ name: 'Outfit', data, weight: 400 as const, style: 'normal' as const })),
    readFile(path.join(fontDir, 'Outfit-700.woff')).then((data) => ({ name: 'Outfit', data, weight: 700 as const, style: 'normal' as const })),
  ]);
  return fonts;
}

/** Logo as a small PNG data URL (keeps the card light and avoids remote fetches inside the renderer). */
async function logoDataUrl(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const png = await sharp(Buffer.from(await res.arrayBuffer())).resize(520, 520, { fit: 'contain', background: '#ffffff' }).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
  } catch {
    return null;
  }
}

/**
 * 1200×630 share card for league events (WhatsApp / Instagram / X link previews).
 * Served as a JPEG well under WhatsApp's ~300 KB preview limit.
 */
export async function GET(_req: Request, props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const event = await prisma.event.findUnique({
    where: { slug },
    select: {
      id: true, title: true, startDate: true, registrationDeadline: true, venue: true, location: true, city: true, coverImage: true, status: true,
      registrationTypes: { select: { price: true }, orderBy: { price: 'asc' }, take: 1 },
      league: { select: { name: true, season: true, pointsPerTeam: true } },
    },
  });
  if (!event || !event.league || event.status !== 'PUBLISHED') return new Response('Not found', { status: 404 });

  const price = event.registrationTypes[0]?.price;
  const open = (event.registrationDeadline ?? event.startDate) > new Date();
  const [fontList, logo, promo] = await Promise.all([
    loadFonts(),
    logoDataUrl(event.coverImage),
    open && price ? getEventPromo(prisma, event.id, price) : Promise.resolve(null),
  ]);
  const promoEnds = promo
    ? new Date(promo.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
    : null;
  const name = event.league.name;
  const season = event.league.season;
  const date = event.startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const venue = (event.venue || event.location || event.city || '').split(',').slice(0, 2).join(',');

  const stripes = Array.from({ length: 12 }, (_, i) => (
    <div key={i} style={{ flex: 1, height: '100%', background: i % 2 ? '#2f7d3a' : '#378a43' }} />
  ));

  const img = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', position: 'relative', background: NAVY, fontFamily: 'Outfit', color: '#fff' }}>
        {/* floodlit sky */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', background: 'radial-gradient(70% 90% at 30% 20%, #23408f 0%, #13245a 45%, #0b1530 80%)' }} />
        <div style={{ position: 'absolute', left: -120, top: -260, width: 460, height: 900, display: 'flex', transform: 'rotate(-28deg)', background: 'linear-gradient(180deg, rgba(255,250,220,0.18), rgba(255,250,220,0))' }} />
        <div style={{ position: 'absolute', right: -120, top: -260, width: 460, height: 900, display: 'flex', transform: 'rotate(28deg)', background: 'linear-gradient(180deg, rgba(255,250,220,0.14), rgba(255,250,220,0))' }} />
        {/* outfield */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, display: 'flex' }}>{stripes}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 118, height: 4, display: 'flex', background: 'rgba(255,255,255,0.75)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, display: 'flex', background: 'linear-gradient(180deg, rgba(11,21,48,0) 0%, rgba(11,21,48,0.55) 100%)' }} />

        {/* stumps */}
        <div style={{ position: 'absolute', right: 70, bottom: 64, display: 'flex', gap: 9 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 11, height: 96, borderRadius: 5, background: GOLD, display: 'flex' }} />)}
        </div>

        {promo ? (
          <div style={{ position: 'absolute', top: 76, right: -86, width: 460, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: 'rotate(38deg)', background: '#d62828', padding: '10px 0', boxShadow: '0 10px 24px rgba(0,0,0,0.4)', borderTop: `3px solid ${GOLD}`, borderBottom: `3px solid ${GOLD}` }}>
            <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'Anton', fontSize: 28, letterSpacing: 2, color: '#fff' }}>
              EARLY BIRD · <Rupee color="#fff" size={24} />{promo.discountAmount} OFF
            </div>
          </div>
        ) : null}

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%', height: 510, padding: '0 64px', gap: 56 }}>
          {/* logo badge */}
          <div style={{ display: 'flex', width: 360, height: 360, flexShrink: 0, borderRadius: 64, background: '#fff', border: `6px solid ${GOLD}`, boxShadow: '0 30px 60px rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by satori, not the browser */}
            {logo ? <img src={logo} alt="" width={340} height={340} style={{ objectFit: 'contain' }} /> : <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 120, color: NAVY }}>NPL</div>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            {season ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, letterSpacing: 10, color: GOLD }}>SEASON</div>
                <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 64, lineHeight: 1, color: GOLD }}>{season}</div>
              </div>
            ) : null}
            <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: name.length > 22 ? 78 : 92, lineHeight: 1.02, textTransform: 'uppercase', marginTop: 6 }}>{name}</div>
            <div style={{ display: 'flex', fontSize: 28, color: 'rgba(255,255,255,0.78)', marginTop: 14 }}>Box cricket auction league · {formatPoints(event.league.pointsPerTeam)} purse per team</div>
            <div style={{ display: 'flex', gap: 14, marginTop: 26 }}>
              <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, padding: '10px 22px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.25)' }}>{date}</div>
              {venue ? <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, padding: '10px 22px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.25)' }}>{venue}</div> : null}
            </div>
          </div>
        </div>

        {/* bottom bar on the grass */}
        <div style={{ position: 'absolute', left: 64, right: 200, bottom: 34, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 30, fontWeight: 700, color: NAVY, background: GOLD, padding: '12px 28px', borderRadius: 999 }}>
            {price ? (
              <>
                Register now ·
                {promo ? (
                  <div style={{ display: 'flex', alignItems: 'center', marginLeft: 10, opacity: 0.5, textDecoration: 'line-through' }}>
                    <Rupee color={NAVY} size={22} />{price}
                  </div>
                ) : null}
                <div style={{ display: 'flex', alignItems: 'center', marginLeft: 10 }}>
                  <Rupee color={NAVY} size={26} />{promo ? promo.finalAmount : price}
                </div>
              </>
            ) : 'Register now'}
          </div>
          {promo ? (
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: '#fff' }}>
              Code&nbsp;<span style={{ color: GOLD }}>{promo.code}</span>&nbsp;· till {promoEnds}
            </div>
          ) : (
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>athletecult.com</div>
          )}
        </div>
      </div>
    ),
    { width: W, height: H, fonts: fontList },
  );

  const jpeg = await sharp(Buffer.from(await img.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Content-Length': String(jpeg.length),
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}

/** The fonts have no ₹ glyph, so draw it (lucide "indian-rupee" paths). */
function Rupee({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 1 }}>
      <path d="M6 3h12" /><path d="M6 8h12" /><path d="m6 13 8.5 8" /><path d="M6 13h3" /><path d="M9 13c6.667 0 6.667-10 0-10" />
    </svg>
  );
}
