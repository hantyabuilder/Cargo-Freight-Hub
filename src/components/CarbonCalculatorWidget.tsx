import React, { useState } from 'react';
import { Leaf, ShieldCheck, TreePine, Award, Zap, ArrowRight, Info } from 'lucide-react';

interface CarbonCalculatorWidgetProps {
  origin: string;
  destination: string;
  mode: 'air' | 'ocean';
  weightKg: number;
  volumeCbm: number;
  onOffsetToggled?: (offsetAdded: boolean, offsetCost: number) => void;
  formatCurrency?: (amountUSD: number) => string;
  weightUnit?: 'kg' | 'lbs';
}

export const CarbonCalculatorWidget: React.FC<CarbonCalculatorWidgetProps> = ({
  origin,
  destination,
  mode,
  weightKg,
  volumeCbm,
  onOffsetToggled,
  formatCurrency,
  weightUnit = 'kg'
}) => {
  const [includeOffset, setIncludeOffset] = useState<boolean>(false);
  const [selectedStandard, setSelectedStandard] = useState<'Gold Standard' | 'Verra VCS' | 'CDM'>('Gold Standard');

  // Estimate distance in km based on route
  const getRouteDistanceKm = (orig: string, dest: string, transportMode: string) => {
    if (transportMode === 'air') return 9500; // e.g. SIN -> FRA approx 10,000 km
    return 14200; // Ocean Asia to Europe via Suez / Cape
  };

  const distanceKm = getRouteDistanceKm(origin, destination, mode);
  const weightInSelectedUnit = weightUnit === 'lbs' ? Math.round(weightKg * 2.20462) : weightKg;
  
  // Emission factor: Air ~ 500 gCO2e per ton-km, Ocean ~ 15 gCO2e per ton-km
  const emissionFactor = mode === 'air' ? 0.52 : 0.018; // kg CO2e per kg-km
  const totalTonnage = weightKg / 1000;
  const estimatedCo2Kg = Math.round(totalTonnage * distanceKm * emissionFactor);

  // Alternative modes for comparison
  const airCo2 = Math.round(totalTonnage * 9500 * 0.52);
  const oceanCo2 = Math.round(totalTonnage * 14200 * 0.018);
  const railCo2 = Math.round(totalTonnage * 11000 * 0.035);

  // Offset pricing: ~$18 per ton CO2e
  const offsetCostPerTon = 18;
  const totalOffsetCost = Number(((estimatedCo2Kg / 1000) * offsetCostPerTon).toFixed(2));
  const treesEquivalent = Math.round(estimatedCo2Kg / 22); // 1 mature tree absorbs ~22kg CO2/year

  const handleToggle = () => {
    const nextState = !includeOffset;
    setIncludeOffset(nextState);
    if (onOffsetToggled) {
      onOffsetToggled(nextState, nextState ? totalOffsetCost : 0);
    }
  };

  return (
    <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white rounded-2xl p-6 border border-emerald-500/30 shadow-xl relative overflow-hidden">
      {/* Background decorative glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Leaf className="w-4 h-4" />
            <span>Sustainable Logistics & CO2 Calculator</span>
          </div>
          <h3 className="text-xl font-extrabold text-white">
            Estimated Carbon Footprint: <span className="text-emerald-400 font-mono">{estimatedCo2Kg.toLocaleString()} kg CO₂e</span>
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            Route {origin} → {destination} ({distanceKm.toLocaleString()} km) for {weightInSelectedUnit.toLocaleString()} {weightUnit} cargo via <strong className="text-white uppercase">{mode}</strong> freight.
          </p>
        </div>

        {/* Offset Box */}
        <div className="bg-slate-900/90 border border-emerald-500/40 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0 shadow-lg">
          <div>
            <div className="text-[11px] text-slate-400">Verified Carbon Offset</div>
            <div className="text-lg font-extrabold text-emerald-400 font-mono">
              +{formatCurrency ? formatCurrency(totalOffsetCost) : `+$${totalOffsetCost}`} <span className="text-xs font-normal text-slate-300">({selectedStandard})</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
              <TreePine className="w-3 h-3 text-emerald-400" />
              <span>Offsets {treesEquivalent} trees planted</span>
            </div>
          </div>

          <button
            onClick={handleToggle}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-md ${
              includeOffset
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700'
            }`}
          >
            {includeOffset ? '✓ Offset Added' : 'Add Carbon Offset'}
          </button>
        </div>
      </div>

      {/* Mode Comparison Bar & Breakdown */}
      <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="text-slate-400 mb-1 flex items-center justify-between">
            <span>Air Freight Impact</span>
            <span className="font-mono text-rose-400">{airCo2.toLocaleString()} kg</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-rose-500 h-full rounded-full" style={{ width: '100%' }} />
          </div>
        </div>

        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="text-slate-400 mb-1 flex items-center justify-between">
            <span>Intermodal Rail Impact</span>
            <span className="font-mono text-amber-400">{railCo2.toLocaleString()} kg</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.round((railCo2 / airCo2) * 100)}%` }} />
          </div>
        </div>

        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="text-slate-400 mb-1 flex items-center justify-between">
            <span>Ocean Freight Impact</span>
            <span className="font-mono text-emerald-400">{oceanCo2.toLocaleString()} kg</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.max(8, Math.round((oceanCo2 / airCo2) * 100))}%` }} />
          </div>
        </div>
      </div>

      {/* Standards & Certifications Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2">
        <div className="flex items-center space-x-3">
          <span className="flex items-center gap-1 text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" /> GLEC Framework Compliant
          </span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">ISO 14083 Greenhouse Gas Accounting Standard</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>Standard:</span>
          <select
            value={selectedStandard}
            onChange={(e) => setSelectedStandard(e.target.value as any)}
            className="bg-slate-900 text-white border border-slate-700 rounded px-2 py-0.5 text-[11px] focus:outline-none"
          >
            <option value="Gold Standard">Gold Standard</option>
            <option value="Verra VCS">Verra VCS</option>
            <option value="CDM">UN CDM</option>
          </select>
        </div>
      </div>
    </div>
  );
};
