import { describe, expect, it } from 'vitest';
import { formatPoints } from '../league';

describe('formatPoints', () => {
  it('uses lakh and crore', () => {
    expect(formatPoints(5_000_000)).toBe('50 Lakh');
    expect(formatPoints(250_000)).toBe('2.5 Lakh');
    expect(formatPoints(250_000, true)).toBe('2.5L');
    expect(formatPoints(12_000_000)).toBe('1.2 Cr');
  });
  it('keeps small numbers as they are', () => {
    expect(formatPoints(0)).toBe('0');
    expect(formatPoints(95_000)).toBe('95,000');
  });
});
