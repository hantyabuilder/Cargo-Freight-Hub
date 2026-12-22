import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator, TrendingUp, DollarSign, Clock, ShieldCheck, ChevronDown, CheckCircle2, Flame } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

interface CarrierPerformance {
  id: string;
  name: string;
  mode: 'Air' | 'Ocean';
  volume: number;
  baseCostPerKgKm: number;
  fuelSurchargePct: number;
  avgTransitTime: number; // days
  historicalDelayPenalty: number; // $ per shipment
  carbonScore: number; // 0-100
}

const mockData: CarrierPerformance[] = [
  { id: 'c1', name: 'Emirates SkyCargo', mode: 'Air', volume: 1450, baseCostPerKgKm: 0.045, fuelSurchargePct: 15, avgTransitTime: 2.5, historicalDelayPenalty: 120, carbonScore: 88 },
  { id: 'c2', name: 'Lufthansa Cargo', mode: 'Air', volume: 980, baseCostPerKgKm: 0.052, fuelSurchargePct: 12, avgTransitTime: 1.8, historicalDelayPenalty: 40, carbonScore: 72 },
  { id: 'c3', name: 'Maersk Line', mode: 'Ocean', volume: 2200, baseCostPerKgKm: 0.008, fuelSurchargePct: 22, avgTransitTime: 32, historicalDelayPenalty: 850, carbonScore: 95 },
  { id: 'c4', name: 'MSC', mode: 'Ocean', volume: 650, baseCostPerKgKm: 0.007, fuelSurchargePct: 24, avgTransitTime: 36, historicalDelayPenalty: 1200, carbonScore: 60 },
];

export const CarrierROITool: React.FC = () => {
  const [selectedCarrier, setSelectedCarrier] = useState<string>(mockData[0].id);
  const [projectedVolumeKg, setProjectedVolumeKg] = useState<number>(5000);
  const [projectedDistanceKm, setProjectedDistanceKm] = useState<number>(8500); // e.g. SIN to FRA
  
  const currentCarrier = mockData.find(c => c.id === selectedCarrier) || mockData[0];
  
  // ROI Calculations
  const isAir = currentCarrier.mode === 'Air';
  const baselineCostPerKgKm = isAir ? 0.050 : 0.010; 
  const baselineTransitTime = isAir ? 3.0 : 35.0; // days
  const baselineDelayPenalty = isAir ? 150 : 1000;

  // 1. Base Freight Cost
  const baseFreightCost = currentCarrier.baseCostPerKgKm * projectedVolumeKg * projectedDistanceKm;
  
  // 2. Fuel Surcharges
  const fuelSurchargeCost = baseFreightCost * (currentCarrier.fuelSurchargePct / 100);
  
  // 3. Total Direct Cost
  const projectedTotalCost = baseFreightCost + fuelSurchargeCost;

  // Baseline Comparison
  const baselineBaseCost = baselineCostPerKgKm * projectedVolumeKg * projectedDistanceKm;
  const baselineFuelCost = baselineBaseCost * (isAir ? 0.15 : 0.20);
  const baselineTotalCost = baselineBaseCost + baselineFuelCost;

  const costSavings = baselineTotalCost - projectedTotalCost;
  
  // Quantifying qualitative metrics
  const delayPenaltySavings = baselineDelayPenalty - currentCarrier.historicalDelayPenalty;
  
  // Transit time value (Assuming $100 saved per day of transit for inventory holding costs)
  const transitValuePerDay = 100;
  const transitTimeSavings = (baselineTransitTime - currentCarrier.avgTransitTime) * transitValuePerDay;
  
  const totalROI = costSavings + delayPenaltySavings + transitTimeSavings;
  const roiPercentage = ((totalROI) / projectedTotalCost) * 100;

  const chartData = [
    { name: 'Cost Variance', value: costSavings, fill: costSavings >= 0 ? '#10b981' : '#ef4444' },
    { name: 'Delay Penalties', value: delayPenaltySavings, fill: delayPenaltySavings >= 0 ? '#10b981' : '#ef4444' },
    { name: 'Transit Speed', value: transitTimeSavings, fill: transitTimeSavings >= 0 ? '#10b981' : '#ef4444' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Carrier ROI Analyzer</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Cost-per-kg/km & total cost of ownership forecasting</p>
          </div>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col lg:flex-row gap-8 overflow-y-auto">
        <div className="lg:w-1/3 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">Select Carrier</label>
              <div className="relative">
                <select
                  value={selectedCarrier}
                  onChange={(e) => setSelectedCarrier(e.target.value)}
                  className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  {mockData.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.mode})</option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">Weight (kg)</label>
                <input
                  type="number"
                  min="100"
                  step="100"
                  value={projectedVolumeKg}
                  onChange={(e) => setProjectedVolumeKg(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">Distance (km)</label>
                <input
                  type="number"
                  min="100"
                  step="100"
                  value={projectedDistanceKm}
                  onChange={(e) => setProjectedDistanceKm(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Carrier Profile</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600 dark:text-slate-300">Base Cost/kg/km</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">${currentCarrier.baseCostPerKgKm.toFixed(4)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-amber-500" /> Fuel Surcharge</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">+{currentCarrier.fuelSurchargePct}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-cyan-500" /> Transit Time</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{currentCarrier.avgTransitTime} days</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-700">
                <span className="text-sm text-slate-600 dark:text-slate-300">Delay Penalty (Hist)</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">${currentCarrier.historicalDelayPenalty}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:w-2/3 flex flex-col space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-emerald-50 dark:bg-emerald-900/10 p-5 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">Total Est. ROI</span>
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
                {totalROI >= 0 ? '+' : '-'}${Math.abs(totalROI).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-500 mt-1">
                {roiPercentage >= 0 ? '+' : ''}{roiPercentage.toFixed(1)}% vs Industry Avg
              </div>
            </div>
            
            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Transit Time Value</span>
                <Clock className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {transitTimeSavings >= 0 ? '+' : '-'}${Math.abs(transitTimeSavings).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">Gained from {currentCarrier.avgTransitTime} days avg transit</div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Penalty Avoidance</span>
                <ShieldCheck className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {delayPenaltySavings >= 0 ? '+' : '-'}${Math.abs(delayPenaltySavings).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">Based on historical delay data</div>
            </div>
          </div>

          <div className="flex-1 min-h-[250px] bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Value Distribution (vs Industry Avg)</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.2} />
                <XAxis type="number" tickFormatter={(value) => `$${value / 1000}k`} stroke="#64748b" fontSize={12} />
                <YAxis dataKey="name" type="category" width={120} stroke="#64748b" fontSize={12} fontWeight="bold" />
                <RechartsTooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc', fontSize: '12px', fontWeight: 'bold' }}
                  itemStyle={{ color: '#38bdf8' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Value']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
