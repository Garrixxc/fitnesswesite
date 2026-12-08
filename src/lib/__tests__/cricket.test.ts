import { describe, it, expect } from 'vitest';
import { normalizeIndianMobile, CricketRegistrationSchema } from '../cricket';

const base = {
  name: 'Rohit Player', age: '25', photoUrl: 'https://example.com/p.jpg',
  answers: { role: 'BATSMAN', battingHand: 'RIGHT', bowlingStyle: 'NONE', tshirtSize: 'M', jerseyName: 'RO', jerseyNumber: '45' },
};
const phoneOk = (phone: string) => CricketRegistrationSchema.safeParse({ ...base, phone });

describe('Indian mobile numbers', () => {
  it('accepts every common way of typing a valid number', () => {
    for (const p of [
      '9876543210', '98765 43210', '98765-43210', '+91 98765 43210', '+919876543210', '919876543210',
      '09876543210', '(+91) 98765.43210', ' 9876543210 ', '+91-98765-43210', '98765 43210',
    ]) {
      const r = phoneOk(p);
      expect(r.success, p).toBe(true);
      if (r.success) expect(r.data.phone).toBe('9876543210');
    }
  });

  it('keeps real numbers that start with 91 or 90', () => {
    expect(normalizeIndianMobile('9123456789')).toBe('9123456789');
    expect(phoneOk('9123456789').success).toBe(true);
    expect(phoneOk('9198765432').success).toBe(true);
    expect(phoneOk('+91 9123456789').success).toBe(true);
    expect(phoneOk('9012345678').success).toBe(true);
  });

  it('accepts numbers starting 6, 7 and 8', () => {
    for (const p of ['6123456789', '7123456789', '8123456789']) expect(phoneOk(p).success, p).toBe(true);
  });

  it('rejects numbers that are not Indian mobiles', () => {
    for (const p of ['12345', '5123456789', '98765432101', '022 2345 6789', '']) expect(phoneOk(p).success, p).toBe(false);
  });
});
