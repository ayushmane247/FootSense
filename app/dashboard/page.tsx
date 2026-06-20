'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { getLatestResult, getAllEntries } from '@/lib/storage';
import { CalculatedResult, LogEntry } from '@/lib/validation';
import { AVERAGES, DIET_FACTORS, TRANSPORT_FACTORS, ELECTRICITY_FACTORS } from '@/lib/emissionFactors';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

export default function DashboardPage() {
  const [result, setResult] = useState<CalculatedResult | null>(null);
  const [entry, setEntry] = useState<LogEntry | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const latest = getLatestResult();
    const { entries } = getAllEntries();
    setResult(latest);
    if (entries.length > 0) setEntry(entries[0]);
    setMounted(true);
  }, []);

  // Wrap data derivations in useMemo
  const pieData = useMemo(() => {
    if (!result) return [];
    return [
      { name: 'Transport', value: result.transport, color: '#3b82f6' },
      { name: 'Electricity', value: result.electricity, color: '#f59e0b' },
      { name: 'Diet', value: result.diet, color: '#10b981' },
    ].filter(d => d.value > 0);
  }, [result]);

  const savings = useMemo(() => {
    if (!result || !entry) return [];
    const calculatedSavings = [];
    
    // Diet
    if (entry.dietType === 'highMeat' || entry.dietType === 'mediumMeat') {
      const vegSavings = result.diet - DIET_FACTORS.vegetarian;
      if (vegSavings > 0) {
        calculatedSavings.push({
          title: 'Switch to a Vegetarian Diet',
          daily: vegSavings,
          yearly: vegSavings * 365
        });
      }
    }
    
    // Transport
    const carEntry = entry.transport.find(t => t.mode === 'car');
    if (carEntry && carEntry.km > 0) {
      const currentCarEmissions = carEntry.km * TRANSPORT_FACTORS.car;
      const busEmissions = carEntry.km * TRANSPORT_FACTORS.bus;
      const carSavings = currentCarEmissions - busEmissions;
      if (carSavings > 0) {
        calculatedSavings.push({
          title: 'Take the Bus Instead of Driving',
          daily: carSavings,
          yearly: carSavings * 365
        });
      }
    }
    
    // Electricity
    if (entry.electricityKwh > 10) {
      const reducedKwh = entry.electricityKwh * 0.2; // 20% reduction
      const electricityFactor = entry.electricityRegion === 'india' 
        ? ELECTRICITY_FACTORS.india 
        : ELECTRICITY_FACTORS.global;
      const elecSavings = reducedKwh * electricityFactor;
      if (elecSavings > 0) {
        calculatedSavings.push({
          title: 'Reduce Electricity Usage by 20%',
          daily: elecSavings,
          yearly: elecSavings * 365
        });
      }
    }
    return calculatedSavings;
  }, [result, entry]);

  if (!mounted) return <div className="min-h-screen p-8 flex justify-center" aria-busy="true">Loading dashboard...</div>;

  if (!result || !entry) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 text-gray-900" aria-live="polite">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border border-gray-100">
          <div className="text-6xl mb-6" aria-hidden="true">🌱</div>
          <h1 className="text-3xl font-bold mb-4">Welcome to FootSense</h1>
          <p className="text-gray-600 mb-8">
            Start tracking your daily carbon footprint to understand your impact on the planet. FootSense uses verified emission factors to give you actionable insights.
          </p>
          <Link
            href="/log"
            className="inline-block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:outline-none"
          >
            Log Your First Day
          </Link>
        </div>
      </main>
    );
  }

  const indiaAvg = AVERAGES.INDIA_DAILY_KG;
  const globalAvg = AVERAGES.GLOBAL_DAILY_KG;

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 p-4 md:p-8" aria-live="polite">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Your Dashboard</h1>
            <p className="text-gray-500 mt-1">Latest entry: <time dateTime={entry.date}>{entry.date}</time></p>
          </div>
          <Link
            href="/log"
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:outline-none"
          >
            + Log Today
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* SECTION 1 - Hero Card */}
          <section className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6 flex flex-col md:flex-row gap-6 md:items-center">
            <div className="flex-1 text-center md:text-left border-b md:border-b-0 md:border-r pb-6 md:pb-0 md:pr-6">
              <h2 className="text-sm uppercase tracking-wider text-gray-500 font-semibold mb-2">Today&apos;s Footprint</h2>
              <div className="text-5xl font-extrabold text-gray-900" aria-label={`${result.total.toFixed(2)} kilograms of CO2 equivalent`}>
                {result.total.toFixed(2)}
              </div>
              <div className="text-gray-500 font-medium">kg CO₂e</div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm text-gray-500">FootSense Score</h3>
                <div 
                  className={`text-2xl font-bold ${result.footSenseScore >= 90 ? 'text-green-600' : result.footSenseScore >= 60 ? 'text-amber-500' : 'text-red-500'}`}
                  aria-label={`Score ${result.footSenseScore} out of 100`}
                >
                  {result.footSenseScore}/100
                </div>
              </div>
              <div>
                <h3 className="text-sm text-gray-500">Car Equivalent</h3>
                <div className="text-xl font-bold">{result.carEquivalent.toFixed(1)} km</div>
              </div>
              <div className="col-span-2">
                <h3 className="text-sm text-gray-500">Tree Equivalent</h3>
                <div className="text-xl font-bold">{result.treeEquivalent.toFixed(1)} trees/year</div>
              </div>
            </div>
          </section>

          {/* SECTION 2 - Biggest Contributor */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-bold mb-4">Biggest Contributor</h2>
            {result.biggestContributor ? (
              <div className="flex flex-col h-full">
                <div className="text-3xl font-bold capitalize text-amber-600 mb-2">
                  {result.biggestContributor}
                </div>
                <div className="text-4xl font-extrabold text-gray-800 mb-2">
                  {((result[result.biggestContributor] / result.total) * 100).toFixed(0)}%
                </div>
                <p className="text-gray-600 text-sm mt-auto">
                  {result.biggestContributor === 'transport' && "Driving or flying is taking up the largest portion of your footprint today."}
                  {result.biggestContributor === 'electricity' && "Home energy usage is the main driver of your emissions right now."}
                  {result.biggestContributor === 'diet' && "Dietary choices, specifically meat consumption, account for the majority of your footprint."}
                </p>
              </div>
            ) : (
              <div className="text-gray-500 italic">No emissions recorded.</div>
            )}
          </section>

          {/* SECTION 3 - Annual Projection */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-bold mb-4">Annual Projection</h2>
            <div className="text-4xl font-bold mb-2">
              {(result.annualProjection / 1000).toFixed(2)}
              <span className="text-lg text-gray-500 font-normal ml-2">tonnes CO₂e</span>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              If every day was like today, this would be your footprint for the entire year.
            </p>
            <div className="bg-gray-50 p-4 rounded-lg border">
              <h3 className="text-sm text-gray-500 font-medium mb-1">India Yearly Average</h3>
              <div className="text-xl font-bold">{(indiaAvg * 365 / 1000).toFixed(2)} tonnes</div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2" aria-hidden="true">
                <div 
                  className={`h-2.5 rounded-full ${result.annualProjection > (indiaAvg * 365) ? 'bg-red-500' : 'bg-green-500'}`} 
                  style={{ width: `${Math.min(100, (result.annualProjection / (indiaAvg * 365)) * 100)}%` }}
                ></div>
              </div>
            </div>
          </section>

          {/* SECTION 4 - Breakdown Chart */}
          <section className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6 flex flex-col">
            <h2 className="text-lg font-bold mb-6">Emissions Breakdown</h2>
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 min-h-[250px]">
              {pieData.length > 0 ? (
                <>
                  <div className="w-full md:w-1/2 h-64" aria-hidden="true">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip formatter={(value: unknown) => `${Number(value).toFixed(2)} kg`} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Accessibility: Text summary instead of locking inside canvas */}
                  <div className="w-full md:w-1/2 space-y-4" role="list" aria-label="Text summary of emissions breakdown">
                    {pieData.map(d => {
                      const percentage = ((d.value / result.total) * 100).toFixed(1);
                      return (
                        <div key={d.name} role="listitem" className="flex items-center justify-between p-2 rounded hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} aria-hidden="true"></div>
                            <span className="font-medium text-gray-700">{d.name}</span>
                          </div>
                          <div className="text-gray-900 font-bold" aria-label={`${d.value.toFixed(2)} kg, which is ${percentage} percent`}>
                            {d.value.toFixed(2)} kg ({percentage}%)
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="text-gray-500 italic">No breakdown available.</div>
              )}
            </div>
          </section>

          {/* SECTION 5 - Comparison Card */}
          <section className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-bold mb-6">Global Comparison</h2>
            <div className="space-y-6">
              
              {/* You */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-gray-800">You (Today)</span>
                  <span className="font-bold">{result.total.toFixed(1)} kg</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-4" aria-hidden="true">
                  <div className="bg-green-500 h-4 rounded-full" style={{ width: `${Math.min(100, (result.total / 20) * 100)}%` }}></div>
                </div>
              </div>

              {/* India Average */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-gray-600">India Average</span>
                  <span className="font-semibold text-gray-600">{indiaAvg.toFixed(1)} kg</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-4" aria-hidden="true">
                  <div className="bg-amber-400 h-4 rounded-full opacity-80" style={{ width: `${(indiaAvg / 20) * 100}%` }}></div>
                </div>
              </div>

              {/* Global Average */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-gray-600">Global Average</span>
                  <span className="font-semibold text-gray-600">{globalAvg.toFixed(1)} kg</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-4" aria-hidden="true">
                  <div className="bg-red-400 h-4 rounded-full opacity-80" style={{ width: `${(globalAvg / 20) * 100}%` }}></div>
                </div>
              </div>
              
            </div>
            <p className="text-xs text-gray-400 mt-6 text-center">
              *National per-capita averages across all sectors, used as a relatable benchmark.
            </p>
          </section>

          {/* SECTION 6 - Potential Savings */}
          <section className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-bold mb-4">Potential Savings</h2>
            <div className="space-y-4">
              {savings.length > 0 ? savings.map((s, idx) => (
                <div key={idx} className="p-4 bg-green-50 border border-green-100 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">{s.title}</h3>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-green-700">Daily:</span>
                    <span className="font-bold text-green-800">-{s.daily.toFixed(1)} kg</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-700">Yearly:</span>
                    <span className="font-bold text-green-800">-{s.yearly.toFixed(0)} kg</span>
                  </div>
                </div>
              )) : (
                <div className="p-4 bg-gray-50 border rounded-lg text-center">
                  <p className="text-gray-600 text-sm">Your footprint is highly optimized. Keep up the great work!</p>
                </div>
              )}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
