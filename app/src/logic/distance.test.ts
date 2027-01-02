import { describe, expect, it } from '@jest/globals';
import { formatCardDistanceKm, formatDistanceKm } from './distance';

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

describe('formatCardDistanceKm', () => {
  it('rounds to nearest 10 m below 0.5 km and uses 1 decimal km from 0.5 km', () => {
    expect(formatCardDistanceKm(0.472)).toBe('470 m');
    expect(formatCardDistanceKm(0.464)).toBe('460 m');
    expect(formatCardDistanceKm(0.496)).toBe('0,5 km');
    expect(formatCardDistanceKm(0.5)).toBe('0,5 km');
    expect(formatCardDistanceKm(0.85)).toBe('0,9 km');
    expect(formatCardDistanceKm(0.94)).toBe('0,9 km');
    expect(formatCardDistanceKm(1.0)).toBe('1 km');
    expect(formatCardDistanceKm(1.24)).toBe('1,2 km');
    expect(formatCardDistanceKm(0)).toBe('0 m');
    expect(formatCardDistanceKm(-0.2)).toBe('');
  });
});
