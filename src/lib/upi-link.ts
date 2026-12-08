// Pure (browser-safe) UPI deep-link builder. Re-exported from ./upi for server code.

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
