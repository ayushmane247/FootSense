import { NextResponse } from 'next/server';
import { LogEntrySchema, CalculatedResultSchema, CalculatedResult } from '@/lib/validation';
import {
  calculateTransport,
  calculateElectricity,
  calculateDiet,
  calculateTotal,
  calculateFootSenseScore,
  calculateAnnualProjection,
  toCarKmEquivalent,
  toTreeEquivalent
} from '@/lib/calculate';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate request using LogEntrySchema
    const parseResult = LogEntrySchema.safeParse(body);
    
    if (!parseResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input', 
          details: parseResult.error.format() 
        }, 
        { status: 400 }
      );
    }

    const data = parseResult.data;

    // Calculate using calculate.ts only
    const transport = calculateTransport(data.transport);
    const electricity = calculateElectricity(data.electricityKwh, data.electricityRegion);
    const diet = calculateDiet(data.dietType);
    
    const total = calculateTotal(transport, electricity, diet);
    
    // Determine biggestContributor automatically
    let biggestContributor: CalculatedResult['biggestContributor'] = null;
    if (total > 0) {
      const max = Math.max(transport, electricity, diet);
      if (max === transport) biggestContributor = 'transport';
      else if (max === electricity) biggestContributor = 'electricity';
      else biggestContributor = 'diet';
    }

    const resultPayload = {
      transport,
      electricity,
      diet,
      total,
      footSenseScore: calculateFootSenseScore(total),
      annualProjection: calculateAnnualProjection(total),
      carEquivalent: toCarKmEquivalent(total),
      treeEquivalent: toTreeEquivalent(total),
      biggestContributor
    };

    // Validate response using CalculatedResultSchema before returning
    const finalResult = CalculatedResultSchema.safeParse(resultPayload);
    
    if (!finalResult.success) {
      return NextResponse.json(
        { error: 'Internal calculation error', details: finalResult.error.format() },
        { status: 500 }
      );
    }

    return NextResponse.json(finalResult.data);
  } catch {
    return NextResponse.json(
      { error: 'Bad request payload' },
      { status: 400 }
    );
  }
}
