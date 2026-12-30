import { describe, expect, it } from '@jest/globals';
import { formatDistanceKm } from './distance';

describe('formatDistanceKm', () => {
  it('formats Vietnamese decimals and whole kilometres', () => {
    expect(formatDistanceKm(1.2)).toBe('1,2 km');
    expect(formatDistanceKm(38)).toBe('38 km');
    expect(formatDistanceKm(12.34)).toBe('12,3 km');
  });

  it('shows short distances in metres', () => {
    expect(formatDistanceKm(0.85)).toBe('850 m');
    expect(formatDistanceKm(0)).toBe('0 m');
    expect(formatDistanceKm(0.01)).toBe('10 m');
  });

  it('returns an empty string for invalid distances', () => {
    expect(formatDistanceKm(-1)).toBe('');
    expect(formatDistanceKm(Number.NaN)).toBe('');
    expect(formatDistanceKm(Number.POSITIVE_INFINITY)).toBe('');
  });
});
