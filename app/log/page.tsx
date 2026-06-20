'use client';

import { useState } from 'react';
import { LogEntrySchema, CalculatedResult } from '@/lib/validation';
import { saveEntry } from '@/lib/storage';

type FormErrors = {
  [key: string]: string;
};

export default function LogPage() {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<CalculatedResult | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  
  const [transport, setTransport] = useState([{ mode: 'car', km: 0 }]);
  const [electricityKwh, setElectricityKwh] = useState(0);
  const [electricityRegion, setElectricityRegion] = useState('india');
  const [dietType, setDietType] = useState('vegetarian');
  const [wasteRecycles, setWasteRecycles] = useState(false);

  const handleAddTransport = () => {
    if (transport.length < 10) {
      setTransport([...transport, { mode: 'car', km: 0 }]);
    }
  };

  const handleRemoveTransport = (index: number) => {
    setTransport(transport.filter((_, i) => i !== index));
  };

  const handleTransportChange = (index: number, field: 'mode' | 'km', value: string | number) => {
    const newTransport = [...transport];
    newTransport[index] = { ...newTransport[index], [field]: value };
    setTransport(newTransport);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccessMsg('');
    setResult(null);
    setLoading(true);

    const payload = {
      date,
      transport: transport.map(t => ({ ...t, km: Number(t.km) })),
      electricityKwh: Number(electricityKwh),
      electricityRegion,
      dietType,
      wasteRecycles,
    };

    // Client-side Zod validation
    const parsed = LogEntrySchema.safeParse(payload);
    
    if (!parsed.success) {
      const formattedErrors: FormErrors = {};
      parsed.error.issues.forEach(issue => {
        const path = issue.path.join('.');
        formattedErrors[path] = issue.message;
      });
      setErrors(formattedErrors);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ form: data.error || 'Server error' });
      } else {
        setResult(data);
        saveEntry(parsed.data, data);
        setSuccessMsg('Entry successfully logged and saved locally!');
      }
    } catch {
      setErrors({ form: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setSuccessMsg('');
    setTransport([{ mode: 'car', km: 0 }]);
    setElectricityKwh(0);
    setDietType('vegetarian');
    setWasteRecycles(false);
  };

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-3xl mx-auto text-gray-900 bg-white">
      <h1 className="text-3xl font-bold mb-6">Log Daily Footprint</h1>

      {successMsg && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-6" role="alert">
          <span className="block sm:inline">{successMsg}</span>
        </div>
      )}

      {errors.form && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">
          <span className="block sm:inline">{errors.form}</span>
        </div>
      )}

      {!result ? (
        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {/* Date Section */}
          <section>
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">1. Date</h2>
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                Log Date
              </label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 border"
                aria-invalid={!!errors.date}
                aria-describedby={errors.date ? "date-error" : undefined}
              />
              {errors.date && <p id="date-error" className="text-red-500 text-sm mt-1">{errors.date}</p>}
            </div>
          </section>

          {/* Transport Section */}
          <section>
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">2. Transport</h2>
            {transport.map((entry, index) => (
              <div key={index} className="flex gap-4 mb-4 items-end bg-gray-50 p-4 rounded-md">
                <div className="flex-1">
                  <label htmlFor={`mode-${index}`} className="block text-sm font-medium text-gray-700 mb-1">
                    Mode
                  </label>
                  <select
                    id={`mode-${index}`}
                    value={entry.mode}
                    onChange={e => handleTransportChange(index, 'mode', e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 border bg-white"
                  >
                    <option value="car">Car (Petrol/Diesel)</option>
                    <option value="bus">Bus</option>
                    <option value="train">Train</option>
                    <option value="flightShort">Flight (Short Haul)</option>
                    <option value="flightMedium">Flight (Medium Haul)</option>
                    <option value="flightLong">Flight (Long Haul)</option>
                    <option value="walkCycle">Walk / Cycle</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label htmlFor={`km-${index}`} className="block text-sm font-medium text-gray-700 mb-1">
                    Distance (km)
                  </label>
                  <input
                    id={`km-${index}`}
                    type="number"
                    min="0"
                    step="0.1"
                    value={entry.km}
                    onChange={e => handleTransportChange(index, 'km', e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 border"
                    aria-invalid={!!errors[`transport.${index}.km`]}
                    aria-describedby={errors[`transport.${index}.km`] ? `km-error-${index}` : undefined}
                  />
                </div>
                {transport.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTransport(index)}
                    className="mb-1 p-2 text-red-600 hover:text-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 rounded"
                    aria-label="Remove transport entry"
                  >
                    Remove
                  </button>
                )}
                {errors[`transport.${index}.km`] && (
                  <p id={`km-error-${index}`} className="text-red-500 text-sm w-full absolute mt-16">{errors[`transport.${index}.km`]}</p>
                )}
              </div>
            ))}
            {transport.length < 10 && (
              <button
                type="button"
                onClick={handleAddTransport}
                className="text-green-600 font-medium hover:text-green-800 flex items-center"
              >
                + Add another transport mode
              </button>
            )}
            {errors.transport && <p className="text-red-500 text-sm mt-1">{errors.transport}</p>}
          </section>

          {/* Electricity Section */}
          <section>
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">3. Electricity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="electricityKwh" className="block text-sm font-medium text-gray-700 mb-1">
                  Usage (kWh)
                </label>
                <input
                  id="electricityKwh"
                  type="number"
                  min="0"
                  step="0.1"
                  value={electricityKwh}
                  onChange={e => setElectricityKwh(Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 border"
                  aria-invalid={!!errors.electricityKwh}
                  aria-describedby={errors.electricityKwh ? "electricity-error" : undefined}
                />
                {errors.electricityKwh && <p id="electricity-error" className="text-red-500 text-sm mt-1">{errors.electricityKwh}</p>}
              </div>
              <div>
                <label htmlFor="electricityRegion" className="block text-sm font-medium text-gray-700 mb-1">
                  Region Standard
                </label>
                <select
                  id="electricityRegion"
                  value={electricityRegion}
                  onChange={e => setElectricityRegion(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 border bg-white"
                >
                  <option value="india">India Average</option>
                  <option value="global">Global Average</option>
                </select>
              </div>
            </div>
          </section>

          {/* Diet Section */}
          <section>
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">4. Diet</h2>
            <div>
              <label htmlFor="dietType" className="block text-sm font-medium text-gray-700 mb-1">
                Diet Type
              </label>
              <select
                id="dietType"
                value={dietType}
                onChange={e => setDietType(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 p-2 border bg-white"
              >
                <option value="highMeat">High Meat (&ge;100g/day)</option>
                <option value="mediumMeat">Medium Meat (50-99g/day)</option>
                <option value="lowMeat">Low Meat (&lt;50g/day)</option>
                <option value="pescatarian">Pescatarian</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
              </select>
            </div>
          </section>

          {/* Waste Section */}
          <section>
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">5. Waste</h2>
            <div className="flex items-center">
              <input
                id="wasteRecycles"
                type="checkbox"
                checked={wasteRecycles}
                onChange={e => setWasteRecycles(e.target.checked)}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="wasteRecycles" className="ml-2 block text-sm text-gray-900">
                I actively recycled or composted today
              </label>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Calculating...' : 'Calculate Footprint'}
          </button>
        </form>
      ) : (
        <div className="bg-gray-50 border rounded-lg p-6 shadow-sm" aria-live="polite">
          <h2 className="text-2xl font-bold mb-6 text-center">Your Daily Result</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-4 rounded-lg shadow border border-green-100 flex flex-col items-center justify-center">
              <span className="text-gray-500 text-sm font-medium uppercase tracking-wider mb-1">Total Emissions</span>
              <span className="text-4xl font-bold text-gray-900">{result.total.toFixed(2)}</span>
              <span className="text-gray-500 text-sm">kg CO₂e</span>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow border border-green-100 flex flex-col items-center justify-center">
              <span className="text-gray-500 text-sm font-medium uppercase tracking-wider mb-1">FootSense Score</span>
              <span className={`text-4xl font-bold ${result.footSenseScore >= 90 ? 'text-green-600' : result.footSenseScore >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
                {result.footSenseScore}
              </span>
              <span className="text-gray-500 text-sm">out of 100</span>
              <span className="text-gray-400 text-xs text-center mt-2 px-2">
                *National per-capita averages across all sectors, used as a relatable benchmark.
              </span>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-gray-600">Annual Projection</span>
              <span className="font-semibold">{result.annualProjection.toFixed(0)} kg CO₂e</span>
            </div>
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-gray-600">Car Equivalent</span>
              <span className="font-semibold">{result.carEquivalent.toFixed(1)} km</span>
            </div>
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-gray-600">Tree Equivalent</span>
              <span className="font-semibold">{result.treeEquivalent.toFixed(1)} trees/year</span>
            </div>
            {result.biggestContributor && (
              <div className="flex justify-between items-center bg-amber-50 p-3 rounded">
                <span className="text-amber-800 font-medium">Biggest Contributor</span>
                <span className="font-bold text-amber-900 capitalize">{result.biggestContributor}</span>
              </div>
            )}
          </div>

          <button
            onClick={resetForm}
            className="w-full bg-white border-2 border-green-600 text-green-600 py-3 px-4 rounded-md font-semibold hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
          >
            Log Another Day
          </button>
        </div>
      )}
    </main>
  );
}
