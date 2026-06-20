'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { getLatestResult, getAllEntries } from '@/lib/storage';
import { CalculatedResult, LogEntry } from '@/lib/validation';
import { AVERAGES } from '@/lib/emissionFactors';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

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

  const pieData = useMemo(() => {
    if (!result) return [];
    return [
      { name: 'Transport', value: result.transport, color: '#3b82f6' },
      { name: 'Electricity', value: result.electricity, color: '#f59e0b' },
      { name: 'Diet', value: result.diet, color: '#10b981' },
    ].filter(d => d.value > 0);
  }, [result]);

  if (!mounted) return <div className="min-h-screen p-8 flex justify-center text-gray-500" aria-busy="true">Loading dashboard...</div>;

  if (!result || !entry) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-white text-gray-900" aria-live="polite">
        <div className="max-w-md w-full rounded-lg p-8 text-center border border-gray-200">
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
  const maxCompareValue = Math.max(result.total, globalAvg);

  return (
    <main className="min-h-screen bg-white text-gray-900 p-4 md:p-8" aria-live="polite">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* 1. Header row */}
        <header className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b border-gray-100 pb-6">
          <div>
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Today&apos;s footprint</h2>
            <h1 className="text-3xl font-bold mt-1">Your dashboard</h1>
          </div>
          <div className="inline-block px-3 py-1 border border-gray-200 rounded-full text-sm font-medium text-gray-500 self-start md:self-auto">
            <time dateTime={entry.date}>{new Date(entry.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</time>
          </div>
        </header>

        {/* 2. A 4-column stat-card grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4" aria-label="Key statistics">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-[13px] text-gray-500 font-medium mb-1">Total today</div>
            <div className="text-2xl font-bold" aria-label={`${result.total.toFixed(2)} kilograms of CO2 equivalent`}>
              {result.total.toFixed(2)} <span className="text-sm font-medium text-gray-500">kg CO₂e</span>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-[13px] text-gray-500 font-medium mb-1">FootSense score</div>
            <div 
              className={`text-2xl font-bold ${result.footSenseScore >= 80 ? 'text-green-600' : result.footSenseScore >= 50 ? 'text-amber-500' : 'text-red-500'}`}
              aria-label={`Score ${result.footSenseScore} out of 100`}
            >
              {result.footSenseScore}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-[13px] text-gray-500 font-medium mb-1">Annual projection</div>
            <div className="text-2xl font-bold">
              {(result.annualProjection / 1000).toFixed(1)} <span className="text-sm font-medium text-gray-500">tonnes</span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-[13px] text-gray-500 font-medium mb-1">Trees to offset</div>
            <div className="text-2xl font-bold">
              {result.treeEquivalent.toFixed(1)}
            </div>
          </div>
        </section>

        {/* 3. A "Breakdown by category" card */}
        <section className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-lg font-bold mb-6">Breakdown by category</h2>
          <div className="flex flex-col md:flex-row items-center gap-8 min-h-[250px]">
            {pieData.length > 0 ? (
              <>
                <div className="relative w-full md:w-1/2 h-64" aria-hidden="true">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={95}
                        paddingAngle={2}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip formatter={(value: unknown) => `${Number(value).toFixed(2)} kg`} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: 'none' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold text-gray-900">{result.total.toFixed(1)}</span>
                    <span className="text-sm font-medium text-gray-500">kg CO₂e</span>
                  </div>
                </div>
                
                {/* Legend list functioning as text-equivalent summary */}
                <div className="w-full md:w-1/2 space-y-4" role="list" aria-label="Text summary of emissions breakdown">
                  {pieData.map(d => {
                    const percentage = ((d.value / result.total) * 100).toFixed(0);
                    return (
                      <div key={d.name} role="listitem" className="flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} aria-hidden="true"></div>
                          <span className="font-medium text-gray-700">{d.name}</span>
                        </div>
                        <div className="text-gray-900 font-medium" aria-label={`${d.value.toFixed(1)} kg, which is ${percentage} percent`}>
                          {d.value.toFixed(1)} kg <span className="text-gray-400 font-normal mx-1">&middot;</span> {percentage}%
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

        {/* 4. A "How you compare" card */}
        <section className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-lg font-bold mb-6">How you compare</h2>
          <div className="space-y-6">
            
            {/* You */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-[13px] font-medium text-gray-700">You</span>
                <span className="text-[13px] font-bold text-gray-900">{result.total.toFixed(1)} kg</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2" aria-hidden="true">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${Math.min(100, (result.total / maxCompareValue) * 100)}%` }}></div>
              </div>
            </div>

            {/* India Average */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-[13px] font-medium text-gray-500">India average</span>
                <span className="text-[13px] font-medium text-gray-500">{indiaAvg.toFixed(1)} kg</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2" aria-hidden="true">
                <div className="bg-gray-300 h-2 rounded-full" style={{ width: `${(indiaAvg / maxCompareValue) * 100}%` }}></div>
              </div>
            </div>

            {/* Global Average */}
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-[13px] font-medium text-gray-500">Global average</span>
                <span className="text-[13px] font-medium text-gray-500">{globalAvg.toFixed(1)} kg</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2" aria-hidden="true">
                <div className="bg-gray-300 h-2 rounded-full" style={{ width: `${(globalAvg / maxCompareValue) * 100}%` }}></div>
              </div>
            </div>
            
          </div>
          <div className="mt-8 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              *National per-capita averages across all sectors, used as a relatable benchmark.
            </p>
          </div>
        </section>

      </div>
    </main>
  );
}
