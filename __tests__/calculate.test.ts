import {
  calculateTransport,
  calculateElectricity,
  calculateDiet,
  calculateTotal,
  calculateFootSenseScore,
  calculateAnnualProjection,
  toCarKmEquivalent,
  toTreeEquivalent
} from '../lib/calculate';
import { TRANSPORT_FACTORS, ELECTRICITY_FACTORS, DIET_FACTORS } from '../lib/emissionFactors';

describe('Calculation Engine', () => {
  describe('calculateTransport', () => {
    it('calculates total transport emissions correctly', () => {
      const entries = [
        { mode: 'car' as const, km: 10 },
        { mode: 'bus' as const, km: 5 },
        { mode: 'train' as const, km: 20 },
      ];
      // 10 * 0.21 + 5 * 0.15 + 20 * 0.04 = 2.1 + 0.75 + 0.8 = 3.65
      expect(calculateTransport(entries)).toBeCloseTo(3.65);
    });

    it('clamps negative inputs to 0', () => {
      const entries = [
        { mode: 'car' as const, km: -10 },
        { mode: 'bus' as const, km: 5 },
      ];
      // 0 * 0.21 + 5 * 0.15 = 0.75
      expect(calculateTransport(entries)).toBeCloseTo(0.75);
    });

    it('handles zero input', () => {
      const entries = [{ mode: 'flightShort' as const, km: 0 }];
      expect(calculateTransport(entries)).toBe(0);
    });

    it('handles empty entries', () => {
      expect(calculateTransport([])).toBe(0);
    });
  });

  describe('calculateElectricity', () => {
    it('calculates electricity emissions for India', () => {
      // 10 * 0.71 = 7.1
      expect(calculateElectricity(10, 'india')).toBeCloseTo(7.1);
    });

    it('calculates electricity emissions for Global', () => {
      // 10 * 0.39 = 3.9
      expect(calculateElectricity(10, 'global')).toBeCloseTo(3.9);
    });

    it('clamps negative inputs to 0', () => {
      expect(calculateElectricity(-15, 'india')).toBe(0);
    });

    it('handles zero input', () => {
      expect(calculateElectricity(0, 'global')).toBe(0);
    });
  });

  describe('calculateDiet', () => {
    it('returns correct emission factor for high meat', () => {
      expect(calculateDiet('highMeat')).toBe(DIET_FACTORS.highMeat);
    });

    it('returns correct emission factor for vegan', () => {
      expect(calculateDiet('vegan')).toBe(DIET_FACTORS.vegan);
    });
  });

  describe('calculateTotal', () => {
    it('sums transport, electricity, and diet correctly', () => {
      expect(calculateTotal(3.65, 7.1, DIET_FACTORS.vegan)).toBeCloseTo(3.65 + 7.1 + 2.89);
    });

    it('handles zero values', () => {
      expect(calculateTotal(0, 0, DIET_FACTORS.vegan)).toBe(DIET_FACTORS.vegan);
    });
  });

  describe('calculateFootSenseScore', () => {
    // FootSense Score requirements:
    // 100 = near zero emissions (< 1kg)
    // 90-100 if below India average (5.8) -> Score formula mapping 1-5.8 to 90-100: Score = 100 - ( (total - 1) / 4.8 ) * 10
    // 60-89 if between India and global average (5.8-12.9) -> Score = 89 - ( (total - 5.8) / 7.1 ) * 29
    // 0-59 if above global average (>12.9) -> Score = Math.max(0, 59 - ( (total - 12.9) / 10 ) * 59)
    it('returns 100 for near zero emissions', () => {
      expect(calculateFootSenseScore(0.5)).toBe(100);
      expect(calculateFootSenseScore(0)).toBe(100);
    });

    it('calculates score between 90-100 if below India average', () => {
      const score = calculateFootSenseScore(3.4); // exactly middle of 1 and 5.8
      expect(score).toBeGreaterThanOrEqual(90);
      expect(score).toBeLessThanOrEqual(100);
      // Math.round(100 - ((3.4 - 1) / 4.8) * 10) = 100 - 5 = 95
      expect(score).toBe(95);
      expect(calculateFootSenseScore(5.8)).toBe(90);
    });

    it('calculates score between 60-89 if between India and global average', () => {
      const score = calculateFootSenseScore(9.35); // middle of 5.8 and 12.9
      expect(score).toBeGreaterThanOrEqual(60);
      expect(score).toBeLessThanOrEqual(89);
      // Math.round(89 - ((9.35 - 5.8) / 7.1) * 29) = 89 - 14.5 = 74.5 => 75
      expect(score).toBe(75);
    });

    it('calculates score between 0-59 if above global average', () => {
      const score = calculateFootSenseScore(15);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(59);
    });

    it('clamps score to 0 for extremely high emissions', () => {
      expect(calculateFootSenseScore(100)).toBe(0);
    });
  });

  describe('calculateAnnualProjection', () => {
    it('projects daily total to annual', () => {
      // 10 * 365 = 3650
      expect(calculateAnnualProjection(10)).toBe(3650);
    });

    it('handles zero', () => {
      expect(calculateAnnualProjection(0)).toBe(0);
    });
  });

  describe('toCarKmEquivalent', () => {
    it('converts kg CO2 to car km equivalent', () => {
      // 10 / 0.21 = 47.619...
      expect(toCarKmEquivalent(10)).toBeCloseTo(47.6, 1); // 47.6
    });

    it('handles zero', () => {
      expect(toCarKmEquivalent(0)).toBe(0);
    });
  });

  describe('toTreeEquivalent', () => {
    it('converts kg CO2 to tree equivalent', () => {
      // 10 / 0.06 = 166.66...
      expect(toTreeEquivalent(10)).toBeCloseTo(166.7, 1);
    });

    it('handles zero', () => {
      expect(toTreeEquivalent(0)).toBe(0);
    });
  });
});
