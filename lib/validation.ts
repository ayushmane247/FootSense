import { z } from 'zod';

export const TransportModeEnum = z.enum([
  'car',
  'bus',
  'train',
  'flightShort',
  'flightMedium',
  'flightLong',
  'walkCycle'
]);

export const ElectricityRegionEnum = z.enum(['india', 'global']);

export const DietTypeEnum = z.enum([
  'highMeat',
  'mediumMeat',
  'lowMeat',
  'pescatarian',
  'vegetarian',
  'vegan'
]);

export const TransportEntrySchema = z.object({
  mode: TransportModeEnum,
  km: z
    .number()
    .min(0, "Distance cannot be negative")
    .max(10000, "Distance exceeds sensible bounds (>10000km)"),
});

export const LogEntrySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format. Expected YYYY-MM-DD"),
  transport: z.array(TransportEntrySchema).max(10, "Too many transport entries for a single day"),
  electricityKwh: z
    .number()
    .min(0, "Electricity usage cannot be negative")
    .max(500, "Electricity usage exceeds sensible bounds (>500 kWh/day)"),
  electricityRegion: ElectricityRegionEnum.default('india'),
  dietType: DietTypeEnum,
  wasteRecycles: z.boolean().default(false),
});

export const CalculatedResultSchema = z.object({
  transport: z.number().min(0, "Transport emissions cannot be negative"),
  electricity: z.number().min(0, "Electricity emissions cannot be negative"),
  diet: z.number().min(0, "Diet emissions cannot be negative"),
  total: z.number().min(0, "Total emissions cannot be negative"),
  footSenseScore: z.number().min(0).max(100, "Score must be between 0 and 100"),
  annualProjection: z.number().min(0),
  carEquivalent: z.number().min(0),
  treeEquivalent: z.number().min(0),
  biggestContributor: z.enum(['transport', 'electricity', 'diet']).nullable(),
});

export type TransportMode = z.infer<typeof TransportModeEnum>;
export type ElectricityRegion = z.infer<typeof ElectricityRegionEnum>;
export type DietType = z.infer<typeof DietTypeEnum>;

export type TransportEntry = z.infer<typeof TransportEntrySchema>;
export type LogEntry = z.infer<typeof LogEntrySchema>;
export type CalculatedResult = z.infer<typeof CalculatedResultSchema>;
