import {
  TransportEntrySchema,
  LogEntrySchema,
  CalculatedResultSchema
} from '../lib/validation';

describe('Validation Schemas', () => {
  describe('TransportEntrySchema', () => {
    it('validates correct transport entry', () => {
      const data = { mode: 'car', km: 15.5 };
      expect(TransportEntrySchema.safeParse(data).success).toBe(true);
    });

    it('rejects negative distance', () => {
      const data = { mode: 'bus', km: -5 };
      const result = TransportEntrySchema.safeParse(data);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toMatch(/negative/i);
      }
    });

    it('rejects invalid mode', () => {
      const data = { mode: 'spaceship', km: 100 };
      expect(TransportEntrySchema.safeParse(data).success).toBe(false);
    });

    it('rejects distance above sensible bound', () => {
      const data = { mode: 'flightLong', km: 50000 }; // above 10000
      expect(TransportEntrySchema.safeParse(data).success).toBe(false);
    });
  });

  describe('LogEntrySchema', () => {
    it('validates correct log entry', () => {
      const data = {
        date: '2026-06-20',
        transport: [{ mode: 'car', km: 10 }],
        electricityKwh: 12.5,
        electricityRegion: 'india',
        dietType: 'vegan',
        wasteRecycles: true
      };
      expect(LogEntrySchema.safeParse(data).success).toBe(true);
    });

    it('applies defaults for region and waste', () => {
      const data = {
        date: '2026-06-21',
        transport: [],
        electricityKwh: 5,
        dietType: 'vegetarian'
      };
      const result = LogEntrySchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.electricityRegion).toBe('india');
        expect(result.data.wasteRecycles).toBe(false);
      }
    });

    it('rejects invalid date format', () => {
      const data = {
        date: '20-06-2026', // invalid
        transport: [],
        electricityKwh: 10,
        dietType: 'vegan'
      };
      expect(LogEntrySchema.safeParse(data).success).toBe(false);
    });

    it('rejects negative electricity', () => {
      const data = {
        date: '2026-06-20',
        transport: [],
        electricityKwh: -5,
        dietType: 'vegan'
      };
      expect(LogEntrySchema.safeParse(data).success).toBe(false);
    });

    it('rejects electricity above sensible bound', () => {
      const data = {
        date: '2026-06-20',
        transport: [],
        electricityKwh: 1000, // max 500
        dietType: 'vegan'
      };
      expect(LogEntrySchema.safeParse(data).success).toBe(false);
    });

    it('rejects too many transport entries', () => {
      const transport = Array(15).fill({ mode: 'walkCycle', km: 1 });
      const data = {
        date: '2026-06-20',
        transport,
        electricityKwh: 10,
        dietType: 'vegan'
      };
      expect(LogEntrySchema.safeParse(data).success).toBe(false);
    });
  });

  describe('CalculatedResultSchema', () => {
    it('validates a correct calculated result', () => {
      const data = {
        transport: 10.5,
        electricity: 5.2,
        diet: 3.8,
        total: 19.5,
        footSenseScore: 45,
        annualProjection: 7117.5,
        carEquivalent: 92.8,
        treeEquivalent: 325,
        biggestContributor: 'transport'
      };
      expect(CalculatedResultSchema.safeParse(data).success).toBe(true);
    });

    it('allows null for biggestContributor', () => {
      const data = {
        transport: 0,
        electricity: 0,
        diet: 0,
        total: 0,
        footSenseScore: 100,
        annualProjection: 0,
        carEquivalent: 0,
        treeEquivalent: 0,
        biggestContributor: null
      };
      expect(CalculatedResultSchema.safeParse(data).success).toBe(true);
    });

    it('rejects negative totals', () => {
      const data = {
        transport: -5,
        electricity: 0,
        diet: 0,
        total: -5,
        footSenseScore: 100,
        annualProjection: 0,
        carEquivalent: 0,
        treeEquivalent: 0,
        biggestContributor: null
      };
      expect(CalculatedResultSchema.safeParse(data).success).toBe(false);
    });

    it('rejects score out of bounds', () => {
      const data = {
        transport: 0,
        electricity: 0,
        diet: 0,
        total: 0,
        footSenseScore: 150, // > 100
        annualProjection: 0,
        carEquivalent: 0,
        treeEquivalent: 0,
        biggestContributor: null
      };
      expect(CalculatedResultSchema.safeParse(data).success).toBe(false);
    });
  });
});
