// src/lib/upi.ts
// Manual UPI (GPay / PhonePe / Paytm) payments for events without a payment gateway.
// Flow: player registers → we show a QR / deep link with amount + reference code →
// player pays and submits the 12-digit UTR → admin matches it in their UPI app and verifies.

import { randomInt } from 'crypto';

// No 0/O/1/I so codes are easy to read off a phone screen.
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Short, human-readable code the player puts in the UPI note, e.g. "AC-7K3M9Q". */
export function generateReferenceCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) code += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return `AC-${code}`;
}

/** UPI IDs look like name@bank. */
export const UPI_ID_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,64}$/;

/** UPI UTR / transaction reference: 12 digits. Strips spaces people paste in. */
export function normalizeUtr(raw: string): string | null {
  const digits = raw.replace(/[\s-]/g, '');
  return /^\d{12}$/.test(digits) ? digits : null;
}

/**
 * Standard UPI deep link. Opens any UPI app on mobile with payee, amount and note filled in;
 * the same string encoded as a QR works when scanned from GPay/PhonePe/Paytm.
 */
export function buildUpiLink(opts: {
  upiId: string;
  payeeName?: string | null;
  amount: number; // rupees
  note: string;
}): string {
  const params = new URLSearchParams({
    pa: opts.upiId,
    pn: (opts.payeeName || 'AthleteCult').slice(0, 50),
    am: opts.amount.toFixed(2),
    cu: 'INR',
    tn: opts.note.slice(0, 80),
  });
  // UPI apps expect %20 not + for spaces.
  return `upi://pay?${params.toString().replace(/\+/g, '%20')}`;
}
