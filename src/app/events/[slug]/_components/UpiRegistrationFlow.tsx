'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import {
  Loader2, CheckCircle2, Clock, Camera, Copy, Smartphone, AlertTriangle, ShieldCheck, Pencil, Tag, X,
} from 'lucide-react';
import {
  PLAYER_ROLES, BATTING_HANDS, BOWLING_STYLES, TSHIRT_SIZES, ROLE_LABEL,
} from '@/lib/cricket';
import { uploadImage, UPLOAD_HINT } from '@/lib/client-upload';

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
  upiLink: string | null;
  /** Event coupon to pre-apply for new registrations (e.g. EARLYBIRD). */
  promoCode?: string | null;
}

type PayInfo = { registrationId: string; referenceCode: string; amount: number; upiLink: string };
type SavedRegistration = PayInfo & { free?: boolean };
type AppliedCoupon = { code: string; discountAmount: number; finalAmount: number };

const inputCls =
  'w-full rounded-xl border border-charcoal/15 bg-white px-4 py-2.5 text-sm focus:border-charcoal focus:outline-none focus:ring-4 focus:ring-charcoal/5 transition-all';
const labelCls = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/55';

export function UpiRegistrationFlow({
  event, price, signedIn, registrationOpen, spotsLeft, prefill, existing, upiLink, promoCode,
}: Props) {
  const router = useRouter();
  const isCricket = event.sport === 'CRICKET';
  const paymentStatus = existing?.payment?.status;

  const initialPay: PayInfo | null =
    existing && upiLink && existing.referenceCode && (paymentStatus === 'PENDING' || paymentStatus === 'FAILED')
      ? { registrationId: existing.id, referenceCode: existing.referenceCode, amount: existing.payment!.amount, upiLink }
      : null;

  const [pay, setPay] = useState<PayInfo | null>(initialPay);
  const [editing, setEditing] = useState(false);

  // ── Terminal states ───────────────────────────────────────────────
  if (existing?.status === 'CONFIRMED' || paymentStatus === 'COMPLETED') {
    return (
      <StatusCard tone="success" icon={<CheckCircle2 className="h-12 w-12 text-emerald-600" />} title="You're registered!">
        <PlayerCard reg={existing!} />
        <p className="mt-4 text-sm text-charcoal/70">
          Payment verified. We'll share auction and match-day updates on this page — keep an eye on it.
        </p>
      </StatusCard>
    );
  }

  if (paymentStatus === 'UNDER_REVIEW') {
    return (
      <StatusCard tone="info" icon={<Clock className="h-12 w-12 text-amber-600" />} title="Payment submitted — verifying">
        {existing!.payment!.upiUtr ? (
          <p className="text-sm text-charcoal/70">
            We've received your UTR <strong className="font-mono">{existing!.payment!.upiUtr}</strong> for reference{' '}
            <strong className="font-mono">{existing!.referenceCode}</strong>. We'll match it and confirm your spot, usually
            within 24 hours. This page will show "Registered" once done.
          </p>
        ) : (
          <p className="text-sm text-charcoal/70">
            Your coupon covers the full fee, so there's nothing to pay. The organiser will confirm your spot
            (reference <strong className="font-mono">{existing!.referenceCode}</strong>) shortly.
          </p>
        )}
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
      <div className="rounded-3xl border border-charcoal/10 bg-white p-6 text-center shadow-sm md:p-8">
        <h3 className="font-heading text-2xl font-bold text-charcoal">Register as a player</h3>
        <p className="mt-2 text-sm text-charcoal/65">
          Entry fee <strong>₹{price.toLocaleString('en-IN')}</strong>
          {spotsLeft != null && <> · {spotsLeft} spots left</>}. Sign in to fill your player profile and pay via UPI.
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

  if (pay && !editing) {
    return (
      <PaymentStep
        event={event}
        pay={pay}
        failureReason={existing?.payment?.status === 'FAILED' ? existing.payment.failureReason : null}
        onEdit={() => setEditing(true)}
        onSubmitted={() => router.refresh()}
      />
    );
  }

  return (
    <RegistrationFormStep
      event={event}
      promoCode={promoCode ?? null}
      price={price}
      spotsLeft={spotsLeft}
      isCricket={isCricket}
      initial={existing}
      prefill={prefill}
      onSaved={(p) => {
        setPay(p.free ? null : p);
        setEditing(false);
        router.refresh();
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────
function RegistrationFormStep({
  event, price, spotsLeft, isCricket, initial, prefill, onSaved, promoCode,
}: {
  event: Props['event'];
  promoCode: string | null;
  price: number;
  spotsLeft: number | null;
  isCricket: boolean;
  initial: UpiRegistrationState | null;
  prefill: Props['prefill'];
  onSaved: (p: SavedRegistration) => void;
}) {
  const a = initial?.formAnswers ?? {};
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
  const [photoUrl, setPhotoUrl] = useState<string | null>(initial?.photoUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      setPhotoUrl(await uploadImage(file, 'players'));
    } catch (e: any) {
      toast.error(e.message || 'Photo upload failed');
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCricket && !photoUrl) {
      toast.error('Please upload your photo — it is shown during the auction');
      return;
    }
    if (couponInput.trim() && couponInput.trim().toUpperCase() !== coupon?.code) {
      toast.error('Tap "Apply" to use your coupon code, or clear the field');
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: form.name,
        phone: form.phone,
        age: form.age,
        photoUrl: photoUrl ?? undefined,
        couponCode: coupon?.code,
        answers: isCricket
          ? {
              role: form.role, battingHand: form.battingHand, bowlingStyle: form.bowlingStyle,
              tshirtSize: form.tshirtSize, jerseyName: form.jerseyName, jerseyNumber: form.jerseyNumber,
              experience: form.experience,
            }
          : undefined,
      };
      const res = await fetch(`/api/events/${event.slug}/upi-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error?.message || 'Could not save registration');
      onSaved(data);
      toast.success(data.free ? 'Registered — waiting for organiser approval' : 'Details saved — complete your payment');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="register" className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/50">Step 1 of 2</p>
          <h3 className="font-heading text-2xl font-bold text-charcoal">Player registration</h3>
        </div>
        <div className="text-right">
          {coupon && <div className="text-sm text-charcoal/45 line-through">₹{price.toLocaleString('en-IN')}</div>}
          <div className="text-2xl font-bold text-charcoal">₹{total.toLocaleString('en-IN')}</div>
          {spotsLeft != null && <div className="text-xs text-charcoal/55">{spotsLeft} spots left</div>}
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-6">
        {isCricket && (
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-charcoal/20 bg-light-grey/40 transition hover:border-charcoal/40"
              aria-label="Upload player photo"
            >
              {uploading ? (
                <Loader2 className="h-6 w-6 animate-spin text-charcoal/50" />
              ) : photoUrl ? (
                <Image src={photoUrl} alt="Your photo" fill sizes="96px" className="object-cover" />
              ) : (
                <Camera className="h-7 w-7 text-charcoal/40" />
              )}
            </button>
            <div className="text-sm">
              <p className="font-semibold text-charcoal">Player photo *</p>
              <p className="text-charcoal/60">Clear, front-facing photo. Shown on your player card during the auction.</p>
              <p className="mt-0.5 text-xs text-charcoal/45">{UPLOAD_HINT}</p>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls}>Full name *</label><input required className={inputCls} value={form.name} onChange={set('name')} /></div>
          <div><label className={labelCls}>Mobile (WhatsApp) *</label><input required type="tel" inputMode="tel" autoComplete="tel" maxLength={18} className={inputCls} value={form.phone} onChange={set('phone')} placeholder="98765 43210" /></div>
          <div><label className={labelCls}>Age *</label><input required type="number" min={10} max={80} className={inputCls} value={form.age} onChange={set('age')} /></div>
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
                <select required className={inputCls} value={form.battingHand} onChange={set('battingHand')}>
                  {BATTING_HANDS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Bowling *</label>
                <select required className={inputCls} value={form.bowlingStyle} onChange={set('bowlingStyle')}>
                  <option value="">Select</option>
                  {BOWLING_STYLES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Jersey name *</label>
                <input required maxLength={14} className={`${inputCls} uppercase`} value={form.jerseyName} onChange={set('jerseyName')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={labelCls}>Number *</label><input required type="number" min={0} max={999} className={inputCls} value={form.jerseyNumber} onChange={set('jerseyNumber')} /></div>
                <div>
                  <label className={labelCls}>T-shirt *</label>
                  <select required className={inputCls} value={form.tshirtSize} onChange={set('tshirtSize')}>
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

        <button type="submit" disabled={saving || uploading || checkingCoupon || (isCricket && !form.role)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal px-6 py-4 font-bold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50">
          {saving ? <><Loader2 className="h-5 w-5 animate-spin" /> Saving…</> : total > 0 ? `Continue to payment · ₹${total.toLocaleString('en-IN')}` : 'Register with coupon'}
        </button>
      </form>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
function PaymentStep({
  event, pay, failureReason, onEdit, onSubmitted,
}: {
  event: Props['event'];
  pay: PayInfo;
  failureReason: string | null;
  onEdit: () => void;
  onSubmitted: () => void;
}) {
  const [utr, setUtr] = useState('');
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${what} copied`);
    } catch {
      toast.error('Could not copy');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofUrl) {
      toast.error('Please attach your payment screenshot');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/registrations/${pay.registrationId}/upi-proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ utr, proofUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error?.message || 'Could not submit');
      setDone(true);
      toast.success('Submitted! We will verify and confirm your spot.');
      onSubmitted();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <StatusCard tone="info" icon={<Clock className="h-12 w-12 text-amber-600" />} title="Payment submitted — verifying">
        <p className="text-sm text-charcoal/70">Thanks! We'll confirm your spot once we've matched your payment.</p>
      </StatusCard>
    );
  }

  return (
    <div id="register" className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/50">Step 2 of 2</p>
          <h3 className="font-heading text-2xl font-bold text-charcoal">Pay ₹{pay.amount.toLocaleString('en-IN')} via UPI</h3>
        </div>
        <button onClick={onEdit} className="flex items-center gap-1 text-sm font-semibold text-charcoal/60 hover:text-charcoal">
          <Pencil className="h-3.5 w-3.5" /> Edit details
        </button>
      </div>

      {failureReason && (
        <div className="mt-4 flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>We couldn't verify your last payment: {failureReason}. Please check and resubmit.</span>
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="mx-auto rounded-2xl border border-charcoal/10 bg-white p-4">
          <QRCodeSVG value={pay.upiLink} size={196} level="M" marginSize={0} />
          <p className="mt-2 text-center text-[11px] text-charcoal/55">Scan with GPay · PhonePe · Paytm</p>
        </div>
        <div className="space-y-3">
          <a href={pay.upiLink}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-charcoal px-5 py-3.5 font-bold text-white md:hidden">
            <Smartphone className="h-5 w-5" /> Pay with UPI app
          </a>
          <Row label="UPI ID" value={event.upiId} onCopy={() => copy(event.upiId, 'UPI ID')} />
          {event.upiPayeeName && <Row label="Name" value={event.upiPayeeName} />}
          <Row label="Amount" value={`₹${pay.amount.toLocaleString('en-IN')}`} />
          <Row label="Note / ref" value={pay.referenceCode} mono onCopy={() => copy(pay.referenceCode, 'Reference')} />
          <p className="text-xs text-charcoal/55">
            If you pay by typing the UPI ID, add <strong className="font-mono">{pay.referenceCode}</strong> in the payment note.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4 border-t border-charcoal/10 pt-6">
        <div>
          <label className={labelCls}>UPI transaction ID (UTR) *</label>
          <input required inputMode="numeric" className={`${inputCls} font-mono tracking-wider`} value={utr}
            onChange={(e) => setUtr(e.target.value)} placeholder="12-digit number, e.g. 412345678901" />
          <p className="mt-1 text-xs text-charcoal/55">
            Find it in your UPI app's payment details — GPay: "UPI transaction ID", PhonePe: "UTR" (not the ID starting with T), Paytm: "UPI Ref. No.".
          </p>
        </div>
        <div>
          <label className={labelCls}>Payment screenshot *</label>
          <label className={`flex cursor-pointer items-center gap-2 rounded-xl border border-dashed px-4 py-3 text-sm hover:border-charcoal/40 ${
            proofUrl ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-charcoal/25 text-charcoal/70'}`}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : proofUrl ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Camera className="h-4 w-4" />}
            {proofUrl ? 'Screenshot attached — tap to change' : 'Attach screenshot of the successful payment'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                setUploading(true);
                try { setProofUrl(await uploadImage(f, 'payments', 2000)); }
                catch (err: any) { toast.error(err.message); }
                finally { setUploading(false); }
              }} />
          </label>
        </div>
        <p className="-mt-2 text-xs text-charcoal/55">Required. It should show the amount, date and UPI transaction ID. {UPLOAD_HINT}.</p>
        <button type="submit" disabled={submitting || uploading || !proofUrl}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-700 disabled:opacity-50">
          {submitting ? <><Loader2 className="h-5 w-5 animate-spin" /> Submitting…</> : "I've paid — submit for verification"}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-charcoal/50">
          <ShieldCheck className="h-3.5 w-3.5" /> Your spot is confirmed once the organiser verifies the payment.
        </p>
      </form>
    </div>
  );
}

function Row({ label, value, mono, onCopy }: { label: string; value: string; mono?: boolean; onCopy?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-light-grey/50 px-4 py-2.5">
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
    <div id="register" className={`rounded-3xl border-2 p-6 text-center md:p-8 ${cls}`}>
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
