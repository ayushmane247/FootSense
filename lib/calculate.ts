import {
  TRANSPORT_FACTORS,
  ELECTRICITY_FACTORS,
  DIET_FACTORS,
  AVERAGES,
  EQUIVALENTS,
} from './emissionFactors';
import { TransportMode, ElectricityRegion, DietType } from './validation';

/**
 * Calculates total transport emissions
 * @param entries Array of transport modes and distances
 * @returns Total kg CO2e for transport
 */
export function calculateTransport(entries: { mode: TransportMode; km: number }[]): number {
  if (!entries || entries.length === 0) return 0;
  return entries.reduce((total, entry) => {
    const km = Math.max(0, entry.km); // Clamp negative to 0
    return total + km * TRANSPORT_FACTORS[entry.mode];
  }, 0);
}

/**
 * Calculates electricity emissions
 * @param kWh Energy usage in kilowatt-hours
 * @param region Region for emission factor
 * @returns Total kg CO2e for electricity
 */
export function calculateElectricity(kWh: number, region: ElectricityRegion = 'india'): number {
  const clampedKwh = Math.max(0, kWh);
  return clampedKwh * ELECTRICITY_FACTORS[region];
}

/**
 * Gets emission factor for a specific diet type
 * @param dietType Type of diet
 * @returns kg CO2e per day for the diet
 */
export function calculateDiet(dietType: DietType): number {
  return DIET_FACTORS[dietType];
}

/**
 * Calculates total daily emissions
 * @param transport kg CO2e from transport
 * @param electricity kg CO2e from electricity
 * @param diet kg CO2e from diet
 * @returns Total daily kg CO2e
 */
export function calculateTotal(transport: number, electricity: number, diet: number): number {
  return Math.max(0, transport) + Math.max(0, electricity) + Math.max(0, diet);
}

/**
 * Calculates FootSense Score (0-100) based on daily total compared to benchmarks
 * 100 = near zero emissions (< 1kg)
 * 90-100 if below India average (5.8) -> Score = 100 - ( (total - 1) / 4.8 ) * 10
 * 60-89 if between India and global average (5.8-12.9) -> Score = 89 - ( (total - 5.8) / 7.1 ) * 29
 * 0-59 if above global average (>12.9) -> Score = Math.max(0, 59 - ( (total - 12.9) / 10 ) * 59)
 * @param totalDaily Total daily kg CO2e
 * @returns Score from 0 to 100
 */
export function calculateFootSenseScore(totalDaily: number): number {
  const total = Math.max(0, totalDaily);

  if (total <= 1) return 100;

  if (total <= AVERAGES.INDIA_DAILY_KG) {
    // Range 1 to 5.8 maps to 100 to 90
    const rangeSize = AVERAGES.INDIA_DAILY_KG - 1; // 4.8
    const scoreRange = 10;
    const score = 100 - ((total - 1) / rangeSize) * scoreRange;
    return Math.round(score);
  }

  if (total <= AVERAGES.GLOBAL_DAILY_KG) {
    // Range 5.8 to 12.9 maps to 89 to 60
    const rangeSize = AVERAGES.GLOBAL_DAILY_KG - AVERAGES.INDIA_DAILY_KG; // 7.1
    const scoreRange = 29;
    const score = 89 - ((total - AVERAGES.INDIA_DAILY_KG) / rangeSize) * scoreRange;
    return Math.round(score);
  }

  // Above global average
  // Range > 12.9 maps to 59 down to 0
  // Assuming a rough tail of +10kg to reach 0
  const tailSize = 10;
  const scoreRange = 59;
  const score = 59 - ((total - AVERAGES.GLOBAL_DAILY_KG) / tailSize) * scoreRange;
  return Math.max(0, Math.round(score));
}

/**
 * Projects a daily footprint to an annual footprint
 * @param dailyTotal Total daily kg CO2e
 * @returns Annual projection in kg CO2e
 */
export function calculateAnnualProjection(dailyTotal: number): number {
  return Math.max(0, dailyTotal) * 365;
}

/**
 * Converts kg CO2 to car km equivalent
 * @param kgCO2 kg CO2e
 * @returns Equivalent kilometers driven in an average car
 */
export function toCarKmEquivalent(kgCO2: number): number {
  if (kgCO2 <= 0) return 0;
  return kgCO2 / EQUIVALENTS.carKmFactor;
}

/**
 * Converts kg CO2 to tree equivalent (trees needed for absorption over a year based on daily offset)
 * @param kgCO2 kg CO2e
 * @returns Equivalent trees
 */
export function toTreeEquivalent(kgCO2: number): number {
  if (kgCO2 <= 0) return 0;
  return kgCO2 / EQUIVALENTS.treeAbsorptionPerDay;
}
