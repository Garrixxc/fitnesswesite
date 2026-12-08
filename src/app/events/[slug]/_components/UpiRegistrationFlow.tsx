'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import {
  Loader2, CheckCircle2, Clock, Camera, Copy, Smartphone, AlertTriangle, ShieldCheck, Tag, X, ImagePlus,
} from 'lucide-react';
import {
  PLAYER_ROLES, BATTING_HANDS, BOWLING_STYLES, TSHIRT_SIZES, ROLE_LABEL,
} from '@/lib/cricket';
import { uploadImage, UPLOAD_HINT } from '@/lib/client-upload';
import { buildUpiLink } from '@/lib/upi-link';

export type UpiRegistrationState = {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'WAITLISTED';
  referenceCode: string | null;
  name: string;
  phone: string;
  age: number | null;
  photoUrl: string | null;
  formAnswers: Record<string, any> | null;
  discountAmount?: number | null;
  discountCode?: { code: string } | null;
  payment: {
    status: 'PENDING' | 'UNDER_REVIEW' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
    amount: number;
    upiUtr: string | null;
    failureReason: string | null;
  } | null;
};

interface Props {
  event: { slug: string; title: string; sport: string; upiId: string; upiPayeeName: string | null };
  price: number;
  signedIn: boolean;
  registrationOpen: boolean;
  spotsLeft: number | null;
  prefill: { name: string; phone: string };
  existing: UpiRegistrationState | null;
  /** Event coupon to pre-apply for new registrations (e.g. EARLYBIRD). */
  promoCode?: string | null;
}

type AppliedCoupon = { code: string; discountAmount: number; finalAmount: number };

const inputCls =
  'w-full rounded-xl border border-charcoal/15 bg-white px-4 py-2.5 text-sm focus:border-charcoal focus:outline-none focus:ring-4 focus:ring-charcoal/5 transition-all';
const labelCls = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/55';

/**
 * Manual-UPI registration on ONE page: details → pay → screenshot → submit.
 * Nothing is saved until the whole form (with the payment screenshot) is submitted.
 * The organiser then approves it in Admin → Registrations; only then is the player confirmed.
 */
export function UpiRegistrationFlow({
  event, price, signedIn, registrationOpen, spotsLeft, prefill, existing, promoCode,
}: Props) {
  const router = useRouter();
  const paymentStatus = existing?.payment?.status;
  const [submitted, setSubmitted] = useState(false);

  if (existing?.status === 'CONFIRMED') {
    return (
      <StatusCard tone="success" icon={<CheckCircle2 className="h-12 w-12 text-emerald-600" />} title="You're in!">
        <PlayerCard reg={existing} />
        <p className="mt-4 text-sm text-charcoal/70">
          The organiser has approved your registration. Your player card is live on the league page.
        </p>
      </StatusCard>
    );
  }

  if (submitted || paymentStatus === 'UNDER_REVIEW') {
    return (
      <StatusCard tone="info" icon={<Clock className="h-12 w-12 text-amber-600" />} title="Submitted — waiting for approval">
        {existing && <PlayerCard reg={existing} />}
        <p className="mt-4 text-sm text-charcoal/70">
          We have your details and payment screenshot. The organiser will check the payment and approve you,
          usually within 24 hours. Your player card goes up on the league page once approved.
        </p>
      </StatusCard>
    );
  }

  if (!registrationOpen) {
    return (
      <StatusCard tone="muted" icon={<span className="text-4xl">🔒</span>} title="Registrations closed">
        <p className="text-sm text-charcoal/70">Player registrations for this event are closed.</p>
      </StatusCard>
    );
  }

  if (!signedIn) {
    return (
      <div id="register" className="rounded-3xl border border-charcoal/10 bg-white p-6 text-center shadow-sm md:p-8">
        <h3 className="font-heading text-2xl font-bold text-charcoal">Register as a player</h3>
        <p className="mt-2 text-sm text-charcoal/65">
          Entry fee <strong>₹{price.toLocaleString('en-IN')}</strong>
          {spotsLeft != null && <> · {spotsLeft} spots left</>}. Sign in with Google, then fill one form: your details,
          the UPI payment and a screenshot of it.
        </p>
        <button
          onClick={() => router.push(`/signin?callbackUrl=${encodeURIComponent(`/events/${event.slug}#register`)}`)}
          className="mt-6 w-full rounded-2xl bg-charcoal px-6 py-4 font-bold text-white shadow-lg transition hover:opacity-90"
        >
          Sign in to register
        </button>
      </div>
    );
  }

  return (
    <RegistrationForm
      event={event}
      price={price}
      spotsLeft={spotsLeft}
      initial={existing}
      prefill={prefill}
      promoCode={promoCode ?? null}
      rejectedReason={paymentStatus === 'FAILED' ? existing?.payment?.failureReason ?? 'Payment could not be verified' : null}
      onSubmitted={() => {
        setSubmitted(true);
        document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        router.refresh();
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────
function RegistrationForm({
  event, price, spotsLeft, initial, prefill, promoCode, rejectedReason, onSubmitted,
}: {
  event: Props['event'];
  price: number;
  spotsLeft: number | null;
  initial: UpiRegistrationState | null;
  prefill: Props['prefill'];
  promoCode: string | null;
  rejectedReason: string | null;
  onSubmitted: () => void;
}) {
  const isCricket = event.sport === 'CRICKET';
  const a = initial?.formAnswers ?? {};

  // ── Coupon ──
  const initialDiscount = initial?.discountCode && initial.discountAmount ? initial.discountAmount : 0;
  const [couponInput, setCouponInput] = useState(initial?.discountCode?.code ?? '');
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(
    initial?.discountCode && initialDiscount
      ? { code: initial.discountCode.code, discountAmount: initialDiscount, finalAmount: Math.max(0, price - initialDiscount) }
      : null,
  );
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const total = coupon ? coupon.finalAmount : price;

  const applyCoupon = async (codeArg?: string, silent = false) => {
    const code = (codeArg ?? couponInput).trim();
    if (!code) return;
    setCheckingCoupon(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/coupon`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error?.message || 'This coupon code is not valid');
      setCoupon({ code: data.code, discountAmount: data.discountAmount, finalAmount: data.finalAmount });
      setCouponInput(data.code);
      toast.success(`${silent ? 'Early bird applied' : 'Coupon applied'} — you save ₹${data.discountAmount.toLocaleString('en-IN')}`);
    } catch (err: any) {
      setCoupon(null);
      if (silent) setCouponInput('');
      else toast.error(err.message);
    } finally {
      setCheckingCoupon(false);
    }
  };
  const removeCoupon = () => { setCoupon(null); setCouponInput(''); };

  // Pre-apply the advertised event coupon once, unless this registration already has one.
  const autoApplied = useRef(false);
  useEffect(() => {
    if (autoApplied.current || !promoCode || initial?.discountCode) return;
    autoApplied.current = true;
    applyCoupon(promoCode, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoCode]);

  // The promo banner's "Use code" button asks the form to apply its code.
  useEffect(() => {
    const onApply = (e: Event) => {
      const code = (e as CustomEvent<string>).detail;
      if (code && coupon?.code !== code.toUpperCase()) applyCoupon(code);
    };
    window.addEventListener('apply-coupon', onApply);
    return () => window.removeEventListener('apply-coupon', onApply);
  });

  // ── Details ──
  const [form, setForm] = useState({
    name: initial?.name || prefill.name,
    phone: initial?.phone || prefill.phone,
    age: initial?.age?.toString() ?? '',
    role: a.role ?? '',
    battingHand: a.battingHand ?? 'RIGHT',
    bowlingStyle: a.bowlingStyle ?? '',
    tshirtSize: a.tshirtSize ?? '',
    jerseyName: a.jerseyName ?? '',
    jerseyNumber: a.jerseyNumber?.toString() ?? '',
    experience: a.experience ?? '',
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const [photoUrl, setPhotoUrl] = useState<string | null>(initial?.photoUrl ?? null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const onPhoto = async (file?: File) => {
    if (!file) return;
    setUploadingPhoto(true);
    try { setPhotoUrl(await uploadImage(file, 'players')); }
    catch (e: any) { toast.error(e.message || 'Photo upload failed'); }
    finally { setUploadingPhoto(false); }
  };

  // ── Payment proof ──
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [utr, setUtr] = useState('');
  const onProof = async (file?: File) => {
    if (!file) return;
    setUploadingProof(true);
    try { setProofUrl(await uploadImage(file, 'payments', 2000)); }
    catch (e: any) { toast.error(e.message || 'Screenshot upload failed'); }
    finally { setUploadingProof(false); }
  };

  const needsPayment = total > 0;
  const upiLink = useMemo(
    () => buildUpiLink({
      upiId: event.upiId,
      payeeName: event.upiPayeeName,
      amount: total,
      note: `${event.title} ${form.name}`.trim(),
    }),
    [event.upiId, event.upiPayeeName, event.title, total, form.name],
  );

  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(`${what} copied`); }
    catch { toast.error('Could not copy'); }
  };

  // What's still missing — shown above the submit button so nobody wonders why it's disabled.
  const missing: string[] = [];
  if (isCricket && !photoUrl) missing.push('your photo');
  if (form.name.trim().length < 2) missing.push('name');
  if (form.phone.replace(/\D/g, '').length < 10) missing.push('mobile number');
  if (!form.age) missing.push('age');
  if (isCricket) {
    if (!form.role) missing.push('playing role');
    if (!form.bowlingStyle) missing.push('bowling');
    if (!form.jerseyName.trim()) missing.push('jersey name');
    if (form.jerseyNumber === '') missing.push('jersey number');
    if (!form.tshirtSize) missing.push('T-shirt size');
  }
  if (needsPayment && !proofUrl) missing.push('payment screenshot');

  const [saving, setSaving] = useState(false);
  const busy = saving || uploadingPhoto || uploadingProof || checkingCoupon;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (missing.length) {
      toast.error(`Still needed: ${missing.join(', ')}`);
      return;
    }
    if (couponInput.trim() && couponInput.trim().toUpperCase() !== coupon?.code) {
      toast.error('Tap "Apply" to use your coupon code, or clear the field');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${event.slug}/upi-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          age: form.age,
          photoUrl: photoUrl ?? undefined,
          couponCode: coupon?.code,
          proofUrl: proofUrl ?? undefined,
          utr: utr.trim() || undefined,
          expectedAmount: total,
          answers: isCricket
            ? {
                role: form.role, battingHand: form.battingHand, bowlingStyle: form.bowlingStyle,
                tshirtSize: form.tshirtSize, jerseyName: form.jerseyName, jerseyNumber: form.jerseyNumber,
                experience: form.experience,
              }
            : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error?.message || 'Could not submit your registration');
      toast.success('Registration submitted — waiting for the organiser to approve');
      onSubmitted();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="register" className="scroll-mt-24 rounded-3xl border border-charcoal/10 bg-white p-5 shadow-sm sm:p-6 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/50">Player registration</p>
          <h3 className="font-heading text-2xl font-bold text-charcoal">One form. Three parts.</h3>
        </div>
        <div className="text-right">
          {coupon && <div className="text-sm text-charcoal/45 line-through">₹{price.toLocaleString('en-IN')}</div>}
          <div className="text-2xl font-bold text-charcoal">₹{total.toLocaleString('en-IN')}</div>
          {spotsLeft != null && <div className="text-xs text-charcoal/55">{spotsLeft} spots left</div>}
        </div>
      </div>

      <ol className="mt-4 grid grid-cols-4 gap-1.5 text-center text-[10px] font-bold uppercase leading-tight tracking-wider text-charcoal/55 sm:text-[11px]">
        {['Your details', needsPayment ? 'Pay by UPI' : 'Coupon', needsPayment ? 'Upload screenshot' : 'Submit', 'Organiser approves'].map((t, i) => (
          <li key={t} className={`rounded-lg px-1 py-2 ${i === 3 ? 'bg-emerald-50 text-emerald-800' : 'bg-light-grey/70'}`}>
            <span className="block text-sm font-black">{i + 1}</span>{t}
          </li>
        ))}
      </ol>

      {rejectedReason && (
        <div className="mt-5 flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            The organiser couldn&apos;t verify your last payment: <strong>{rejectedReason}</strong>. Check the details below,
            attach the correct screenshot and submit again.
          </span>
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-8" noValidate>
        {/* 1 — details */}
        <section className="space-y-5">
          <PartHead n={1} title="Your details" />
          {isCricket && (
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => photoRef.current?.click()}
                className={`relative flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition hover:border-charcoal/40 ${photoUrl ? 'border-emerald-400' : 'border-charcoal/20 bg-light-grey/40'}`}
                aria-label="Upload player photo">
                {uploadingPhoto ? <Loader2 className="h-6 w-6 animate-spin text-charcoal/50" />
                  : photoUrl ? <Image src={photoUrl} alt="Your photo" fill sizes="96px" className="object-cover" />
                  : <Camera className="h-7 w-7 text-charcoal/40" />}
              </button>
              <div className="text-sm">
                <p className="font-semibold text-charcoal">Player photo *</p>
                <p className="text-charcoal/60">Clear, front-facing photo. Goes on your player card.</p>
                <p className="mt-0.5 text-xs text-charcoal/45">{UPLOAD_HINT}</p>
                <input ref={photoRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                  onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Full name *</label><input className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" /></div>
            <div><label className={labelCls}>Mobile (WhatsApp) *</label><input type="tel" inputMode="tel" autoComplete="tel" maxLength={18} className={inputCls} value={form.phone} onChange={set('phone')} placeholder="98765 43210" /></div>
            <div><label className={labelCls}>Age *</label><input type="number" inputMode="numeric" min={10} max={80} className={inputCls} value={form.age} onChange={set('age')} /></div>
          </div>

          {isCricket && (
            <>
              <div>
                <label className={labelCls}>Playing role *</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PLAYER_ROLES.map((r) => (
                    <button key={r.value} type="button" onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                      className={`rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${
                        form.role === r.value ? 'border-charcoal bg-charcoal text-white' : 'border-charcoal/15 hover:border-charcoal/35'
                      }`}>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Batting *</label>
                  <select className={inputCls} value={form.battingHand} onChange={set('battingHand')}>
                    {BATTING_HANDS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Bowling *</label>
                  <select className={inputCls} value={form.bowlingStyle} onChange={set('bowlingStyle')}>
                    <option value="">Select</option>
                    {BOWLING_STYLES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Name on jersey *</label>
                  <input maxLength={14} className={`${inputCls} uppercase`} value={form.jerseyName} onChange={set('jerseyName')} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>Number *</label><input type="number" inputMode="numeric" min={0} max={999} className={inputCls} value={form.jerseyNumber} onChange={set('jerseyNumber')} /></div>
                  <div>
                    <label className={labelCls}>T-shirt *</label>
                    <select className={inputCls} value={form.tshirtSize} onChange={set('tshirtSize')}>
                      <option value="">Size</option>
                      {TSHIRT_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Cricket experience (optional)</label>
                  <textarea rows={2} maxLength={300} className={inputCls} value={form.experience} onChange={set('experience')}
                    placeholder="Tournaments played, best performance, etc." />
                </div>
              </div>
            </>
          )}
        </section>

        {/* 2 — coupon + pay */}
        <section className="space-y-4 border-t border-charcoal/10 pt-7">
          <PartHead n={2} title={needsPayment ? `Pay ₹${total.toLocaleString('en-IN')} by UPI` : 'Coupon'} />
          <div>
            <label className={labelCls}>Coupon code (optional)</label>
            {coupon ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm">
                <span className="flex items-center gap-2 font-semibold text-emerald-800">
                  <Tag className="h-4 w-4" /> <span className="font-mono">{coupon.code}</span> · −₹{coupon.discountAmount.toLocaleString('en-IN')}
                </span>
                <button type="button" onClick={removeCoupon} aria-label="Remove coupon" className="text-emerald-800/70 hover:text-emerald-900">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input className={`${inputCls} font-mono uppercase`} value={couponInput} maxLength={40}
                  onChange={(e) => setCouponInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }}
                  placeholder="Have a code?" />
                <button type="button" onClick={() => applyCoupon()} disabled={checkingCoupon || !couponInput.trim()}
                  className="shrink-0 rounded-xl border-2 border-charcoal px-4 text-sm font-bold text-charcoal transition hover:bg-charcoal hover:text-white disabled:opacity-40">
                  {checkingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                </button>
              </div>
            )}
          </div>

          {needsPayment ? (
            <div className="grid gap-5 rounded-2xl bg-light-grey/50 p-4 sm:p-5 md:grid-cols-[auto_1fr] md:items-center">
              <div className="mx-auto rounded-2xl border border-charcoal/10 bg-white p-3">
                <QRCodeSVG value={upiLink} size={184} level="M" marginSize={0} />
                <p className="mt-2 text-center text-[11px] text-charcoal/55">Scan with GPay · PhonePe · Paytm</p>
              </div>
              <div className="space-y-2.5">
                <a href={upiLink}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal px-5 py-3.5 font-bold text-white md:hidden">
                  <Smartphone className="h-5 w-5" /> Pay ₹{total.toLocaleString('en-IN')} in UPI app
                </a>
                <Row label="Amount" value={`₹${total.toLocaleString('en-IN')}`} />
                <Row label="UPI ID" value={event.upiId} onCopy={() => copy(event.upiId, 'UPI ID')} />
                {event.upiPayeeName && <Row label="Name" value={event.upiPayeeName} />}
                <p className="text-xs leading-relaxed text-charcoal/60">
                  Pay exactly <strong>₹{total.toLocaleString('en-IN')}</strong>, then come back here and upload the screenshot below.
                  Keep this page open while you pay.
                </p>
              </div>
            </div>
          ) : (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              Your coupon covers the full fee, so there&apos;s nothing to pay.
            </p>
          )}
        </section>

        {/* 3 — proof */}
        {needsPayment && (
          <section className="space-y-4 border-t border-charcoal/10 pt-7">
            <PartHead n={3} title="Upload payment screenshot" />
            <label className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition hover:border-charcoal/40 ${
              proofUrl ? 'border-emerald-400 bg-emerald-50' : 'border-charcoal/20'}`}>
              <span className={`relative flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl ${proofUrl ? '' : 'bg-light-grey'}`}>
                {uploadingProof ? <Loader2 className="h-5 w-5 animate-spin text-charcoal/50" />
                  // eslint-disable-next-line @next/next/no-img-element
                  : proofUrl ? <img src={proofUrl} alt="Payment screenshot" className="h-full w-full object-cover" />
                  : <ImagePlus className="h-6 w-6 text-charcoal/40" />}
              </span>
              <span className="text-sm">
                <span className={`block font-semibold ${proofUrl ? 'text-emerald-800' : 'text-charcoal'}`}>
                  {proofUrl ? 'Screenshot attached — tap to change' : 'Attach payment screenshot *'}
                </span>
                <span className="block text-charcoal/60">It should show ₹{total.toLocaleString('en-IN')}, the date and &quot;Paid&quot; / &quot;Successful&quot;.</span>
                <span className="block text-xs text-charcoal/45">{UPLOAD_HINT}</span>
              </span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                onChange={(e) => { onProof(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
            <div>
              <label className={labelCls}>UPI transaction ID / UTR (optional)</label>
              <input inputMode="numeric" className={`${inputCls} font-mono tracking-wider`} value={utr}
                onChange={(e) => setUtr(e.target.value)} placeholder="12-digit number, if you can find it" />
              <p className="mt-1 text-xs text-charcoal/55">
                Helps us match your payment faster. GPay: &quot;UPI transaction ID&quot;, PhonePe: &quot;UTR&quot;, Paytm: &quot;UPI Ref. No.&quot;
              </p>
            </div>
          </section>
        )}

        <div className="space-y-3 border-t border-charcoal/10 pt-6">
          {missing.length > 0 && (
            <p className="rounded-xl bg-light-grey/70 px-4 py-2.5 text-xs text-charcoal/65">
              <strong className="text-charcoal">Still needed:</strong> {missing.join(', ')}
            </p>
          )}
          <button type="submit" disabled={busy || missing.length > 0}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-700 disabled:bg-charcoal/30 disabled:shadow-none">
            {saving ? <><Loader2 className="h-5 w-5 animate-spin" /> Submitting…</> : 'Submit registration'}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-charcoal/50">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" /> The organiser checks your payment and approves you. Your player card goes live after that.
          </p>
        </div>
      </form>
    </div>
  );
}

function PartHead({ n, title }: { n: number; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-charcoal text-sm font-black text-white">{n}</span>
      <h4 className="font-heading text-lg font-bold text-charcoal">{title}</h4>
    </div>
  );
}

function Row({ label, value, mono, onCopy }: { label: string; value: string; mono?: boolean; onCopy?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-2.5">
      <span className="text-xs font-bold uppercase tracking-wider text-charcoal/50">{label}</span>
      <span className={`flex min-w-0 items-center gap-2 text-sm font-semibold text-charcoal ${mono ? 'font-mono' : ''}`}>
        <span className="truncate">{value}</span>
        {onCopy && (
          <button type="button" onClick={onCopy} aria-label={`Copy ${label}`} className="text-charcoal/50 hover:text-charcoal">
            <Copy className="h-4 w-4" />
          </button>
        )}
      </span>
    </div>
  );
}

function StatusCard({ tone, icon, title, children }: {
  tone: 'success' | 'info' | 'muted'; icon: React.ReactNode; title: string; children: React.ReactNode;
}) {
  const cls = {
    success: 'border-emerald-500/25 bg-emerald-50',
    info: 'border-amber-400/30 bg-amber-50',
    muted: 'border-charcoal/10 bg-light-grey/50',
  }[tone];
  return (
    <div id="register" className={`scroll-mt-24 rounded-3xl border-2 p-6 text-center md:p-8 ${cls}`}>
      <div className="flex justify-center">{icon}</div>
      <h3 className="mt-3 font-heading text-2xl font-bold text-charcoal">{title}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function PlayerCard({ reg }: { reg: UpiRegistrationState }) {
  const a = reg.formAnswers ?? {};
  return (
    <div className="mx-auto mt-4 flex max-w-xs items-center gap-4 rounded-2xl bg-white p-3 text-left shadow-sm">
      {reg.photoUrl && (
        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl">
          <Image src={reg.photoUrl} alt={reg.name} fill sizes="56px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0">
        <div className="truncate font-bold text-charcoal">{reg.name}</div>
        {a.role && <div className="text-sm text-charcoal/65">{ROLE_LABEL[a.role] ?? a.role}{a.jerseyNumber != null && ` · #${a.jerseyNumber}`}</div>}
      </div>
    </div>
  );
}
