import { describe, it, expect } from 'vitest';
import { buildUpiLink, generateReferenceCode, normalizeUtr, UPI_ID_REGEX } from '../upi';
import { CricketRegistrationSchema } from '../cricket';

describe('upi helpers', () => {
  it('generates readable reference codes', () => {
    const codes = new Set(Array.from({ length: 200 }, generateReferenceCode));
    for (const c of codes) expect(c).toMatch(/^AC-[A-HJ-NP-Z2-9]{6}$/);
    expect(codes.size).toBeGreaterThan(195);
  });

  it('normalizes UTRs', () => {
    expect(normalizeUtr('4123 4567 8901')).toBe('412345678901');
    expect(normalizeUtr('41234567890')).toBeNull();
    expect(normalizeUtr('ABC123456789')).toBeNull();
  });

  it('validates UPI ids', () => {
    expect(UPI_ID_REGEX.test('gaurav.s@okaxis')).toBe(true);
    expect(UPI_ID_REGEX.test('9876543210@ybl')).toBe(true);
    expect(UPI_ID_REGEX.test('not-an-id')).toBe(false);
  });

  it('builds a UPI deep link with amount and note', () => {
    const link = buildUpiLink({ upiId: 'abc@okaxis', payeeName: 'Box Cricket', amount: 500, note: 'AC-7K3M9Q Box Cricket' });
    expect(link.startsWith('upi://pay?')).toBe(true);
    const params = new URLSearchParams(link.split('?')[1]);
    expect(params.get('pa')).toBe('abc@okaxis');
    expect(params.get('am')).toBe('500.00');
    expect(params.get('cu')).toBe('INR');
    expect(params.get('tn')).toBe('AC-7K3M9Q Box Cricket');
    expect(link).not.toContain('+');
  });
});

describe('cricket registration schema', () => {
  const valid = {
    name: 'Rohit Patil',
    phone: '+91 98765 43210',
    age: '27',
    emergencyContact: 'Asha - 9876500000',
    photoUrl: 'https://example.com/p.jpg',
    answers: {
      role: 'ALL_ROUNDER', battingHand: 'RIGHT', bowlingStyle: 'RIGHT_ARM_SPIN',
      tshirtSize: 'L', jerseyName: 'ROHIT', jerseyNumber: '45', society: 'Navjivan B-wing',
    },
  };

  it('accepts a full registration and normalizes phone', () => {
    const r = CricketRegistrationSchema.parse(valid);
    expect(r.phone).toBe('9876543210');
    expect(r.age).toBe(27);
    expect(r.answers.jerseyNumber).toBe(45);
  });

  it('requires a photo and valid role', () => {
    expect(CricketRegistrationSchema.safeParse({ ...valid, photoUrl: '' }).success).toBe(false);
    expect(CricketRegistrationSchema.safeParse({ ...valid, answers: { ...valid.answers, role: 'CAPTAIN' } }).success).toBe(false);
  });
});
