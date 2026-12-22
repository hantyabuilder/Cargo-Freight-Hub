import React, { useState, useMemo } from 'react';
import { Plane, Ship, Search, ArrowRight, ShieldCheck, Clock, Leaf, DollarSign, CheckCircle2, X, AlertCircle, Star, TrendingUp, Sparkles, RefreshCw, Bookmark, Plus, Trash2, History } from 'lucide-react';
import { TransportMode, FreightQuote, RateSearchQuery, EBooking } from '../types';
import { CarbonCalculatorWidget } from './CarbonCalculatorWidget';
import { SmartBookingPanel } from './SmartBookingPanel';
import { useLanguage } from '../lib/LanguageContext';

export interface SavedRouteTemplate {
  id: string;
  name: string;
  mode: TransportMode;
  origin: string;
  destination: string;
  weight: number;
  volume: number;
  pieces: number;
  commodity: string;
}

export const calculateHistoricalPrices = (
  mode: TransportMode,
  origin: string,
  destination: string,
  weight: number,
  volume: number,
  commodity: string
) => {
  const getSeed = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  };

  const originSeed = getSeed(origin || "SIN");
  const destSeed = getSeed(destination || "FRA");
  const commoditySeed = getSeed(commodity || "General Cargo");
  const baseSeed = (originSeed + destSeed + commoditySeed) % 100;

  // Base rate per unit
  let basePricePerUnit = 0;
  if (mode === 'air') {
    // Air freight ranges from $3.20 to $6.80 per kg
    basePricePerUnit = 3.2 + (baseSeed % 35) / 10;
  } else {
    // Ocean LCL is $80 - $220 per CBM
    basePricePerUnit = 110 + (baseSeed % 110);
  }

  // Commodity multiplier
  let commodityMultiplier = 1.0;
  if (commodity?.includes('Electronics')) commodityMultiplier = 1.15;
  else if (commodity?.includes('Perishables') || commodity?.includes('Pharm')) commodityMultiplier = 1.35;
  else if (commodity?.includes('Automotive')) commodityMultiplier = 1.08;
  else if (commodity?.includes('Dangerous')) commodityMultiplier = 1.50;

  const chargeableWeight = mode === 'air'
    ? Math.max(weight, volume * 167)
    : volume;

  let basePrice = 0;
  if (mode === 'air') {
    basePrice = chargeableWeight * basePricePerUnit * commodityMultiplier;
  } else {
    if (volume >= 25) {
      // Container rate flat
      basePrice = (2700 + (baseSeed % 18) * 120) * commodityMultiplier;
    } else {
      // Per CBM LCL
      basePrice = volume * basePricePerUnit * commodityMultiplier;
    }
  }

  // Last 6 months (Feb, Mar, Apr, May, Jun, Jul)
  const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const seasonalMultipliers = [0.92, 0.96, 1.00, 1.04, 1.09, 1.14];

  const history = months.map((month, index) => {
    const monthPrice = basePrice * seasonalMultipliers[index];
    const fuelCost = monthPrice * (mode === 'air' ? 0.18 : 0.11);
    const handlingCost = mode === 'air' ? 145 : 320;
    const totalCost = Math.round(monthPrice + fuelCost + handlingCost);
    return {
      month,
      totalCost,
      freightCost: Math.round(monthPrice),
      fuelCost: Math.round(fuelCost),
      handlingCost
    };
  });

  const latestCost = history[history.length - 1].totalCost;
  const confidenceScore = 91 + (baseSeed % 8);
  const lowCost = Math.round(latestCost * 0.95);
  const highCost = Math.round(latestCost * 1.05);

  return {
    history,
    currentBaseline: latestCost,
    lowCost,
    highCost,
    confidenceScore,
    basePricePerUnit: Math.round(basePricePerUnit * 100) / 100
  };
};

interface RateSearchProps {
  onBookingCreated: (booking: EBooking) => void;
  setActiveTab: (tab: string) => void;
}

export const RateSearch: React.FC<RateSearchProps> = ({ onBookingCreated, setActiveTab }) => {
  const { t } = useLanguage();
  const [mode, setMode] = useState<TransportMode>('air');
  const [origin, setOrigin] = useState<string>('SIN');
  const [destination, setDestination] = useState<string>('FRA');
  const [weight, setWeight] = useState<number>(1250);
  const [volume, setVolume] = useState<number>(7.5);
  const [pieces, setPieces] = useState<number>(45);
  const [commodity, setCommodity] = useState<string>('General Cargo');
  const [readyDate, setReadyDate] = useState<string>('2026-08-01');

  // Weight Unit state & calculations
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');

  const weightInKg = useMemo(() => {
    return weightUnit === 'lbs' ? weight * 0.45359237 : weight;
  }, [weight, weightUnit]);

  const handleToggleWeightUnit = (unit: 'kg' | 'lbs') => {
    if (unit === weightUnit) return;
    setWeightUnit(unit);
    if (unit === 'lbs') {
      setWeight(prev => Math.round(prev * 2.20462));
    } else {
      setWeight(prev => Math.round(prev * 0.45359237));
    }
  };

  // --- Saved Route Templates State & Logic ---
  const [templates, setTemplates] = useState<SavedRouteTemplate[]>(() => {
    const saved = localStorage.getItem('webcargo_route_templates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: 'tpl-1',
        name: 'SIN-FRA Tech Shuttle',
        mode: 'air',
        origin: 'SIN',
        destination: 'FRA',
        weight: 1250,
        volume: 7.5,
        pieces: 45,
        commodity: 'Electronics & Semiconductors'
      },
      {
        id: 'tpl-2',
        name: 'SHA-RTM Auto Components',
        mode: 'ocean',
        origin: 'SHA',
        destination: 'RTM',
        weight: 18500,
        volume: 68.0,
        pieces: 120,
        commodity: 'Automotive Parts'
      },
      {
        id: 'tpl-3',
        name: 'HKG-JFK General Cargo',
        mode: 'air',
        origin: 'HKG',
        destination: 'JFK',
        weight: 800,
        volume: 5.0,
        pieces: 30,
        commodity: 'General Cargo'
      }
    ];
  });

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>('tpl-1');
  const [showSaveTemplateInput, setShowSaveTemplateInput] = useState<boolean>(false);
  const [newTemplateName, setNewTemplateName] = useState<string>('');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  const handleApplyTemplate = (tpl: SavedRouteTemplate) => {
    setSelectedTemplateId(tpl.id);
    setMode(tpl.mode);
    setOrigin(tpl.origin);
    setDestination(tpl.destination);
    setWeight(weightUnit === 'lbs' ? Math.round(tpl.weight * 2.20462) : tpl.weight);
    setVolume(tpl.volume);
    setPieces(tpl.pieces);
    setCommodity(tpl.commodity);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName.trim()) return;
    
    const newTpl: SavedRouteTemplate = {
      id: `tpl-${Date.now()}`,
      name: newTemplateName.trim(),
      mode,
      origin,
      destination,
      weight: weightUnit === 'lbs' ? Math.round(weight * 0.45359237) : weight,
      volume,
      pieces,
      commodity
    };

    const updated = [...templates, newTpl];
    setTemplates(updated);
    localStorage.setItem('webcargo_route_templates', JSON.stringify(updated));
    setSelectedTemplateId(newTpl.id);
    setNewTemplateName('');
    setShowSaveTemplateInput(false);
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = templates.filter(t => t.id !== id);
    setTemplates(updated);
    localStorage.setItem('webcargo_route_templates', JSON.stringify(updated));
    if (selectedTemplateId === id) {
      setSelectedTemplateId(null);
    }
  };

  const historicalQuote = useMemo(() => {
    return calculateHistoricalPrices(mode, origin, destination, weightInKg, volume, commodity);
  }, [mode, origin, destination, weightInKg, volume, commodity]);

  const displayBasePricePerUnit = useMemo(() => {
    if (mode === 'ocean') return historicalQuote.basePricePerUnit;
    return weightUnit === 'lbs'
      ? Math.round((historicalQuote.basePricePerUnit * 0.45359237) * 100) / 100
      : historicalQuote.basePricePerUnit;
  }, [historicalQuote.basePricePerUnit, mode, weightUnit]);

  const points = useMemo(() => {
    const prices = historicalQuote.history.map(item => item.totalCost);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const range = maxP - minP || 1;
    
    return historicalQuote.history.map((h, i) => {
      const x = 35 + i * 86; // spread 6 points evenly across 35 - 465
      const y = 80 - ((h.totalCost - minP) / range) * 60; // scale between 20 and 80 inside 100 height
      return { x, y, ...h };
    });
  }, [historicalQuote]);

  const [loading, setLoading] = useState<boolean>(false);
  const [quotes, setQuotes] = useState<FreightQuote[]>([]);
  const [searched, setSearched] = useState<boolean>(false);
  const [selectedQuote, setSelectedQuote] = useState<FreightQuote | null>(null);
  const [shipperName, setShipperName] = useState<string>('Apex Global Logistics');
  const [consigneeName, setConsigneeName] = useState<string>('EuroTrade GmbH');
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  // Carbon Offset State
  const [offsetAdded, setOffsetAdded] = useState<boolean>(false);
  const [offsetCostAmt, setOffsetCostAmt] = useState<number>(0);

  // Currency State
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP' | 'JPY'>('USD');

  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥'
  };

  const exchangeRates: Record<string, number> = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.78,
    JPY: 155.0
  };

  const formatCurrency = (amountUSD: number) => {
    const converted = amountUSD * exchangeRates[currency];
    const symbol = currencySymbols[currency];
    if (currency === 'JPY') {
      return `${symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${symbol}${converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Filters
  const [directOnly, setDirectOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'price' | 'transit' | 'carbon'>('price');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setBookingSuccess(null);
    try {
      const query: RateSearchQuery = {
        mode,
        origin,
        destination,
        weight: Math.round(weightInKg),
        volume,
        pieces,
        commodity,
        readyDate
      };
      const res = await fetch('/api/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query)
      });
      const data = await res.json();
      setQuotes(data.quotes || []);
      setSearched(true);
    } catch (err) {
      console.error("Failed to fetch rates", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = async () => {
    if (!selectedQuote) return;
    try {
      const finalCost = selectedQuote.totalCost + (offsetAdded ? offsetCostAmt : 0);
      const payload = {
        quoteId: selectedQuote.id,
        carrierName: selectedQuote.carrierName + (offsetAdded ? ' (Carbon Neutral)' : ''),
        carrierCode: selectedQuote.carrierCode,
        mode: selectedQuote.mode,
        origin: selectedQuote.origin,
        destination: selectedQuote.destination,
        shipperName,
        consigneeName,
        weightKg: Math.round(weightInKg),
        volumeCbm: volume,
        pieces,
        commodity,
        totalCost: finalCost,
        departureDate: selectedQuote.departureDate,
        estimatedArrival: selectedQuote.arrivalDate,
        flightOrVessel: `${selectedQuote.flightOrVesselNumber} (${selectedQuote.aircraftOrVesselName || 'Standard Service'})`
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const newBooking = await res.json();
      onBookingCreated(newBooking);
      setBookingSuccess(`E-Booking confirmed successfully! Ref: ${newBooking.bookingRef} | AWB/BOL: ${newBooking.awbOrBolNumber}`);
      setSelectedQuote(null);
    } catch (err) {
      console.error("Booking error", err);
    }
  };

  // Filter & Sort quotes
  const filteredQuotes = quotes
    .filter(q => (directOnly ? q.routeType === 'Direct' : true))
    .sort((a, b) => {
      if (sortBy === 'price') return a.totalCost - b.totalCost;
      if (sortBy === 'transit') return a.transitTimeDays - b.transitTimeDays;
      if (sortBy === 'carbon') return a.carbonEmissionKg - b.carbonEmissionKg;
      return 0;
    });

  return (
    <div className="flex flex-col lg:flex-row gap-8 pb-12">
      <div className="flex-1 space-y-8">
        {/* Search Header Form */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Instant Freight Rate Search & E-Booking</h1>
            <p className="text-sm text-slate-500">Compare live airline & ocean carrier spot rates instantly</p>
          </div>
          {/* Mode Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => { setMode('air'); setOrigin('SIN'); setDestination('FRA'); }}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'air' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Plane className="w-4 h-4 text-cyan-600" />
              <span>Air Cargo</span>
            </button>
            <button
              onClick={() => { setMode('ocean'); setOrigin('SHA'); setDestination('RTM'); }}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'ocean' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Ship className="w-4 h-4 text-blue-600" />
              <span>Ocean Freight</span>
            </button>
          </div>
        </div>

        {bookingSuccess && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span className="font-medium text-sm">{bookingSuccess}</span>
            </div>
            <button
              onClick={() => setActiveTab('bookings')}
              className="text-xs font-bold bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors"
            >
              View Bookings →
            </button>
          </div>
        )}

        {/* Saved Route Templates Quick Bar */}
        <div className="mb-6 bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Saved Route Templates</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowSaveTemplateInput(!showSaveTemplateInput);
                setNewTemplateName(`${mode.toUpperCase()} - ${origin}➔${destination} - ${commodity.split(' ')[0]}`);
              }}
              className="text-xs font-bold text-cyan-600 hover:text-cyan-500 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5" />
              + Save Current Route as Template
            </button>
          </div>

          {/* Save Template Inline Form */}
          {showSaveTemplateInput && (
            <form onSubmit={handleSaveTemplate} className="mb-4 bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex-1 w-full">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Template Name</label>
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="e.g. SIN-FRA Electronics Priority"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  required
                />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto pt-4 sm:pt-0">
                <button
                  type="button"
                  onClick={() => setShowSaveTemplateInput(false)}
                  className="flex-1 sm:flex-initial text-xs font-semibold text-slate-500 hover:text-slate-700 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 sm:flex-initial text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 py-2 rounded-lg shadow-sm transition-colors"
                >
                  Save Template
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {templates.map((tpl) => {
              const isSelected = selectedTemplateId === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => handleApplyTemplate(tpl)}
                  className={`group relative flex items-start justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500 text-white shadow-md'
                      : 'bg-white border-slate-200/80 text-slate-700 hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${
                        tpl.mode === 'air'
                          ? isSelected ? 'bg-cyan-950 text-cyan-400' : 'bg-cyan-50 text-cyan-700'
                          : isSelected ? 'bg-blue-950 text-blue-400' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {tpl.mode}
                      </span>
                      <span className="font-bold text-xs truncate max-w-[140px]" title={tpl.name}>
                        {tpl.name}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold flex items-center gap-1 opacity-85">
                      <span>{tpl.origin}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                      <span>{tpl.destination}</span>
                    </div>
                    <div className="text-[10px] opacity-75 truncate max-w-[170px]">
                      {Math.round(weightUnit === 'lbs' ? tpl.weight * 2.20462 : tpl.weight).toLocaleString()} {weightUnit} · {tpl.volume} CBM · {tpl.commodity}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleDeleteTemplate(tpl.id, e)}
                    className="p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 text-slate-400 transition-all cursor-pointer"
                    title="Delete template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                {mode === 'air' ? `${t('origin')} (IATA)` : t('origin')}
              </label>
              <select
                value={origin}
                onChange={(e) => { setOrigin(e.target.value); setSelectedTemplateId(null); }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              >
                {mode === 'air' ? (
                  <>
                    <option value="SIN">SIN - Singapore Changi Airport</option>
                    <option value="HKG">HKG - Hong Kong International</option>
                    <option value="FRA">FRA - Frankfurt Airport</option>
                    <option value="JFK">JFK - New York John F. Kennedy</option>
                    <option value="DXB">DXB - Dubai International</option>
                  </>
                ) : (
                  <>
                    <option value="SHA">SHA - Shanghai Port, China</option>
                    <option value="NBO">NBO - Ningbo-Zhoushan, China</option>
                    <option value="SIN">SIN - Port of Singapore</option>
                    <option value="RTM">RTM - Port of Rotterdam, Netherlands</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                {mode === 'air' ? `${t('destination')} (IATA)` : t('destination')}
              </label>
              <select
                value={destination}
                onChange={(e) => { setDestination(e.target.value); setSelectedTemplateId(null); }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              >
                {mode === 'air' ? (
                  <>
                    <option value="FRA">FRA - Frankfurt Airport, Germany</option>
                    <option value="JFK">JFK - New York JFK, USA</option>
                    <option value="LHR">LHR - London Heathrow, UK</option>
                    <option value="LAX">LAX - Los Angeles Intl, USA</option>
                    <option value="NRT">NRT - Tokyo Narita, Japan</option>
                  </>
                ) : (
                  <>
                    <option value="RTM">RTM - Port of Rotterdam, Netherlands</option>
                    <option value="LAX">LAX - Port of Los Angeles, USA</option>
                    <option value="HAM">HAM - Port of Hamburg, Germany</option>
                    <option value="NYC">NYC - Port of New York, USA</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Ready Date</label>
              <input
                type="date"
                value={readyDate}
                onChange={(e) => { setReadyDate(e.target.value); setSelectedTemplateId(null); }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold uppercase text-slate-500">
                  {mode === 'air' ? `${t('weight')} (${t('actualWeight')})` : `${t('weight')} (Container / Cargo)`}
                </label>
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => handleToggleWeightUnit('kg')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                      weightUnit === 'kg' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    KG
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleWeightUnit('lbs')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                      weightUnit === 'lbs' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    LBS
                  </button>
                </div>
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => { setWeight(Number(e.target.value)); setSelectedTemplateId(null); }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none uppercase">
                  {weightUnit}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">{t('volume')} (CBM)</label>
              <input
                type="number"
                step="0.1"
                value={volume}
                onChange={(e) => { setVolume(Number(e.target.value)); setSelectedTemplateId(null); }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Pieces / Packages</label>
              <input
                type="number"
                value={pieces}
                onChange={(e) => { setPieces(Number(e.target.value)); setSelectedTemplateId(null); }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">{t('cargoType')}</label>
              <select
                value={commodity}
                onChange={(e) => { setCommodity(e.target.value); setSelectedTemplateId(null); }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              >
                <option value="General Cargo">General Cargo</option>
                <option value="Electronics & Semiconductors">Electronics & Semiconductors</option>
                <option value="Perishables / Pharmaceuticals">Perishables / Pharmaceuticals</option>
                <option value="Automotive Parts">Automotive Parts</option>
                <option value="Dangerous Goods (Class 9)">Dangerous Goods (Class 9)</option>
              </select>
            </div>
          </div>

          {/* Historical Price Analysis & Instant Quote Suggestion Widget */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/80 rounded-2xl p-5 md:p-6 space-y-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-4 border-b border-slate-200/60 gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-cyan-100/85 text-cyan-700 flex items-center justify-center font-bold">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm tracking-wide uppercase">Historical Quote & Lane Intelligence</h3>
                  <p className="text-xs text-slate-500">Automated baseline recommendation based on historical shipment data</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
                  {(['USD', 'EUR', 'GBP', 'JPY'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setCurrency(curr)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold tracking-wider transition-all duration-150 cursor-pointer ${
                        currency === curr
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-bold text-slate-400 uppercase">Confidence Level:</span>
                <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-lg border border-emerald-100/80 flex items-center gap-1 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  {historicalQuote.confidenceScore}% (High)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Side: Pricing Suggestion Details */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Suggested Baseline Price</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-slate-900 tracking-tight">
                      {formatCurrency(historicalQuote.currentBaseline)}
                    </span>
                    <span className="text-xs font-bold text-slate-400 uppercase">{currency}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Expected marketplace range is between <strong className="text-slate-700 font-bold">{formatCurrency(historicalQuote.lowCost)}</strong> and <strong className="text-slate-700 font-bold">{formatCurrency(historicalQuote.highCost)}</strong> depending on space availability.
                  </p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 space-y-2 text-xs shadow-sm">
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Base Freight Charge ({mode === 'air' ? `per ${weightUnit === 'lbs' ? 'lb' : 'kg'}` : 'per CBM'})</span>
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(displayBasePricePerUnit)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Estimated Fuel Adjustment</span>
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(historicalQuote.history[5].fuelCost)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>Terminal / Handling fees</span>
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(historicalQuote.history[5].handlingCost)}
                    </span>
                  </div>
                  <div className="w-full h-px bg-slate-100 my-1"></div>
                  <div className="flex justify-between items-center font-bold text-slate-900 text-sm pt-0.5">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                      Baseline Total
                    </span>
                    <span className="text-cyan-600">
                      {formatCurrency(historicalQuote.currentBaseline)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Side: Trend Chart Sparkline */}
              <div className="lg:col-span-7 bg-white rounded-xl p-4.5 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <History className="w-4 h-4 text-cyan-500" />
                      6-Month Trend (Lane Index)
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Hover nodes for monthly breakout</span>
                  </div>
                  <p className="text-[11px] text-slate-500">Historical seasonal index for {origin} ➔ {destination} corridor ({commodity})</p>
                </div>

                <div className="relative h-24 w-full">
                  <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
                    {/* Grid Lines */}
                    <line x1="20" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3" />
                    <line x1="20" y1="50" x2="480" y2="50" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3" />
                    <line x1="20" y1="80" x2="480" y2="80" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3" />

                    {/* Gradient Definition */}
                    <defs>
                      <linearGradient id="trend-gradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Area path */}
                    <path
                      d={`M ${points[0].x} 95 L ${points.map(p => `${p.x} ${p.y}`).join(' L ')} L ${points[points.length-1].x} 95 Z`}
                      fill="url(#trend-gradient)"
                    />

                    {/* Sparkline Line */}
                    <path
                      d={points.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '')}
                      fill="none"
                      stroke="#0891b2"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Interactive dots */}
                    {points.map((pt, idx) => {
                      const isHovered = hoveredPointIndex === idx;
                      return (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 6 : 4}
                          className="transition-all duration-150 cursor-pointer"
                          fill={isHovered ? "#0891b2" : "#ffffff"}
                          stroke="#0891b2"
                          strokeWidth="2.5"
                          onMouseEnter={() => setHoveredPointIndex(idx)}
                          onMouseLeave={() => setHoveredPointIndex(null)}
                        />
                      );
                    })}
                  </svg>
                </div>

                {/* X-Axis labels */}
                <div className="flex justify-between px-4 text-[10px] font-bold text-slate-400 uppercase">
                  {points.map((p, idx) => (
                    <span
                      key={idx}
                      className={`transition-colors duration-150 ${hoveredPointIndex === idx ? 'text-cyan-600' : ''}`}
                    >
                      {p.month}
                    </span>
                  ))}
                </div>

                {/* Info Display panel */}
                <div className="bg-slate-50 border border-slate-200/50 rounded-lg p-2.5 text-xs text-center min-h-[42px] flex items-center justify-center font-medium">
                  {hoveredPointIndex !== null ? (
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                      <span className="font-bold text-slate-800">{points[hoveredPointIndex].month} Baseline:</span>
                      <span className="font-black text-cyan-600">{formatCurrency(points[hoveredPointIndex].totalCost)}</span>
                      <span className="text-[10px] text-slate-400">
                        (Freight: {formatCurrency(points[hoveredPointIndex].freightCost)} · Fuel: {formatCurrency(points[hoveredPointIndex].fuelCost)} · Handling: {formatCurrency(points[hoveredPointIndex].handlingCost)})
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-400 italic font-normal">Hover over the monthly sparkline nodes to view pricing breakout</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-8 py-4 rounded-xl shadow-lg transition-all flex items-center space-x-2 text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Querying Carrier APIs...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 text-cyan-400" />
                  <span>Search Live Carrier Rates</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {searched && (
        <div className="space-y-6">
          {/* CO2 Emission Calculator & Sustainable Logistics Widget */}
          <CarbonCalculatorWidget
            origin={origin}
            destination={destination}
            mode={mode}
            weightKg={Math.round(weightInKg)}
            volumeCbm={volume}
            onOffsetToggled={(added, cost) => {
              setOffsetAdded(added);
              setOffsetCostAmt(cost);
            }}
            formatCurrency={formatCurrency}
            weightUnit={weightUnit}
          />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="bg-cyan-50 text-cyan-700 px-3 py-1 rounded-lg text-xs font-bold w-fit">
                {filteredQuotes.length} Rates Found
              </span>
              <span className="text-sm text-slate-500">
                Route: <strong className="text-slate-900">{origin}</strong> to <strong className="text-slate-900">{destination}</strong>
              </span>
            </div>

            {/* Estimated Total Shipment Weight & Dimensional Metrics Display */}
            {(() => {
              const volWeightKg = Math.round(mode === 'air' ? volume * 167 : volume * 333);
              const displayVolWeight = weightUnit === 'lbs' ? Math.round(volWeightKg * 2.20462) : volWeightKg;
              const displayTotalWeight = weightUnit === 'lbs' 
                ? Math.max(weight, Math.round(volWeightKg * 2.20462)) 
                : Math.max(weight, volWeightKg);
              return (
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-semibold uppercase text-[10px]">Actual Weight</span>
                    <strong className="text-slate-900 font-bold">{weight.toLocaleString()} {weightUnit}</strong>
                  </div>
                  <div className="w-px h-6 bg-slate-200" />
                  <div>
                    <span className="text-slate-400 block font-semibold uppercase text-[10px]">Est. Volumetric Weight</span>
                    <strong className="text-slate-900 font-bold">
                      {displayVolWeight.toLocaleString()} {weightUnit}
                    </strong>
                    <span className="text-[10px] text-cyan-600 ml-1 font-medium">({mode === 'air' ? '1:167 Air' : '1:333 Ocean'})</span>
                  </div>
                  <div className="w-px h-6 bg-slate-200" />
                  <div>
                    <span className="text-slate-400 block font-semibold uppercase text-[10px]">Estimated Total Shipment Weight</span>
                    <strong className="text-cyan-700 font-extrabold text-sm">
                      {displayTotalWeight.toLocaleString()} {weightUnit}
                    </strong>
                  </div>
                  <div className="w-px h-6 bg-slate-200 hidden sm:block" />
                  <div className="flex items-center space-x-1.5 bg-white border border-slate-200 rounded-lg p-0.5 shadow-sm">
                    <button
                      type="button"
                      onClick={() => handleToggleWeightUnit('kg')}
                      className={`px-2.5 py-1 rounded text-[10px] font-black transition-all cursor-pointer ${
                        weightUnit === 'kg' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      KG
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleWeightUnit('lbs')}
                      className={`px-2.5 py-1 rounded text-[10px] font-black transition-all cursor-pointer ${
                        weightUnit === 'lbs' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      LBS
                    </button>
                  </div>
                </div>
              );
            })()}

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl p-1 shadow-sm">
                <span className="text-[10px] font-black uppercase text-slate-400 px-2">Currency</span>
                <div className="flex items-center gap-1">
                  {(['USD', 'EUR', 'GBP', 'JPY'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setCurrency(curr)}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold tracking-wider transition-all duration-150 cursor-pointer ${
                        currency === curr
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/40'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={directOnly}
                  onChange={(e) => setDirectOnly(e.target.checked)}
                  className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 w-4 h-4"
                />
                <span className="font-medium">Direct Only</span>
              </label>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase text-slate-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-900 focus:outline-none"
                >
                  <option value="price">Lowest Price</option>
                  <option value="transit">Fastest Transit</option>
                  <option value="carbon">Lowest CO2</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quotes List */}
          <div className="space-y-4">
            {filteredQuotes.map((quote) => (
              <div
                key={quote.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:border-cyan-500/50 transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
              >
                {/* Carrier info & Flight/Vessel */}
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl shadow-inner">
                    {quote.carrierLogo}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-slate-900 text-lg">{quote.carrierName}</h3>
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                        {quote.carrierCode}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Service: <strong className="text-slate-700">{quote.flightOrVesselNumber}</strong> ({quote.aircraftOrVesselName})
                    </p>
                    <div className="flex items-center space-x-3 mt-3 text-xs text-slate-600">
                      <span className="inline-flex items-center bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded font-medium">
                        {quote.routeType}
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {quote.transitTimeDays} Days Transit
                      </span>
                      <span className="flex items-center text-emerald-600 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                        {quote.reliabilityScore}% On-time
                      </span>
                      <span className="flex items-center text-slate-500">
                        <Leaf className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                        {quote.carbonEmissionKg} kg CO2e
                      </span>
                    </div>
                  </div>
                </div>

                {/* Schedule & Routing timeline */}
                <div className="hidden xl:flex flex-col items-center text-center px-4">
                  <span className="text-xs font-bold text-slate-400">{quote.origin}</span>
                  <div className="flex items-center space-x-2 my-1">
                    <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
                    <div className="w-16 h-0.5 bg-slate-200"></div>
                    <span className="text-xs font-semibold text-slate-700">{quote.transitTimeDays}d</span>
                    <div className="w-16 h-0.5 bg-slate-200"></div>
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  </div>
                  <span className="text-xs font-bold text-slate-400">{quote.destination}</span>
                </div>

                {/* Pricing & Book CTA */}
                <div className="flex items-center justify-between w-full lg:w-auto lg:justify-end space-x-6 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
                  <div className="text-left lg:text-right">
                    <div className="text-xs text-slate-500 uppercase font-medium">Total Rate</div>
                    <div className="text-2xl font-extrabold text-slate-900">{formatCurrency(quote.totalCost)}</div>
                    <div className="text-[11px] text-slate-400">
                      {formatCurrency(quote.mode === 'air' && weightUnit === 'lbs' ? quote.ratePerUnit * 0.45359237 : quote.ratePerUnit)}/
                      {quote.mode === 'air' ? (weightUnit === 'lbs' ? 'lb' : 'kg') : 'unit'} + surcharges
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedQuote(quote)}
                    className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center space-x-1.5 text-sm cursor-pointer"
                  >
                    <span>Instant E-Book</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instant E-Booking Modal */}
      {selectedQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setSelectedQuote(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold text-lg shrink-0">
                  {selectedQuote.carrierLogo}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Confirm E-Booking</h2>
                  <p className="text-xs text-slate-500">Carrier: {selectedQuote.carrierName} ({selectedQuote.flightOrVesselNumber})</p>
                </div>
              </div>

              {/* Prominent Unit Switcher in Booking Summary */}
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleWeightUnit('kg')}
                  className={`px-2.5 py-1 rounded text-[10px] font-black transition-all cursor-pointer ${
                    weightUnit === 'kg' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  KG
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleWeightUnit('lbs')}
                  className={`px-2.5 py-1 rounded text-[10px] font-black transition-all cursor-pointer ${
                    weightUnit === 'lbs' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  LBS
                </button>
              </div>
            </div>

            <div className="space-y-4 mb-6 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Route:</span>
                <span className="font-semibold text-slate-900">{selectedQuote.origin} → {selectedQuote.destination}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Weight & Volume:</span>
                <span className="font-semibold text-slate-900">{weight.toLocaleString()} {weightUnit} / {volume} CBM ({pieces} pcs)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transit Time:</span>
                <span className="font-semibold text-slate-900">{selectedQuote.transitTimeDays} Days ({selectedQuote.routeType})</span>
              </div>
              {offsetAdded && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span className="flex items-center gap-1">🌿 Verified Carbon Offset</span>
                  <span>+{formatCurrency(offsetCostAmt)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-base text-slate-900">
                <span>Total Cost (All-In):</span>
                <span className="text-cyan-600">{formatCurrency(selectedQuote.totalCost + (offsetAdded ? offsetCostAmt : 0))}</span>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Shipper Name</label>
                <input
                  type="text"
                  value={shipperName}
                  onChange={(e) => setShipperName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-sm font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Consignee Name</label>
                <input
                  type="text"
                  value={consigneeName}
                  onChange={(e) => setConsigneeName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-sm font-medium focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setSelectedQuote(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleBookNow}
                className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-3 rounded-xl transition-colors text-sm shadow-md"
              >
                Confirm E-Booking
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
      
      {/* Side Panel */}
      <div className="lg:w-80 shrink-0">
        <div className="sticky top-24">
          <SmartBookingPanel 
            mode={mode}
            origin={origin}
            destination={destination}
            weight={weight}
            volume={volume}
            commodity={commodity}
          />
        </div>
      </div>
    </div>
  );
};
