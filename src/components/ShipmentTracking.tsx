import React, { useState } from 'react';
import { TrackingResult, RouteOptimizationResult } from '../types';
import { ShipmentRouteMap } from './ShipmentRouteMap';
import { 
  Search, Plane, Ship, CheckCircle2, Clock, MapPin, ArrowRight, 
  ShieldCheck, ExternalLink, RefreshCw, Download, Share2, Copy, 
  Check, X, Bot, Sparkles, AlertTriangle, AlertOctagon, Timer, 
  Leaf, ChevronRight, BarChart2, Flame, FileWarning, FileText, UploadCloud 
} from 'lucide-react';

interface ChokepointDelay {
  name: string;
  delayDays: number;
  status: string;
}

interface CongestionSentinelResult {
  analyzedAt: string;
  shipmentId: string;
  congestionIndex: number;
  globalMaritimeStatus: string;
  activeChokepointDelays: ChokepointDelay[];
  suggestedBufferHours: number;
  bufferExplanation: string;
  originalEta: string;
  adjustedEta: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  geopoliticalThreatImpact: string;
}

interface ShipmentTrackingProps {
  initialTrackingNumber?: string | null;
  onClearInitialNumber?: () => void;
  onAddNotification?: (notif: any) => void;
}

export const ShipmentTracking: React.FC<ShipmentTrackingProps> = ({
  initialTrackingNumber,
  onClearInitialNumber,
  onAddNotification
}) => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [activeModeFilter, setActiveModeFilter] = useState<'all' | 'air' | 'ocean'>('all');
  const [showAiRouteModal, setShowAiRouteModal] = useState(false);
  const [aiRouteLoading, setAiRouteLoading] = useState(false);
  const [aiOptimizationResult, setAiOptimizationResult] = useState<RouteOptimizationResult | null>(null);
  const [selectedAlternativeIdx, setSelectedAlternativeIdx] = useState<number>(0);

  // AI Congestion Sentinel states
  const [isSentinelActive, setIsSentinelActive] = useState(false);
  const [sentinelLoading, setSentinelLoading] = useState(false);
  const [sentinelResult, setSentinelResult] = useState<CongestionSentinelResult | null>(null);
  const [nextSentinelTicks, setNextSentinelTicks] = useState(45);
  const [sentinelHistory, setSentinelHistory] = useState<CongestionSentinelResult[]>([]);
  const [bufferApplied, setBufferApplied] = useState(false);

  const triggerSentinelAnalysis = async (shipmentToAnalyze = result) => {
    if (!shipmentToAnalyze) return;
    setSentinelLoading(true);
    try {
      const res = await fetch('/api/ai/congestion-buffer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackingNumber: shipmentToAnalyze.awbOrBolNumber,
          carrierName: shipmentToAnalyze.carrierName,
          mode: shipmentToAnalyze.mode,
          origin: shipmentToAnalyze.origin,
          destination: shipmentToAnalyze.destination,
          flightOrVessel: shipmentToAnalyze.flightOrVessel,
          estimatedDelivery: shipmentToAnalyze.estimatedDelivery
        })
      });
      const data = await res.json();
      if (data && data.result) {
        setSentinelResult(data.result);
        setSentinelHistory(prev => [data.result, ...prev.slice(0, 9)]);
      }
    } catch (err) {
      console.error("Failed to fetch congestion buffer recommendations", err);
    } finally {
      setSentinelLoading(false);
    }
  };

  const handleApplyBuffer = () => {
    if (!result || !sentinelResult) return;
    const newEta = sentinelResult.adjustedEta;
    
    // Update active result
    setResult(prev => prev ? { ...prev, estimatedDelivery: newEta } : null);
    
    // Update tracked list
    setTrackedList(prev => prev.map(item => 
      item.awbOrBolNumber === result.awbOrBolNumber 
        ? { 
            ...item, 
            estimatedDelivery: newEta,
            events: [
              {
                timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
                status: "AI Buffer Applied",
                location: "AI Sentinel Gateway",
                description: `ETA buffer of +${sentinelResult.suggestedBufferHours}h applied due to AI Congestion Sentinel recommendation.`,
                completed: true
              },
              ...item.events
            ]
          } 
        : item
    ));

    setBufferApplied(true);
  };

  // Reset when result changes
  React.useEffect(() => {
    setSentinelResult(null);
    setSentinelHistory([]);
    setBufferApplied(false);
    setNextSentinelTicks(45);
  }, [result?.awbOrBolNumber]);

  // Periodic interval tick
  React.useEffect(() => {
    if (!isSentinelActive || !result) {
      return;
    }

    // Trigger immediately if no result yet
    if (!sentinelResult && !sentinelLoading) {
      triggerSentinelAnalysis(result);
    }

    const intervalId = setInterval(() => {
      setNextSentinelTicks(prev => {
        if (prev <= 1) {
          triggerSentinelAnalysis(result);
          return 45; // reset
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isSentinelActive, result?.awbOrBolNumber, sentinelResult, sentinelLoading]);

  // Automated Route Anomaly Monitoring
  const [anomalyDetected, setAnomalyDetected] = useState(false);
  const [anomalyDetails, setAnomalyDetails] = useState<{type: string, message: string} | null>(null);

  React.useEffect(() => {
    if (!result) {
      setAnomalyDetected(false);
      setAnomalyDetails(null);
      return;
    }

    // Simulate anomaly detection after a few seconds of tracking
    const anomalyTimer = setTimeout(() => {
      // For demonstration, always trigger anomaly on specific shipment if it's Maersk, otherwise 40% chance
      const shouldTrigger = result.carrierName.includes('Maersk') || Math.random() > 0.6;
      if (shouldTrigger) {
        setAnomalyDetected(true);
        const anomalyMsg = result.mode === 'ocean' 
          ? { type: 'Unscheduled Route Deviation', message: 'Vessel deviated from planned maritime corridor. Suspected congestion avoidance maneuver or weather evasion.' }
          : { type: 'Unusual Speed Change', message: 'Aircraft cruising speed dropped significantly. Potential severe headwind or ATC rerouting.' };
        setAnomalyDetails(anomalyMsg);

        if (onAddNotification) {
          onAddNotification({
            id: `anomaly-${Date.now()}`,
            title: `Critical Route Anomaly: ${anomalyMsg.type}`,
            message: `Automated Sentinel flagged an anomaly for ${result.awbOrBolNumber}: ${anomalyMsg.message}`,
            type: 'error',
            timestamp: 'Just now',
            read: false,
            awbOrBol: result.awbOrBolNumber
          });
        }
      }
    }, 5000);

    return () => clearTimeout(anomalyTimer);
  }, [result?.awbOrBolNumber]);

  const handleGetAiRouteSuggestions = async () => {
    if (!result) return;
    setShowAiRouteModal(true);
    setAiRouteLoading(true);
    setAiOptimizationResult(null);
    setSelectedAlternativeIdx(0);
    try {
      const res = await fetch('/api/ai/route-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shipment: result })
      });
      const data = await res.json();
      setAiOptimizationResult(data.result || null);
    } catch (err) {
      console.error('Failed to fetch AI route suggestions', err);
    } finally {
      setAiRouteLoading(false);
    }
  };
  const [trackedList, setTrackedList] = useState<TrackingResult[]>([
    {
      trackingNumber: "AWB-176-92837492",
      awbOrBolNumber: "AWB-176-92837492",
      carrierName: "Emirates SkyCargo",
      mode: "air",
      origin: "SIN (Singapore)",
      destination: "FRA (Frankfurt)",
      currentStatus: "In Transit - Airborne over Middle East",
      estimatedDelivery: "2026-07-30 18:30 UTC",
      flightOrVessel: "EK-432 (Boeing 777F)",
      events: [
        { timestamp: "2026-07-29 02:15", status: "Flight Departed", location: "SIN Changi Cargo Terminal", description: "Cargo loaded onto Boeing 777F Freighter. Flight EK-432 departed on schedule.", completed: true }
      ]
    },
    {
      trackingNumber: "BOL-MSCU-902834",
      awbOrBolNumber: "BOL-MSCU-902834",
      carrierName: "Maersk Line",
      mode: "ocean",
      origin: "SHA (Shanghai)",
      destination: "RTM (Rotterdam)",
      currentStatus: "In Transit - Vessel underway in Indian Ocean",
      estimatedDelivery: "2026-08-28 14:00 UTC",
      flightOrVessel: "MAERSK MC-KINNEY MOLLER V.042W",
      events: [
        { timestamp: "2026-08-02 10:00", status: "Vessel Departed Berth", location: "SHA Shanghai Port", description: "Container loaded on Triple-E vessel. Departure confirmed.", completed: true }
      ]
    }
  ]);

  const sampleNumbers = [
    { label: 'Air Waybill (AWB)', code: 'AWB-176-92837492', carrier: 'Emirates SkyCargo' },
    { label: 'Ocean Bill of Lading (BOL)', code: 'BOL-MSCU-902834', carrier: 'Maersk Line' }
  ];

  const filteredTrackedList = trackedList.filter(item => {
    const q = filterQuery.toLowerCase();
    const matchesQuery = (
      item.carrierName.toLowerCase().includes(q) ||
      item.flightOrVessel.toLowerCase().includes(q) ||
      item.awbOrBolNumber.toLowerCase().includes(q)
    );
    const matchesMode = activeModeFilter === 'all' || item.mode === activeModeFilter;
    return matchesQuery && matchesMode;
  });

  const handleSearch = async (numToSearch?: string) => {
    const query = numToSearch || trackingNumber;
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/track/${encodeURIComponent(query.trim())}`);
      if (!res.ok) throw new Error('Tracking data not found');
      const data = await res.json();
      setResult(data);
      setTrackedList(prev => {
        if (!prev.some(item => item.awbOrBolNumber === data.awbOrBolNumber)) {
          return [data, ...prev];
        }
        return prev;
      });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch tracking information');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (initialTrackingNumber) {
      setTrackingNumber(initialTrackingNumber);
      handleSearch(initialTrackingNumber);
      if (onClearInitialNumber) {
        onClearInitialNumber();
      }
    }
  }, [initialTrackingNumber, onClearInitialNumber]);

  React.useEffect(() => {
    if (!result?.trackingNumber) return;
    const intervalId = setInterval(() => {
      handleSearch(result.trackingNumber);
    }, 60000); // 60 seconds polling
    return () => clearInterval(intervalId);
  }, [result?.trackingNumber]);

  const [mapLayer, setMapLayer] = useState<'standard' | 'satellite' | 'terrain'>('standard');

  const handleExportCSV = () => {
    if (!result) return;
    const headers = ['Tracking / AWB Number', 'Carrier', 'Mode', 'Origin', 'Destination', 'Current Status', 'Estimated Delivery', 'Flight/Vessel'];
    const row = [
      result.awbOrBolNumber,
      result.carrierName,
      result.mode,
      result.origin,
      result.destination,
      result.currentStatus,
      result.estimatedDelivery,
      result.flightOrVessel
    ];

    const eventHeaders = ['', 'Milestone Status', 'Timestamp', 'Location', 'Description'];
    const eventRows = result.events.map(e => ['', e.status, e.timestamp, e.location, e.description]);

    const csvContent = [
      'SHIPMENT TRACKING & MILESTONE REPORT',
      headers.join(','),
      row.map(r => `"${r}"`).join(','),
      '',
      'MILESTONE TIMELINE',
      eventHeaders.join(','),
      ...eventRows.map(r => r.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `shipment_tracking_${result.awbOrBolNumber.replace(/[^a-zA-Z0-9]/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getPublicShareUrl = () => {
    if (!result) return '';
    const baseUrl = window.location.origin;
    return `${baseUrl}/public/track?id=${encodeURIComponent(result.awbOrBolNumber)}`;
  };

  const handleCopyLink = () => {
    const link = getPublicShareUrl();
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      {/* Hero Tracking Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-2xl p-8 shadow-xl border border-blue-900/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold mb-4 border border-blue-400/30">
            <ShieldCheck className="w-3.5 h-3.5" /> Real-Time Multi-Carrier API Tracking
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-3">Live Shipment Tracking</h1>
          <p className="text-slate-300 text-sm leading-relaxed mb-6">
            Enter your Air Waybill (AWB), Ocean Bill of Lading (BOL), or Container Number to get instant milestones across 120+ airlines and ocean carriers.
          </p>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="e.g. AWB-176-92837492 or BOL-MSCU-902834"
                className="w-full bg-slate-900/90 text-white pl-12 pr-4 py-3.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 text-sm font-mono placeholder:text-slate-500 shadow-inner"
              />
            </div>
            <button
              onClick={() => handleSearch()}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white px-7 py-3.5 rounded-xl font-medium text-sm transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  Track Shipment
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Quick Samples */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-medium text-slate-300">Try sample numbers:</span>
            {sampleNumbers.map((sample) => (
              <button
                key={sample.code}
                onClick={() => {
                  setTrackingNumber(sample.code);
                  handleSearch(sample.code);
                }}
                className="bg-slate-800/80 hover:bg-slate-700 text-blue-300 px-3 py-1 rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer font-mono"
              >
                {sample.carrier}: {sample.code}
              </button>
            ))}
          </div>

          {/* Filter Tracking List Input */}
          <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold uppercase">Filter:</span>
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter tracking list by carrier name, vessel name, or flight number..."
                className="w-full bg-slate-900/90 text-white pl-16 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-blue-500 text-xs placeholder:text-slate-500 font-medium"
              />
            </div>

            {/* Mode Filter Chips */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveModeFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  activeModeFilter === 'all'
                    ? 'bg-blue-600 border-blue-500 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setActiveModeFilter('air')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                  activeModeFilter === 'air'
                    ? 'bg-sky-600 border-sky-500 text-white font-extrabold shadow-md shadow-sky-600/10'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Plane className="w-3.5 h-3.5" />
                Air
              </button>
              <button
                type="button"
                onClick={() => setActiveModeFilter('ocean')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                  activeModeFilter === 'ocean'
                    ? 'bg-emerald-600 border-emerald-500 text-white font-extrabold shadow-md shadow-emerald-600/10'
                    : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Ship className="w-3.5 h-3.5" />
                Ocean
              </button>
            </div>

            <div className="text-xs text-slate-400 shrink-0 font-medium">
              {filteredTrackedList.length} of {trackedList.length} tracked
            </div>
          </div>

          {/* Filtered Tracked Shipments List */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {filteredTrackedList.map(item => (
              <button
                key={item.awbOrBolNumber}
                onClick={() => setResult(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2 cursor-pointer transition-colors border ${
                  result?.awbOrBolNumber === item.awbOrBolNumber
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                    : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <span className="font-bold">{item.carrierName}</span>
                <span className="text-slate-400">({item.flightOrVessel})</span>
              </button>
            ))}
            {filteredTrackedList.length === 0 && (
              <span className="text-xs text-slate-400 italic">No tracked shipments matching the current filters</span>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          {error}
        </div>
      )}

      {/* Tracking Result View */}
      {result && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-fadeIn">
          {/* Header Bar */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  result.mode === 'air' ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                }`}>
                  {result.mode === 'air' ? <Plane className="w-3.5 h-3.5" /> : <Ship className="w-3.5 h-3.5" />}
                  {result.carrierName} ({result.mode.toUpperCase()})
                </span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-2.5 py-1 rounded-md">
                  {result.awbOrBolNumber}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {result.origin} <ArrowRight className="w-4 h-4 text-slate-400" /> {result.destination}
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <button
                onClick={() => setShowShareModal(true)}
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Shipment</span>
              </button>

              <button
                onClick={handleGetAiRouteSuggestions}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                <span>AI Route Alternatives</span>
              </button>

              <button
                onClick={handleExportCSV}
                className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer print:hidden"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span>Export to CSV</span>
              </button>

              <button
                onClick={() => window.print()}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer print:hidden"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>Print Tracking View</span>
              </button>

              <div className="flex flex-col md:items-end">
                <span className="text-xs text-slate-500 dark:text-slate-400">Current Status</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{result.currentStatus}</span>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Est. Delivery: <strong className="text-slate-700 dark:text-slate-300 font-medium">{result.estimatedDelivery}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 p-6 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="pb-4 md:pb-0 md:pr-6">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Flight / Vessel</span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1 font-mono">{result.flightOrVessel}</p>
            </div>
            <div className="py-4 md:py-0 md:px-6">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Origin Route</span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{result.origin}</p>
            </div>
            <div className="pt-4 md:pt-0 md:pl-6">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Destination Route</span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{result.destination}</p>
            </div>
          </div>

          {/* AI Missing Documents Widget */}
          <div className="p-6 bg-amber-50/50 dark:bg-amber-900/10 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-500 shrink-0">
                <FileWarning className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  AI Compliance Check
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200/50 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400 uppercase tracking-wider">Action Required</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Based on the destination ({result.destination}) and current status ({result.currentStatus}), our system has analyzed the Document Vault and found missing compliance documents required for customs clearance.
                </p>
                
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Certificate of Origin</span>
                        <span className="text-[10px] text-slate-500">Required for import duty assessment</span>
                      </div>
                    </div>
                    <button className="text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5">
                      <UploadCloud className="w-3.5 h-3.5" /> Upload
                    </button>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Commercial Invoice</span>
                        <span className="text-[10px] text-slate-500">Missing detailed line items</span>
                      </div>
                    </div>
                    <button className="text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5">
                      <UploadCloud className="w-3.5 h-3.5" /> Upload
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Route Anomaly Sentinel Alert */}
          {anomalyDetected && anomalyDetails && (
            <div className="p-6 bg-rose-50/80 dark:bg-rose-950/20 border-t border-rose-200 dark:border-rose-900/50 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-500 shrink-0 shadow-sm border border-rose-200 dark:border-rose-800">
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-rose-900 dark:text-rose-100 flex items-center gap-2">
                    Automated Route Anomaly Detected
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white shadow-sm uppercase tracking-wider">High Priority</span>
                  </h3>
                  <div className="mt-2 bg-white/60 dark:bg-slate-900/50 border border-rose-100 dark:border-rose-900/30 p-3 rounded-xl">
                    <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">{anomalyDetails.type}</p>
                    <p className="text-xs text-rose-700/80 dark:text-rose-300/80 mt-1">{anomalyDetails.message}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={handleGetAiRouteSuggestions} className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors cursor-pointer">
                      Run Rerouting Analysis
                    </button>
                    <button onClick={() => setAnomalyDetected(false)} className="bg-rose-100 hover:bg-rose-200 text-rose-700 dark:bg-rose-900/40 dark:hover:bg-rose-900/60 dark:text-rose-300 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                      Acknowledge
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Congestion & ETA Sentinel Control Panel */}
          <div className="border-t border-slate-200 dark:border-slate-800 p-6 bg-indigo-50/10 dark:bg-slate-900/40">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Bot className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    AI Congestion & ETA Sentinel
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                      Live Telemetry
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Periodically monitors global maritime congestion chokepoints and provides ETA buffer recommendations.
                  </p>
                </div>
              </div>

              {/* Toggle and Trigger controls */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsSentinelActive(!isSentinelActive);
                    if (!isSentinelActive) {
                      setNextSentinelTicks(45);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSentinelActive
                      ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                      : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isSentinelActive ? 'bg-white animate-ping' : 'bg-slate-400'}`} />
                  {isSentinelActive ? `Sentinel Active (${nextSentinelTicks}s)` : 'Enable Live Sentinel'}
                </button>

                <button
                  type="button"
                  disabled={sentinelLoading}
                  onClick={() => triggerSentinelAnalysis()}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                  title="Scan Congestion Now"
                >
                  <RefreshCw className={`w-4 h-4 ${sentinelLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Inactive State Message */}
            {!isSentinelActive && !sentinelResult && (
              <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-900/20">
                <Timer className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">Live ETA Sentinel is Offline</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md mt-1">
                  Enable the Live Sentinel to automatically monitor Red Sea detours, Suez queues, and port delays in the background every 45 seconds.
                </p>
              </div>
            )}

            {/* Active or Result Display */}
            {(isSentinelActive || sentinelResult) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">
                {/* Left side: Congestion Metrics */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Congestion Threat Index
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-3xl font-extrabold tracking-tight ${
                        sentinelLoading 
                          ? 'text-slate-300 dark:text-slate-700 animate-pulse' 
                          : sentinelResult && sentinelResult.congestionIndex >= 7
                          ? 'text-rose-600 dark:text-rose-400'
                          : sentinelResult && sentinelResult.congestionIndex >= 4
                          ? 'text-amber-500 dark:text-amber-400'
                          : 'text-emerald-500'
                      }`}>
                        {sentinelLoading ? '---' : sentinelResult ? `${sentinelResult.congestionIndex}` : '0.0'}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">/ 10.0</span>
                      
                      {sentinelResult && !sentinelLoading && (
                        <span className={`ml-auto px-2 py-0.5 text-[9px] font-bold rounded-full ${
                          sentinelResult.riskLevel === 'High'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200/50 dark:border-rose-900/50'
                            : sentinelResult.riskLevel === 'Medium'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/50'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50'
                        }`}>
                          {sentinelResult.riskLevel.toUpperCase()} RISK
                        </span>
                      )}
                    </div>

                    {/* Progress indicator */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          sentinelResult && sentinelResult.congestionIndex >= 7
                            ? 'bg-rose-500'
                            : sentinelResult && sentinelResult.congestionIndex >= 4
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: sentinelResult ? `${sentinelResult.congestionIndex * 10}%` : '0%' }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 dark:border-slate-800/80 pt-3">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Active Maritime Alerts
                    </span>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {sentinelLoading ? 'Evaluating regional routing...' : sentinelResult ? sentinelResult.globalMaritimeStatus : 'No data retrieved yet.'}
                    </p>
                  </div>
                </div>

                {/* Middle: Buffer Time Adjuster & Summary */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                      ETA Buffer recommendation
                    </span>
                    {sentinelLoading ? (
                      <div className="space-y-2">
                        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-2/3" />
                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-5/6" />
                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-1/2" />
                      </div>
                    ) : sentinelResult ? (
                      <div>
                        <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold text-sm mb-1">
                          <Clock className="w-4 h-4" />
                          <span>+{sentinelResult.suggestedBufferHours} Hours Recommended</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {sentinelResult.bufferExplanation}
                        </p>

                        <div className="grid grid-cols-2 gap-3 mt-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 p-2.5 rounded-lg font-mono text-[10px]">
                          <div>
                            <span className="text-slate-400 block font-sans text-[9px] uppercase">Current ETA</span>
                            <span className="text-slate-600 dark:text-slate-300 font-medium">{sentinelResult.originalEta}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-sans text-[9px] uppercase">AI Suggested ETA</span>
                            <span className="text-indigo-600 dark:text-indigo-400 font-bold">{sentinelResult.adjustedEta}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">Awaiting background sentinel analysis...</p>
                    )}
                  </div>

                  {sentinelResult && !sentinelLoading && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 font-sans">
                      {bufferApplied ? (
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold bg-emerald-500/5 px-3 py-2 rounded-lg border border-emerald-500/10">
                          <Check className="w-4 h-4" />
                          <span>ETA Buffer applied & synchronized</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyBuffer}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Apply suggested buffer to shipment</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Right side: Chokepoint telemetry list */}
                <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                      Specific Chokepoint Delays
                    </span>

                    {sentinelLoading ? (
                      <div className="space-y-3">
                        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                      </div>
                    ) : sentinelResult && sentinelResult.activeChokepointDelays ? (
                      <div className="space-y-2.5 max-h-[140px] overflow-y-auto pr-1">
                        {sentinelResult.activeChokepointDelays.map((item, idx) => (
                          <div key={idx} className="border-b border-slate-100 dark:border-slate-800 last:border-b-0 pb-1.5 last:pb-0 font-sans">
                            <div className="flex justify-between items-center text-[10px] font-bold text-slate-700 dark:text-slate-300">
                              <span className="truncate max-w-[120px]" title={item.name}>{item.name}</span>
                              <span className="text-amber-600 dark:text-amber-400 shrink-0">+{item.delayDays}d delay</span>
                            </div>
                            <span className="text-[9px] text-slate-400 block line-clamp-1">{item.status}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 font-sans">Telemetry feed inactive.</p>
                    )}
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5 mt-2 text-[9px] text-slate-400 font-sans">
                    <span className="font-semibold block uppercase text-[8px] tracking-wider mb-0.5">Geopolitical Impact</span>
                    <p className="line-clamp-2 leading-relaxed" title={sentinelResult?.geopoliticalThreatImpact}>
                      {sentinelLoading ? 'Evaluating maritime airspace lanes...' : sentinelResult ? sentinelResult.geopoliticalThreatImpact : 'Lane telemetry inactive.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Historical Feed (shows sentinel log ticks) */}
            {sentinelHistory.length > 1 && (
              <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3 font-sans">
                <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Sentinel Analysis & Polling History Log
                </span>
                <div className="space-y-1.5 max-h-[80px] overflow-y-auto pr-1">
                  {sentinelHistory.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded border border-slate-100 dark:border-slate-800/80 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-slate-400">{item.analyzedAt}</span>
                        <span className="font-sans font-semibold text-slate-700 dark:text-slate-300">Congestion: {item.congestionIndex}/10</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px]">Rec Buffer: +{item.suggestedBufferHours}h</span>
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                          item.riskLevel === 'High' ? 'bg-rose-500' : item.riskLevel === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                        }`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Real-time Route Map Visualization */}
          <div className="p-6 md:p-8 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" /> Live Interactive Transit Map
              </h3>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg print:hidden">
                <button
                  onClick={() => setMapLayer('standard')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${mapLayer === 'standard' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >Standard</button>
                <button
                  onClick={() => setMapLayer('satellite')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${mapLayer === 'satellite' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >Satellite</button>
                <button
                  onClick={() => setMapLayer('terrain')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${mapLayer === 'terrain' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >Terrain</button>
              </div>
            </div>
            <ShipmentRouteMap
              origin={result.origin}
              destination={result.destination}
              mode={result.mode}
              carrierName={result.carrierName}
              flightOrVessel={result.flightOrVessel}
              currentStatus={result.currentStatus}
              mapLayer={mapLayer}
            />
          </div>

          {/* Milestone Timeline */}
          <div className="p-6 md:p-8">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-6 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" /> Shipment Milestone History
            </h3>

            <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {result.events.map((event, idx) => (
                <div key={idx} className="relative flex items-start gap-4 group">
                  {/* Timeline dot */}
                  <div className={`absolute -left-6 mt-1 w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-slate-900 ${
                    event.completed ? 'bg-blue-600 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}>
                    {event.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-2 h-2 rounded-full bg-slate-500" />}
                  </div>

                  <div className="flex-1 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800/80">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{event.status}</h4>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{event.timestamp}</span>
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1 mb-1.5">
                      <MapPin className="w-3.5 h-3.5" /> {event.location}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Data synced directly via carrier EDI & API gateway.</span>
            <button onClick={() => handleSearch(result.trackingNumber)} className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium cursor-pointer">
              <RefreshCw className="w-3 h-3" /> Refresh Status
            </button>
          </div>
        </div>
      )}

      {/* Secure Public Share Modal */}
      {showShareModal && result && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold border border-cyan-500/20">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Secure Public Tracking Link</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Share live status & real-time map with clients without account login.</p>
              </div>
            </div>

            <div className="space-y-4 my-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                  Public Client URL ({result.awbOrBolNumber})
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    readOnly
                    value={getPublicShareUrl()}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer shadow-sm"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-300" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> Secure Client Portal Access
                </div>
                <p>Recipients can view current transit status, estimated delivery, and live milestone history instantly without credentials.</p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowShareModal(false)}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Route Suggestions Modal */}
      {showAiRouteModal && result && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-slate-900 text-slate-100 rounded-2xl max-w-4xl w-full p-6 md:p-8 shadow-2xl border border-slate-800 relative my-8">
            {/* Close Button */}
            <button
              onClick={() => setShowAiRouteModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-200 rounded-full cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header HUD */}
            <div className="flex items-start md:items-center space-x-3 mb-6 border-b border-slate-800 pb-5">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold border border-indigo-500/20 shrink-0">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-white tracking-tight">AI Multi-Leg Path Optimizer</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-950 text-indigo-400 border border-indigo-800/60 uppercase">
                    GEMINI ENGINE ACTIVE
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Re-evaluating routes for <strong className="text-slate-200">{result.awbOrBolNumber}</strong> ({result.carrierName}) under active geopolitical constraints and port queue metrics.
                </p>
              </div>
            </div>

            {aiRouteLoading ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <div className="text-center">
                  <p className="text-sm font-bold text-white">Ingesting Geospatial Data Streams</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Re-calculating alternative vectors based on international airspace coordinates, maritime blockades, and seaport congestion queues...
                  </p>
                </div>
              </div>
            ) : aiOptimizationResult ? (
              <div className="space-y-6">
                
                {/* 1. Current Route Status Assessment */}
                <div className="bg-amber-950/20 border border-amber-900/50 rounded-xl p-4 flex items-start gap-3">
                  <AlertOctagon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider mb-1">Current Transit Corridor Warning</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{aiOptimizationResult.currentRouteStatus}</p>
                  </div>
                </div>

                {/* 2. Geopolitical Risks & Chokepoint Alerts */}
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" /> ACTIVE GEOPOLITICAL CONSTRAINTS
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {aiOptimizationResult.geopoliticalAlerts.map((alert, idx) => (
                      <div key={idx} className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white truncate max-w-[200px]">{alert.location}</span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                            alert.severity === 'High' 
                              ? 'bg-rose-950 text-rose-400 border border-rose-900/50' 
                              : alert.severity === 'Medium' 
                                ? 'bg-amber-950 text-amber-400 border border-amber-900/50' 
                                : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}>
                            {alert.severity} RISK
                          </span>
                        </div>
                        <div className="text-[10px] text-indigo-400 font-semibold">{alert.type}</div>
                        <p className="text-xs text-slate-400 leading-relaxed">{alert.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Port & Transshipment Congestion HUD */}
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <BarChart2 className="w-4 h-4 text-cyan-400" /> ACTIVE HUB BOTTLENECK TELEMETRY
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {aiOptimizationResult.portCongestion.map((hub, idx) => (
                      <div key={idx} className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-cyan-400 font-mono">{hub.hubCode}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[8px] font-black uppercase ${
                              hub.congestionLevel === 'High' 
                                ? 'bg-rose-950 text-rose-400 border border-rose-900/50' 
                                : hub.congestionLevel === 'Moderate' 
                                  ? 'bg-amber-950 text-amber-400 border border-amber-900/50' 
                                  : 'bg-emerald-950 text-emerald-400 border border-emerald-900/50'
                            }`}>
                              {hub.congestionLevel}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-300 font-bold mt-1 truncate">{hub.hubName}</div>
                        </div>

                        {/* Queue stats */}
                        <div className="flex justify-between items-center border-t border-b border-slate-900 py-2">
                          <div className="text-center flex-1">
                            <div className="text-sm font-mono font-black text-white">{hub.vesselsInQueue}</div>
                            <div className="text-[8px] uppercase font-bold text-slate-500">{result.mode === 'air' ? 'Flights In Queue' : 'Vessels In Queue'}</div>
                          </div>
                          <div className="w-px h-8 bg-slate-900" />
                          <div className="text-center flex-1">
                            <div className="text-sm font-mono font-black text-white">{hub.averageDelayHours}h</div>
                            <div className="text-[8px] uppercase font-bold text-slate-500">Avg Dwell Delay</div>
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-400 leading-normal line-clamp-2">{hub.statusDescription}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. AI Optimized Path Alternatives Selector & Details */}
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-emerald-400" /> FUEL-EFFICIENT PATH OPTIMIZATION ALTERNATIVES
                  </h4>
                  
                  {/* Option Tabs */}
                  <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
                    {aiOptimizationResult.alternatives.map((alt, idx) => {
                      const isSelected = selectedAlternativeIdx === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedAlternativeIdx(idx)}
                          className={`flex-1 text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                            isSelected
                              ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-lg'
                              : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-xs font-extrabold line-clamp-1">{alt.name}</div>
                            {alt.fuelSavingsPct > 0 && (
                              <span className="shrink-0 px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[8px] font-black uppercase border border-emerald-900/60 font-mono">
                                +{alt.fuelSavingsPct}% Fuel
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-mono text-slate-300 font-bold">FEASIBILITY:</span>
                            <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${isSelected ? 'bg-indigo-400' : 'bg-slate-600'}`} 
                                style={{ width: `${alt.feasibilityScore}%` }} 
                              />
                            </div>
                            <span className="text-[10px] font-mono font-black text-slate-200 shrink-0">{alt.feasibilityScore}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Alternative Details */}
                  {aiOptimizationResult.alternatives[selectedAlternativeIdx] && (() => {
                    const alt = aiOptimizationResult.alternatives[selectedAlternativeIdx];
                    return (
                      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                          <div>
                            <h5 className="text-sm font-bold text-white">{alt.name}</h5>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Confidence Level: {alt.feasibilityScore}/100</p>
                          </div>
                          <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${
                            alt.congestionLevel === 'Low'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                              : alt.congestionLevel === 'Moderate'
                                ? 'bg-amber-950 text-amber-400 border border-amber-900'
                                : 'bg-rose-950 text-rose-400 border border-rose-900'
                          }`}>
                            {alt.congestionLevel} Congestion
                          </span>
                        </div>

                        {/* Multi-leg Path Chain */}
                        <div className="space-y-2">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Multi-Leg Route Legs Sequence</div>
                          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                            {alt.legs.map((leg, lIdx) => (
                              <React.Fragment key={lIdx}>
                                <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-white">
                                  {leg}
                                </div>
                                {lIdx < alt.legs.length - 1 && (
                                  <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>

                        {/* Path Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-3 text-center">
                            <div className="text-[8px] uppercase font-bold text-slate-500 flex items-center justify-center gap-1">
                              <Flame className="w-3.5 h-3.5 text-emerald-500" /> Fuel Burn Saved
                            </div>
                            <div className="text-base font-black font-mono text-emerald-400 mt-1">
                              {alt.fuelSavingsPct > 0 ? `+${alt.fuelSavingsPct}%` : `${alt.fuelSavingsPct}%`}
                            </div>
                          </div>
                          <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-3 text-center">
                            <div className="text-[8px] uppercase font-bold text-slate-500 flex items-center justify-center gap-1">
                              <Leaf className="w-3.5 h-3.5 text-emerald-500" /> Carbon Offset
                            </div>
                            <div className="text-base font-black font-mono text-emerald-400 mt-1">
                              -{alt.carbonSavingsKg} kg
                            </div>
                          </div>
                          <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-3 text-center">
                            <div className="text-[8px] uppercase font-bold text-slate-500 flex items-center justify-center gap-1">
                              <Timer className="w-3.5 h-3.5 text-indigo-400" /> Transit Duration
                            </div>
                            <div className="text-base font-black font-mono text-white mt-1">
                              {alt.transitTimeDays} Days
                            </div>
                          </div>
                          <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-3 text-center">
                            <div className="text-[8px] uppercase font-bold text-slate-500 flex items-center justify-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-indigo-400" /> ETA Delta
                            </div>
                            <div className="text-sm font-black font-mono text-slate-200 mt-1 truncate">
                              {alt.etaChange}
                            </div>
                          </div>
                        </div>

                        {/* Rationale description */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">AI Path Rationale</div>
                          <p className="text-xs text-slate-300 leading-relaxed font-normal">{alt.rationale}</p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* 5. Overall Expert AI Advisory Recommendation */}
                <div className="bg-slate-950 rounded-xl p-5 border border-slate-800/80 flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/60 flex items-center justify-center font-bold shrink-0">
                    <Bot className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-cyan-400 uppercase tracking-wider mb-1">AI Sentinel Executive Recommendation</h5>
                    <p className="text-xs text-slate-300 leading-relaxed font-normal">{aiOptimizationResult.summary}</p>
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                Failed to load route optimization results. Please refresh and try again.
              </div>
            )}

            <div className="flex justify-end pt-5 mt-6 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAiRouteModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold px-6 py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                CLOSE DISPATCH COCKPIT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
