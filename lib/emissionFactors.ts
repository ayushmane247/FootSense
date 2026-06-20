import { TransportMode, ElectricityRegion, DietType } from './validation';

/**
 * Emission factors for transport modes (kg CO2e per passenger-km)
 */
export const TRANSPORT_FACTORS: Record<TransportMode, number> = {
  car: 0.21, // Source: Cross-referenced UK academic transport-emissions study and US EPA - 0.21 used as documented midpoint
  bus: 0.15, // Source: UK transport-emissions study, per passenger-km
  train: 0.04, // Source: UK DEFRA conversion factors (~0.035) and academic rail figures (~0.05) - midpoint
  flightShort: 0.156, // Source: UK DEFRA 2023 GHG Conversion Factors (<1500km, economy)
  flightMedium: 0.097, // Source: UK DEFRA 2023 GHG Conversion Factors (1500-4000km)
  flightLong: 0.081, // Source: UK DEFRA 2023 GHG Conversion Factors (>4000km)
  walkCycle: 0, // Source: No direct emissions
} as const;

/**
 * Emission factors for electricity (kg CO2e per kWh)
 */
export const ELECTRICITY_FACTORS: Record<ElectricityRegion, number> = {
  india: 0.71, // Source: Central Electricity Authority (CEA) of India, FY2022-23 weighted average grid emission factor
  global: 0.39, // Source: US EPA eGRID-derived national average
} as const;

/**
 * Emission factors for diet (kg CO2e per day, 2000kcal reference diet)
 */
export const DIET_FACTORS: Record<DietType, number> = {
  highMeat: 7.19, // Source: Scarborough et al., Climatic Change (2014), peer-reviewed UK cohort study (>=100g/day)
  mediumMeat: 5.63, // Source: Scarborough et al., Climatic Change (2014) (50-99g/day)
  lowMeat: 4.67, // Source: Scarborough et al., Climatic Change (2014) (<50g/day)
  pescatarian: 3.91, // Source: Scarborough et al., Climatic Change (2014)
  vegetarian: 3.81, // Source: Scarborough et al., Climatic Change (2014)
  vegan: 2.89, // Source: Scarborough et al., Climatic Change (2014)
} as const;

/**
 * Comparison benchmarks (kg CO2e per day)
 */
export const AVERAGES = {
  INDIA_DAILY_KG: 5.8, // India per-capita CO2 ≈ 2.1 t/year, World Bank / Our World in Data (Global Carbon Project), 2023 territorial emissions ÷ 365
  GLOBAL_DAILY_KG: 12.9, // Global per-capita CO2e ≈ 4.7 t/year, same source ÷ 365
} as const;

/**
 * CO2 equivalents for UI display
 */
export const EQUIVALENTS = {
  treeAbsorptionPerDay: 0.06, // Source: mature tree absorbs ~22kg/year. 22 / 365 ~= 0.06 kg CO2/day
  carKmFactor: 0.21, // Source: Same as transport car factor
} as const;

