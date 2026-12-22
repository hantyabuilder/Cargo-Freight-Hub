import React, { useEffect, useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area, LineChart, Line, CartesianGrid, ReferenceLine } from 'recharts';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Package, Leaf, Download, FileText, FileSpreadsheet, Activity, ShieldCheck, Clock, CheckCircle2, AlertTriangle, ArrowRight, Star, Globe2, Sparkles, Sliders, Ship, Plane, Compass, CalendarRange, HelpCircle, Percent, AlertCircle, Calculator, Target, X, Save } from 'lucide-react';
import { EBooking, ShippingDocument, AuditLogEntry } from '../types';
import { CarrierComplianceAuditView } from './CarrierComplianceAuditView';
import { CarrierROITool } from './CarrierROITool';
import { SustainabilityMap } from './SustainabilityMap';
import { useLanguage } from '../lib/LanguageContext';

interface LaneCarrierCell {
  lane: string;
  laneFullName: string;
  carrier: string;
  carrierFull: string;
  mode: 'air' | 'ocean';
  reliability: number; // percentage
  avgTransit: number; // days
  targetTransit: number; // days
  varianceHours: number; // std dev in hours
  co2Rating: 'A' | 'B' | 'C' | 'D';
  totalShipments: number;
}

const HEATMAP_DATA: LaneCarrierCell[] = [
  // SIN -> FRA
  {
    lane: 'SIN ➔ FRA',
    laneFullName: 'Singapore (SIN) to Frankfurt (FRA)',
    carrier: 'Emirates',
    carrierFull: 'Emirates SkyCargo',
    mode: 'air',
    reliability: 98,
    avgTransit: 2.1,
    targetTransit: 2.0,
    varianceHours: 3.5,
    co2Rating: 'A',
    totalShipments: 142
  },
  {
    lane: 'SIN ➔ FRA',
    laneFullName: 'Singapore (SIN) to Frankfurt (FRA)',
    carrier: 'Lufthansa',
    carrierFull: 'Lufthansa Cargo',
    mode: 'air',
    reliability: 96,
    avgTransit: 2.2,
    targetTransit: 2.0,
    varianceHours: 4.2,
    co2Rating: 'A',
    totalShipments: 118
  },
  {
    lane: 'SIN ➔ FRA',
    laneFullName: 'Singapore (SIN) to Frankfurt (FRA)',
    carrier: 'Qatar Cargo',
    carrierFull: 'Qatar Cargo',
    mode: 'air',
    reliability: 94,
    avgTransit: 3.1,
    targetTransit: 3.0,
    varianceHours: 8.0,
    co2Rating: 'B',
    totalShipments: 85
  },
  {
    lane: 'SIN ➔ FRA',
    laneFullName: 'Singapore (SIN) to Frankfurt (FRA)',
    carrier: 'Maersk',
    carrierFull: 'Maersk Line',
    mode: 'ocean',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'SIN ➔ FRA',
    laneFullName: 'Singapore (SIN) to Frankfurt (FRA)',
    carrier: 'CMA CGM',
    carrierFull: 'CMA CGM',
    mode: 'ocean',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },

  // HKG -> JFK
  {
    lane: 'HKG ➔ JFK',
    laneFullName: 'Hong Kong (HKG) to New York (JFK)',
    carrier: 'Emirates',
    carrierFull: 'Emirates SkyCargo',
    mode: 'air',
    reliability: 95,
    avgTransit: 2.9,
    targetTransit: 3.0,
    varianceHours: 6.2,
    co2Rating: 'B',
    totalShipments: 94
  },
  {
    lane: 'HKG ➔ JFK',
    laneFullName: 'Hong Kong (HKG) to New York (JFK)',
    carrier: 'Lufthansa',
    carrierFull: 'Lufthansa Cargo',
    mode: 'air',
    reliability: 92,
    avgTransit: 3.0,
    targetTransit: 3.0,
    varianceHours: 7.5,
    co2Rating: 'B',
    totalShipments: 76
  },
  {
    lane: 'HKG ➔ JFK',
    laneFullName: 'Hong Kong (HKG) to New York (JFK)',
    carrier: 'Qatar Cargo',
    carrierFull: 'Qatar Cargo',
    mode: 'air',
    reliability: 93,
    avgTransit: 3.2,
    targetTransit: 3.0,
    varianceHours: 5.8,
    co2Rating: 'B',
    totalShipments: 104
  },
  {
    lane: 'HKG ➔ JFK',
    laneFullName: 'Hong Kong (HKG) to New York (JFK)',
    carrier: 'Maersk',
    carrierFull: 'Maersk Line',
    mode: 'ocean',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'HKG ➔ JFK',
    laneFullName: 'Hong Kong (HKG) to New York (JFK)',
    carrier: 'CMA CGM',
    carrierFull: 'CMA CGM',
    mode: 'ocean',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },

  // SHA -> RTM
  {
    lane: 'SHA ➔ RTM',
    laneFullName: 'Shanghai (SHA) to Rotterdam (RTM)',
    carrier: 'Emirates',
    carrierFull: 'Emirates SkyCargo',
    mode: 'air',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'SHA ➔ RTM',
    laneFullName: 'Shanghai (SHA) to Rotterdam (RTM)',
    carrier: 'Lufthansa',
    carrierFull: 'Lufthansa Cargo',
    mode: 'air',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'SHA ➔ RTM',
    laneFullName: 'Shanghai (SHA) to Rotterdam (RTM)',
    carrier: 'Qatar Cargo',
    carrierFull: 'Qatar Cargo',
    mode: 'air',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'SHA ➔ RTM',
    laneFullName: 'Shanghai (SHA) to Rotterdam (RTM)',
    carrier: 'Maersk',
    carrierFull: 'Maersk Line',
    mode: 'ocean',
    reliability: 91,
    avgTransit: 28.2,
    targetTransit: 28.0,
    varianceHours: 22.0,
    co2Rating: 'A',
    totalShipments: 205
  },
  {
    lane: 'SHA ➔ RTM',
    laneFullName: 'Shanghai (SHA) to Rotterdam (RTM)',
    carrier: 'CMA CGM',
    carrierFull: 'CMA CGM',
    mode: 'ocean',
    reliability: 89,
    avgTransit: 29.5,
    targetTransit: 28.0,
    varianceHours: 34.0,
    co2Rating: 'B',
    totalShipments: 148
  },

  // SIN -> LAX
  {
    lane: 'SIN ➔ LAX',
    laneFullName: 'Singapore (SIN) to Los Angeles (LAX)',
    carrier: 'Emirates',
    carrierFull: 'Emirates SkyCargo',
    mode: 'air',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'SIN ➔ LAX',
    laneFullName: 'Singapore (SIN) to Los Angeles (LAX)',
    carrier: 'Lufthansa',
    carrierFull: 'Lufthansa Cargo',
    mode: 'air',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'SIN ➔ LAX',
    laneFullName: 'Singapore (SIN) to Los Angeles (LAX)',
    carrier: 'Qatar Cargo',
    carrierFull: 'Qatar Cargo',
    mode: 'air',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'SIN ➔ LAX',
    laneFullName: 'Singapore (SIN) to Los Angeles (LAX)',
    carrier: 'Maersk',
    carrierFull: 'Maersk Line',
    mode: 'ocean',
    reliability: 88,
    avgTransit: 19.4,
    targetTransit: 19.0,
    varianceHours: 18.5,
    co2Rating: 'A',
    totalShipments: 134
  },
  {
    lane: 'SIN ➔ LAX',
    laneFullName: 'Singapore (SIN) to Los Angeles (LAX)',
    carrier: 'CMA CGM',
    carrierFull: 'CMA CGM',
    mode: 'ocean',
    reliability: 93,
    avgTransit: 18.2,
    targetTransit: 19.0,
    varianceHours: 14.0,
    co2Rating: 'A',
    totalShipments: 112
  },

  // FRA -> JFK
  {
    lane: 'FRA ➔ JFK',
    laneFullName: 'Frankfurt (FRA) to New York (JFK)',
    carrier: 'Emirates',
    carrierFull: 'Emirates SkyCargo',
    mode: 'air',
    reliability: 97,
    avgTransit: 1.2,
    targetTransit: 1.0,
    varianceHours: 2.8,
    co2Rating: 'A',
    totalShipments: 88
  },
  {
    lane: 'FRA ➔ JFK',
    laneFullName: 'Frankfurt (FRA) to New York (JFK)',
    carrier: 'Lufthansa',
    carrierFull: 'Lufthansa Cargo',
    mode: 'air',
    reliability: 99,
    avgTransit: 1.0,
    targetTransit: 1.0,
    varianceHours: 1.2,
    co2Rating: 'A',
    totalShipments: 232
  },
  {
    lane: 'FRA ➔ JFK',
    laneFullName: 'Frankfurt (FRA) to New York (JFK)',
    carrier: 'Qatar Cargo',
    carrierFull: 'Qatar Cargo',
    mode: 'air',
    reliability: 91,
    avgTransit: 2.3,
    targetTransit: 2.0,
    varianceHours: 9.2,
    co2Rating: 'C',
    totalShipments: 45
  },
  {
    lane: 'FRA ➔ JFK',
    laneFullName: 'Frankfurt (FRA) to New York (JFK)',
    carrier: 'Maersk',
    carrierFull: 'Maersk Line',
    mode: 'ocean',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  },
  {
    lane: 'FRA ➔ JFK',
    laneFullName: 'Frankfurt (FRA) to New York (JFK)',
    carrier: 'CMA CGM',
    carrierFull: 'CMA CGM',
    mode: 'ocean',
    reliability: 0,
    avgTransit: 0,
    targetTransit: 0,
    varianceHours: 0,
    co2Rating: 'A',
    totalShipments: 0
  }
];

export const BASE_CARRIERS = [
  { name: 'Emirates SkyCargo', code: 'EK', mode: 'air' as const, baseReliability: 98, baseDelayHours: 2.4, baseVolume: 85 },
  { name: 'Lufthansa Cargo', code: 'LH', mode: 'air' as const, baseReliability: 96, baseDelayHours: 3.1, baseVolume: 72 },
  { name: 'Qatar Cargo', code: 'QR', mode: 'air' as const, baseReliability: 94, baseDelayHours: 4.8, baseVolume: 60 },
  { name: 'Singapore Airlines Cargo', code: 'SQ', mode: 'air' as const, baseReliability: 97, baseDelayHours: 2.8, baseVolume: 94 },
  { name: 'Maersk Line', code: 'MAEU', mode: 'ocean' as const, baseReliability: 91, baseDelayHours: 14.5, baseVolume: 110 },
  { name: 'CMA CGM', code: 'CMDU', mode: 'ocean' as const, baseReliability: 89, baseDelayHours: 18.2, baseVolume: 95 },
  { name: 'Hapag-Lloyd', code: 'HLCU', mode: 'ocean' as const, baseReliability: 92, baseDelayHours: 12.0, baseVolume: 80 },
  { name: 'MSC (Mediterranean Shipping Co.)', code: 'MSCU', mode: 'ocean' as const, baseReliability: 88, baseDelayHours: 22.4, baseVolume: 75 },
];

interface AnalyticsData {
  totalSpendMonthly: number;
  activeShipmentsCount: number;
  averageTransitDaysAir: number;
  averageTransitDaysOcean: number;
  carbonSavedKg: number;
  spendByMonth: { month: string; air: number; ocean: number; airPrior?: number; oceanPrior?: number; total?: number; totalPrior?: number }[];
  yoyMetrics?: {
    spendGrowthPct: number;
    shipmentsGrowthPct: number;
    carbonReductionPct: number;
  };
  carrierDistribution: { name: string; value: number }[];
}

interface AnalyticsViewProps {
  bookings?: EBooking[];
  documents?: ShippingDocument[];
  setDocuments?: React.Dispatch<React.SetStateAction<ShippingDocument[]>>;
  auditLogs?: AuditLogEntry[];
}

const CircularProgressRing: React.FC<{ percentage: number; color?: string }> = ({ percentage, color = '#06b6d4' }) => {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  return (
    <div className="relative w-11 h-11 flex items-center justify-center shrink-0" title={`Goal Completion: ${Math.round(percentage)}%`}>
      <svg className="w-11 h-11 transform -rotate-90">
        <circle
          cx="22"
          cy="22"
          r={radius}
          stroke="currentColor"
          strokeWidth="3.5"
          className="text-slate-100"
          fill="transparent"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          stroke={color}
          strokeWidth="3.5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-800">
        {Math.round(percentage)}%
      </div>
    </div>
  );
};

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  bookings: propBookings,
  documents: propDocuments = [],
  setDocuments,
  auditLogs = []
}) => {
  const { t } = useLanguage();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [bookings, setBookings] = useState<EBooking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showYoY, setShowYoY] = useState<boolean>(false);
  const [activeMetric, setActiveMetric] = useState<'reliability' | 'transit'>('reliability');
  const [analyticsSubTab, setAnalyticsSubTab] = useState<'transport' | 'compliance' | 'roi' | 'audit' | 'sla' | 'designer'>('transport');
  
  const [selectedCellId, setSelectedCellId] = useState<{lane: string, carrier: string}>({
    lane: 'SIN ➔ FRA',
    carrier: 'Emirates'
  });

  const [carrierFilterMode, setCarrierFilterMode] = useState<'all' | 'air' | 'ocean'>('all');
  const [carrierSortKey, setCarrierSortKey] = useState<'rating' | 'delay' | 'volume'>('rating');
  const [selectedCarrierName, setSelectedCarrierName] = useState<string>('Emirates SkyCargo');

  // Capacity Forecast States
  const [forecastCarrier, setForecastCarrier] = useState<string>('Emirates SkyCargo');
  const [forecastDemand, setForecastDemand] = useState<number>(5);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);

  // Target Setting States for Monthly Spend and Monthly Shipments
  const [spendTarget, setSpendTarget] = useState<number>(320000);
  const [shipmentTarget, setShipmentTarget] = useState<number>(50);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState<boolean>(false);
  const [isCarrierDelayModalOpen, setIsCarrierDelayModalOpen] = useState<boolean>(false);

  // Automated Alert Trigger & Deviation States
  const [deviationThreshold, setDeviationThreshold] = useState<number>(15);
  const [activeIncident, setActiveIncident] = useState<'none' | 'suez' | 'strike' | 'surcharge'>('none');
  const [playbookMarkdown, setPlaybookMarkdown] = useState<string | null>(null);
  const [loadingPlaybook, setLoadingPlaybook] = useState<boolean>(false);

  // Dynamic KPI Metrics with 30-day moving average statistical comparison
  const kpiMetrics = useMemo(() => {
    if (!data) return [];

    let liveSpend = data.totalSpendMonthly;
    let liveAirTransit = data.averageTransitDaysAir;
    let liveOceanTransit = data.averageTransitDaysOcean;
    let liveCarbonSaved = data.carbonSavedKg / 1000; // in Tons
    let liveShipments = data.activeShipmentsCount || bookings.length || 42;

    // Defined 30-Day Moving Average reference baselines
    const baseSpendAvg = 270000;
    const baseAirAvg = 2.3;
    const baseOceanAvg = 26.8;
    const baseCarbonAvg = 14.5;
    const baseShipmentAvg = 45;

    let spendExplanation = "";
    let airExplanation = "";
    let oceanExplanation = "";
    let carbonExplanation = "";

    if (activeIncident === 'suez') {
      liveSpend = 338000;
      liveOceanTransit = 38.4;
      liveCarbonSaved = 11.1; // routes detoured, less efficiency savings
      spendExplanation = "Severe rerouting surcharges applied by major shipping alliances to bypass the Suez Canal chokepoint.";
      oceanExplanation = "Vessel routing detour around Africa's Cape of Good Hope adds 11.6 days of transit time to European inbound lanes.";
      carbonExplanation = "Slower steaming detour consumes 3.4 Tons extra heavy fuel oil per TEU, eroding carbon offset progress.";
    } else if (activeIncident === 'strike') {
      liveSpend = 315000;
      liveAirTransit = 3.9;
      liveOceanTransit = 32.2;
      spendExplanation = "Emergency cargo air-charter rates surged due to East Coast terminal labor backlogs.";
      airExplanation = "Warehouse staffing shortages at FRA and JFK staging areas have raised average air cargo dwell time by 1.5 days.";
      oceanExplanation = "Port yard saturation at Rotterdam Delta Terminal delays vessel discharge queues by +5.4 days.";
    } else if (activeIncident === 'surcharge') {
      liveSpend = 355000;
      liveAirTransit = 2.5;
      spendExplanation = "Peak season capacity demand spike trigger. Bunker fuel indexing adjustments raise aggregate ocean cargo expenses.";
    }

    const spendDev = ((liveSpend - baseSpendAvg) / baseSpendAvg) * 100;
    const airDev = ((liveAirTransit - baseAirAvg) / baseAirAvg) * 100;
    const oceanDev = ((liveOceanTransit - baseOceanAvg) / baseOceanAvg) * 100;
    const carbonDev = ((liveCarbonSaved - baseCarbonAvg) / baseCarbonAvg) * 100;
    const shipmentDev = ((liveShipments - baseShipmentAvg) / baseShipmentAvg) * 100;

    const spendProgress = Math.min(100, Math.max(0, Math.round((liveSpend / spendTarget) * 100)));
    const shipmentProgress = Math.min(100, Math.max(0, Math.round((liveShipments / shipmentTarget) * 100)));

    return [
      {
        id: 'spend',
        name: 'Monthly Freight Spend',
        liveValue: liveSpend,
        liveValueFormatted: `$${liveSpend.toLocaleString()}`,
        targetFormatted: `$${spendTarget.toLocaleString()}`,
        progressPct: spendProgress,
        movingAverage30D: baseSpendAvg,
        movingAverage30DFormatted: `$${baseSpendAvg.toLocaleString()}`,
        deviationPct: Number(spendDev.toFixed(1)),
        hasTriggered: Math.abs(spendDev) >= deviationThreshold,
        unit: 'USD',
        icon: DollarSign,
        colorClass: 'text-cyan-600',
        bgClass: 'bg-cyan-50',
        alertExplanation: spendExplanation || "Monthly freight spending remains within standard seasonal variance limits (+5.4%)."
      },
      {
        id: 'shipments',
        name: 'Monthly Shipments',
        liveValue: liveShipments,
        liveValueFormatted: `${liveShipments} Shipments`,
        targetFormatted: `${shipmentTarget} Shipments`,
        progressPct: shipmentProgress,
        movingAverage30D: baseShipmentAvg,
        movingAverage30DFormatted: `${baseShipmentAvg} Shipments`,
        deviationPct: Number(shipmentDev.toFixed(1)),
        hasTriggered: false,
        unit: 'Shipments',
        icon: Package,
        colorClass: 'text-amber-600',
        bgClass: 'bg-amber-50',
        alertExplanation: "Active monthly booking volume is tracking steadily against quarterly demand goals."
      },
      {
        id: 'air_transit',
        name: 'Average Air Transit',
        liveValue: liveAirTransit,
        liveValueFormatted: `${liveAirTransit.toFixed(1)} Days`,
        targetFormatted: `${baseAirAvg} Days Target`,
        progressPct: 100,
        movingAverage30D: baseAirAvg,
        movingAverage30DFormatted: `${baseAirAvg.toFixed(1)} Days`,
        deviationPct: Number(airDev.toFixed(1)),
        hasTriggered: Math.abs(airDev) >= deviationThreshold,
        unit: 'Days',
        icon: Plane,
        colorClass: 'text-sky-600',
        bgClass: 'bg-sky-50',
        alertExplanation: airExplanation || "Air flight times are matching optimal airline schedule targets (+4.3% deviation)."
      },
      {
        id: 'ocean_transit',
        name: 'Average Ocean Transit',
        liveValue: liveOceanTransit,
        liveValueFormatted: `${liveOceanTransit.toFixed(1)} Days`,
        targetFormatted: `${baseOceanAvg} Days Target`,
        progressPct: 100,
        movingAverage30D: baseOceanAvg,
        movingAverage30DFormatted: `${baseOceanAvg.toFixed(1)} Days`,
        deviationPct: Number(oceanDev.toFixed(1)),
        hasTriggered: Math.abs(oceanDev) >= deviationThreshold,
        unit: 'Days',
        icon: Ship,
        colorClass: 'text-indigo-600',
        bgClass: 'bg-indigo-50',
        alertExplanation: oceanExplanation || "Ocean voyages are performing at standard SLA durations (+2.6% deviation)."
      },
      {
        id: 'carbon_offset',
        name: 'Carbon Offset Saved',
        liveValue: liveCarbonSaved,
        liveValueFormatted: `${liveCarbonSaved.toFixed(1)} Tons`,
        targetFormatted: `${baseCarbonAvg} Tons Goal`,
        progressPct: Math.min(100, Math.round((liveCarbonSaved / baseCarbonAvg) * 100)),
        movingAverage30D: baseCarbonAvg,
        movingAverage30DFormatted: `${baseCarbonAvg.toFixed(1)} Tons`,
        deviationPct: Number(carbonDev.toFixed(1)),
        hasTriggered: Math.abs(carbonDev) >= deviationThreshold,
        unit: 'Tons',
        icon: Leaf,
        colorClass: 'text-emerald-600',
        bgClass: 'bg-emerald-50',
        alertExplanation: carbonExplanation || "Eco-routing optimization algorithms are functioning at optimal green targets."
      }
    ];
  }, [data, activeIncident, deviationThreshold, spendTarget, shipmentTarget, bookings]);

  const spendTrendData = useMemo(() => {
    if (!data || !data.spendByMonth) return [];
    const historical = data.spendByMonth.map(m => ({
      month: m.month,
      spend: m.total || (m.air + m.ocean)
    }));
    const lastSpend = historical[historical.length - 1]?.spend || 264000;
    const prevSpend = historical[historical.length - 2]?.spend || 243000;
    const growthRate = (lastSpend - prevSpend) / prevSpend;
    const projectedSpend = Math.round(lastSpend * (1 + Math.max(0.015, growthRate)));
    
    return [
      ...historical,
      { month: 'Aug (Proj)', spend: projectedSpend }
    ];
  }, [data]);

  const projected30dSpend = spendTrendData.length > 0 ? spendTrendData[spendTrendData.length - 1].spend : 285000;

  // Auto-adjust default demand based on carrier mode
  useEffect(() => {
    const carrier = BASE_CARRIERS.find(c => c.name === forecastCarrier);
    setForecastDemand(carrier?.mode === 'air' ? 1200 : 5);
    setSelectedDayIndex(0); // Reset selection
  }, [forecastCarrier]);

  useEffect(() => {
    if (propBookings && propBookings.length > 0) {
      setBookings(propBookings);
      fetch('/api/analytics')
        .then(res => res.json())
        .then(analyticsData => {
          setData(analyticsData);
          setLoading(false);
        })
        .catch(err => {
          console.error("Failed to load analytics", err);
          setLoading(false);
        });
    } else {
      Promise.all([
        fetch('/api/analytics').then(res => res.json()),
        fetch('/api/bookings').then(res => res.json())
      ])
        .then(([analyticsData, bookingsData]) => {
          setData(analyticsData);
          setBookings(bookingsData);
          setLoading(false);
        })
        .catch(err => {
          console.error("Failed to load analytics or bookings", err);
          setLoading(false);
        });
    }
  }, [propBookings]);

  const mergedHeatmapData = useMemo(() => {
    const cloned = JSON.parse(JSON.stringify(HEATMAP_DATA)) as LaneCarrierCell[];
    bookings.forEach(b => {
      const bOrigin = b.origin.toUpperCase();
      const bDestination = b.destination.toUpperCase();
      const match = cloned.find(c => 
        c.lane.includes(bOrigin) && 
        c.lane.includes(bDestination) && 
        b.carrierName.toLowerCase().includes(c.carrier.toLowerCase())
      );
      
      if (match) {
        match.totalShipments += 1;
        if (b.status === 'Cancelled') {
          match.reliability = Math.max(70, Math.round((match.reliability * 9 + 0) / 10));
        } else {
          match.reliability = Math.min(100, Math.round((match.reliability * 19 + 100) / 20));
        }
      }
    });
    return cloned;
  }, [bookings]);

  const selectedCell = useMemo(() => {
    return mergedHeatmapData.find(
      c => c.lane === selectedCellId.lane && c.carrier === selectedCellId.carrier
    ) || mergedHeatmapData.find(c => c.reliability > 0) || mergedHeatmapData[0];
  }, [mergedHeatmapData, selectedCellId]);

  const lanesList = useMemo(() => {
    return Array.from(new Set(mergedHeatmapData.map(d => d.lane)));
  }, [mergedHeatmapData]);

  const carriersList = useMemo(() => {
    return Array.from(new Set(mergedHeatmapData.map(d => d.carrier)));
  }, [mergedHeatmapData]);

  const carrierScores = useMemo(() => {
    return BASE_CARRIERS.map(c => {
      const matchingBookings = bookings.filter(b => 
        b.carrierName.toLowerCase().includes(c.name.toLowerCase()) ||
        b.carrierCode.toUpperCase() === c.code.toUpperCase()
      );

      let totalVolume = c.baseVolume + matchingBookings.length;
      let delaySum = c.baseDelayHours * c.baseVolume;
      let onTimeSum = c.baseReliability * c.baseVolume;

      matchingBookings.forEach(b => {
        let bookingDelay = 0;
        let isOnTime = 100;

        if (b.status === 'Cancelled') {
          bookingDelay = c.mode === 'air' ? 48 : 120;
          isOnTime = 0;
        } else if (b.status === 'Delivered') {
          const seedVal = b.totalCost || 1200;
          bookingDelay = c.mode === 'air' 
            ? (seedVal % 11) - 4
            : (seedVal % 37) - 12;
          isOnTime = bookingDelay <= 4 ? 100 : 0;
        } else if (b.status === 'In Transit') {
          const seedVal = b.totalCost || 1200;
          bookingDelay = c.mode === 'air' ? (seedVal % 5) : (seedVal % 15);
          isOnTime = bookingDelay <= 6 ? 100 : 0;
        } else {
          bookingDelay = 0;
          isOnTime = 100;
        }

        delaySum += bookingDelay;
        onTimeSum += isOnTime;
      });

      const finalAvgDelayHours = Number((delaySum / totalVolume).toFixed(1));
      const finalReliability = Math.round(onTimeSum / totalVolume);

      let starRating = 5.0;
      if (c.mode === 'air') {
        const relDeduction = (100 - finalReliability) * 0.05;
        const delayDeduction = Math.max(0, finalAvgDelayHours) * 0.1;
        starRating = Math.max(1.0, 5.0 - relDeduction - delayDeduction);
      } else {
        const relDeduction = (100 - finalReliability) * 0.05;
        const delayDeduction = Math.max(0, finalAvgDelayHours) * 0.03;
        starRating = Math.max(1.0, 5.0 - relDeduction - delayDeduction);
      }

      starRating = Number(starRating.toFixed(1));

      let trend: 'improving' | 'stable' | 'declining' = 'stable';
      const activeDelivered = matchingBookings.filter(b => b.status === 'Delivered' || b.status === 'In Transit');
      if (activeDelivered.length > 0) {
        const liveReliability = activeDelivered.filter(b => b.status !== 'Cancelled').length / activeDelivered.length * 100;
        if (liveReliability > c.baseReliability) trend = 'improving';
        else if (liveReliability < c.baseReliability - 5) trend = 'declining';
      }

      return {
        name: c.name,
        code: c.code,
        mode: c.mode,
        starRating,
        avgDelayHours: finalAvgDelayHours,
        totalShipments: totalVolume,
        onTimeRate: finalReliability,
        trend,
      };
    });
  }, [bookings]);

  const filteredCarrierScores = useMemo(() => {
    let list = [...carrierScores];

    if (carrierFilterMode !== 'all') {
      list = list.filter(item => item.mode === carrierFilterMode);
    }

    list.sort((a, b) => {
      if (carrierSortKey === 'rating') {
        return b.starRating - a.starRating;
      } else if (carrierSortKey === 'delay') {
        return a.avgDelayHours - b.avgDelayHours;
      } else {
        return b.totalShipments - a.totalShipments;
      }
    });

    return list;
  }, [carrierScores, carrierFilterMode, carrierSortKey]);

  const selectedCarrierScore = useMemo(() => {
    return carrierScores.find(c => c.name === selectedCarrierName) || carrierScores[0];
  }, [carrierScores, selectedCarrierName]);

  // Capacity Forecast Computations
  const selectedForecastCarrierMode = useMemo(() => {
    const carrier = BASE_CARRIERS.find(c => c.name === forecastCarrier);
    return carrier ? carrier.mode : 'air';
  }, [forecastCarrier]);

  const demandUnit = selectedForecastCarrierMode === 'air' ? 'Kg' : 'TEUs';

  const forecastData = useMemo(() => {
    const baseDate = new Date(2026, 6, 27); // July 27, 2026
    const dataPoints = [];
    
    // Find how many bookings we currently have for this carrier
    const carrierBookings = bookings.filter(b => 
      b.carrierName.toLowerCase().includes(forecastCarrier.toLowerCase())
    );
    
    // High booking volume decreases capacity
    const volumeImpact = Math.min(25, carrierBookings.length * 3);
    
    // Seed based on carrier name to make the forecast look realistic and distinct
    let seed = 0;
    for (let i = 0; i < forecastCarrier.length; i++) {
      seed += forecastCarrier.charCodeAt(i);
    }

    const carrierObj = BASE_CARRIERS.find(c => c.name === forecastCarrier);
    const isAir = carrierObj?.mode === 'air';

    for (let d = 1; d <= 30; d++) {
      const date = new Date(baseDate);
      date.setDate(baseDate.getDate() + d);
      const dayName = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
      
      // Day of week seasonality
      let seasonality = 0;
      if (isAir) {
        // Air cargo tighter on Thu-Fri-Sat
        seasonality = (dayOfWeek === 4 || dayOfWeek === 5 || dayOfWeek === 6) ? -16 : 6;
      } else {
        // Ocean cargo tighter on Wed-Thu
        seasonality = (dayOfWeek === 3 || dayOfWeek === 4) ? -14 : 8;
      }
      
      // Deterministic pseudo-random variation
      const variance = Math.sin((d + seed) * 0.85) * 11 + Math.cos((d * 1.4 + seed) * 0.5) * 5;
      
      const baseCapacity = isAir ? 78 : 70;
      
      let predictedCapacity = Math.round(baseCapacity + seasonality + variance - volumeImpact);
      predictedCapacity = Math.max(12, Math.min(98, predictedCapacity));
      
      let historicalBaseline = Math.round(baseCapacity + seasonality * 0.65 + Math.sin((d + seed) * 0.45) * 5);
      historicalBaseline = Math.max(22, Math.min(95, historicalBaseline));
      
      // Calculate dynamic risk level based on space & demand
      let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
      const demandRatio = isAir ? (forecastDemand / 3000) : (forecastDemand / 12);
      const riskFactor = (100 - predictedCapacity) * demandRatio;
      if (riskFactor > 25 || predictedCapacity < 30) {
        riskLevel = 'High';
      } else if (riskFactor > 12 || predictedCapacity < 50) {
        riskLevel = 'Medium';
      }
      
      // Dynamic surcharge multiplier (based on peak days)
      let surchargePct = 0;
      if (predictedCapacity < 40) {
        surchargePct = Math.round((40 - predictedCapacity) * 1.5);
      } else if (predictedCapacity > 75) {
        surchargePct = -Math.round((predictedCapacity - 75) * 0.4); // discount!
      }
      
      dataPoints.push({
        day: dayName,
        dateStr: date.toISOString().split('T')[0],
        capacity: predictedCapacity,
        baseline: historicalBaseline,
        dayOfWeekName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        riskLevel,
        surchargePct,
        weekday: dayOfWeek
      });
    }
    return dataPoints;
  }, [bookings, forecastCarrier, forecastDemand]);

  const selectedDayForecast = useMemo(() => {
    return forecastData[selectedDayIndex] || forecastData[0];
  }, [forecastData, selectedDayIndex]);

  // Compute aggregate stats
  const forecastStats = useMemo(() => {
    const capacities = forecastData.map(d => d.capacity);
    const avgCapacity = Math.round(capacities.reduce((a, b) => a + b, 0) / capacities.length);
    
    // Find bottleneck
    let bottleneckIndex = 0;
    let minCapacity = 100;
    forecastData.forEach((d, i) => {
      if (d.capacity < minCapacity) {
        minCapacity = d.capacity;
        bottleneckIndex = i;
      }
    });

    // Find best booking day
    let bestDayIndex = 0;
    let maxCapacity = 0;
    forecastData.forEach((d, i) => {
      if (d.capacity > maxCapacity) {
        maxCapacity = d.capacity;
        bestDayIndex = i;
      }
    });

    return {
      avgCapacity,
      bottleneckDay: forecastData[bottleneckIndex],
      bestBookingDay: forecastData[bestDayIndex]
    };
  }, [forecastData]);

  // Smart Data Export State
  const [showSmartExport, setShowSmartExport] = useState<boolean>(false);
  const [exportOptions, setExportOptions] = useState({
    spend: true,
    shipments: true,
    carrierCompliance: false,
    routeAnomalies: false,
    dateRange: 'this_year',
    format: 'csv'
  });

  const handleDownloadCSV = () => {
    if (!data) return;
    const headers = [t('Month'), t('Air Freight Spend ($)'), t('Ocean Freight Spend ($)'), t('Total Monthly Spend ($)')];
    const rows = data.spendByMonth.map(m => [
      m.month,
      m.air,
      m.ocean,
      m.air + m.ocean
    ]);

    const summaryRows = [
      [],
      ['KPI Summary'],
      ['Total Monthly Spend', data.totalSpendMonthly],
      ['Active Shipments', data.activeShipmentsCount],
      ['Avg Air Transit (Days)', data.averageTransitDaysAir],
      ['Avg Ocean Transit (Days)', data.averageTransitDaysOcean],
      ['Carbon Saved (Kg)', data.carbonSavedKg]
    ];

    const csvContent = [
      'MONTHLY FREIGHT & SUSTAINABILITY PERFORMANCE REPORT',
      headers.join(','),
      ...rows.map(r => r.join(',')),
      ...summaryRows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `monthly_performance_report_${new Date().toISOString().slice(0, 7)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDFReport = () => {
    if (!data) return;
    
    // Open a print-friendly window formatted as an executive PDF report
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to download the PDF report.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Monthly Performance Report - ${new Date().toLocaleDateString()}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; padding: 40px; }
            h1 { font-size: 24px; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
            .subtitle { font-size: 14px; color: #64748b; margin-bottom: 30px; }
            .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
            .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
            .card-title { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600; }
            .card-value { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 8px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
            th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
            th { background: #f1f5f9; font-weight: 700; color: #334155; }
            .footer { margin-top: 40px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 20px; }
          </style>
        </head>
        <body>
          <h1>Global Freight & ESG Sustainability Executive Report</h1>
          <div class="subtitle">Generated on ${new Date().toLocaleDateString()} • Confidential Logistics Analytics</div>

          <div class="grid">
            <div class="card">
              <div class="card-title">Monthly Freight Spend</div>
              <div class="card-value">$${data.totalSpendMonthly.toLocaleString()}</div>
            </div>
            <div class="card">
              <div class="card-title">Active Shipments</div>
              <div class="card-value">${data.activeShipmentsCount}</div>
            </div>
            <div class="card">
              <div class="card-title">Avg Air Transit</div>
              <div class="card-value">${data.averageTransitDaysAir} Days</div>
            </div>
            <div class="card">
              <div class="card-title">Carbon Saved</div>
              <div class="card-value"> ${(data.carbonSavedKg / 1000).toFixed(1)} Tons</div>
            </div>
          </div>

          <h2>Monthly Spend Breakdown (Air vs Ocean)</h2>
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Air Freight Spend</th>
                <th>Ocean Freight Spend</th>
                <th>Total Spend</th>
              </tr>
            </thead>
            <tbody>
              ${data.spendByMonth.map(m => `
                <tr>
                  <td><strong>${m.month}</strong></td>
                  <td>$${m.air.toLocaleString()}</td>
                  <td>$${m.ocean.toLocaleString()}</td>
                  <td><strong>$${(m.air + m.ocean).toLocaleString()}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <h2>Carrier Volume Distribution</h2>
          <table>
            <thead>
              <tr>
                <th>Carrier Name</th>
                <th>Shipment Share</th>
              </tr>
            </thead>
            <tbody>
              ${data.carrierDistribution.map(c => `
                <tr>
                  <td><strong>${c.name}</strong></td>
                  <td>${c.value}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            NexusCargo Global Logistics Management Platform • ISO 14083 Certified Carbon Reporting
          </div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  if (loading || !data) {
    return <div className="p-12 text-center text-slate-500">Loading analytics...</div>;
  }

  const COLORS = ['#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Freight Spend & Volume Analytics</h1>
          <p className="text-sm text-slate-500">Comprehensive overview of monthly transport spend, modal split, and carrier share</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowSmartExport(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition-colors shadow-md cursor-pointer"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Smart Data Export</span>
          </button>
        </div>
      </div>

      {/* Smart Export Modal */}
      {showSmartExport && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setShowSmartExport(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">AI Smart Data Export</h3>
                <p className="text-xs text-slate-500">Configure your custom export payload.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Data Entities (Select multiple)</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition-colors ${exportOptions.spend ? 'bg-cyan-50 border-cyan-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                    <input type="checkbox" checked={exportOptions.spend} onChange={() => setExportOptions({...exportOptions, spend: !exportOptions.spend})} className="rounded text-cyan-600 focus:ring-cyan-500" />
                    <span className="text-sm font-semibold text-slate-700">Spend Analytics</span>
                  </label>
                  <label className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition-colors ${exportOptions.shipments ? 'bg-cyan-50 border-cyan-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                    <input type="checkbox" checked={exportOptions.shipments} onChange={() => setExportOptions({...exportOptions, shipments: !exportOptions.shipments})} className="rounded text-cyan-600 focus:ring-cyan-500" />
                    <span className="text-sm font-semibold text-slate-700">Shipment Ledgers</span>
                  </label>
                  <label className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition-colors ${exportOptions.carrierCompliance ? 'bg-cyan-50 border-cyan-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                    <input type="checkbox" checked={exportOptions.carrierCompliance} onChange={() => setExportOptions({...exportOptions, carrierCompliance: !exportOptions.carrierCompliance})} className="rounded text-cyan-600 focus:ring-cyan-500" />
                    <span className="text-sm font-semibold text-slate-700">Carrier Compliance</span>
                  </label>
                  <label className={`flex items-center space-x-2 p-3 rounded-xl border cursor-pointer transition-colors ${exportOptions.routeAnomalies ? 'bg-cyan-50 border-cyan-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                    <input type="checkbox" checked={exportOptions.routeAnomalies} onChange={() => setExportOptions({...exportOptions, routeAnomalies: !exportOptions.routeAnomalies})} className="rounded text-cyan-600 focus:ring-cyan-500" />
                    <span className="text-sm font-semibold text-slate-700">Route Anomalies</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Date Range</label>
                <select 
                  value={exportOptions.dateRange}
                  onChange={(e) => setExportOptions({...exportOptions, dateRange: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                >
                  <option value="last_30">Last 30 Days</option>
                  <option value="last_quarter">Last Quarter</option>
                  <option value="this_year">This Year</option>
                  <option value="all_time">All Time</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Specific Carrier (Optional)</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  >
                    <option value="all">All Carriers</option>
                    <option value="maersk">Maersk Line</option>
                    <option value="msc">MSC</option>
                    <option value="emirates">Emirates SkyCargo</option>
                    <option value="lufthansa">Lufthansa Cargo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Specific Lane (Optional)</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  >
                    <option value="all">All Lanes</option>
                    <option value="sin-fra">SIN ➔ FRA</option>
                    <option value="sha-rtm">SHA ➔ RTM</option>
                    <option value="hkg-lax">HKG ➔ LAX</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Format</label>
                <div className="flex gap-3">
                  <button onClick={() => setExportOptions({...exportOptions, format: 'csv'})} className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${exportOptions.format === 'csv' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>CSV Data</button>
                  <button onClick={() => setExportOptions({...exportOptions, format: 'pdf'})} className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${exportOptions.format === 'pdf' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>PDF Report</button>
                  <button onClick={() => setExportOptions({...exportOptions, format: 'json'})} className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${exportOptions.format === 'json' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>JSON Feed</button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-100">
              <button
                onClick={() => setShowSmartExport(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (exportOptions.format === 'pdf') {
                    handleDownloadPDFReport();
                  } else {
                    handleDownloadCSV();
                  }
                  setShowSmartExport(false);
                }}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab Navigation */}
      <div className="border-b border-slate-200">
        <div className="flex space-x-8">
          <button
            type="button"
            onClick={() => setAnalyticsSubTab('transport')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              analyticsSubTab === 'transport'
                ? 'border-cyan-500 text-cyan-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Transport & Spend Analytics
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsSubTab('compliance')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              analyticsSubTab === 'compliance'
                ? 'border-cyan-500 text-cyan-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Carrier Compliance Audit
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsSubTab('roi')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              analyticsSubTab === 'roi'
                ? 'border-cyan-500 text-cyan-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Carrier ROI Tool
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsSubTab('audit')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              analyticsSubTab === 'audit'
                ? 'border-cyan-500 text-cyan-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            System Audit Log
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsSubTab('sla')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              analyticsSubTab === 'sla'
                ? 'border-cyan-500 text-cyan-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            SLA Monitoring
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsSubTab('designer')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              analyticsSubTab === 'designer'
                ? 'border-cyan-500 text-cyan-600 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Custom Report Designer
          </button>
        </div>
      </div>

      {analyticsSubTab === 'compliance' ? (
        <CarrierComplianceAuditView
          bookings={bookings}
          documents={propDocuments}
          setDocuments={setDocuments}
        />
      ) : analyticsSubTab === 'roi' ? (
        <div className="h-[750px]">
          <CarrierROITool />
        </div>
      ) : analyticsSubTab === 'audit' ? (
        <AuditLogTable logs={auditLogs} />
      ) : analyticsSubTab === 'sla' ? (
        <SLAMonitoringModule bookings={bookings} />
      ) : analyticsSubTab === 'designer' ? (
        <CustomReportDesigner />
      ) : (
        <>
          {/* Automated Alert Trigger & Sentinel Center */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-100 pb-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg animate-pulse">
                    <Activity className="w-5 h-5 text-rose-500" />
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">Automated KPI Sentinel & Anomaly Tracker</h2>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Continuous statistical analysis monitoring key supply chain indicators against their 30-day moving average.
                </p>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sentinel Status:</span>
                {kpiMetrics.some(m => m.hasTriggered) ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-100 shadow-sm">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>ANOMALOUS ACTIVITY DETECTED</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>SYSTEM HEALTH NOMINAL</span>
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Configuration Panel */}
              <div className="lg:col-span-5 space-y-5 border-b lg:border-b-0 lg:border-r border-slate-100 pb-6 lg:pb-0 lg:pr-8">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-black uppercase text-slate-400 tracking-wider block">Alert Sensitivity Threshold</label>
                    <span className="text-xs font-black text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md">
                      ± {deviationThreshold}%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Trigger automated visual flags and prepare contingency playbooks when metric deviations exceed this tolerance limit.
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <input
                      type="range"
                      min="5"
                      max="40"
                      step="1"
                      value={deviationThreshold}
                      onChange={(e) => {
                        setDeviationThreshold(Number(e.target.value));
                        setPlaybookMarkdown(null); // Reset stale playbook on threshold change
                      }}
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-rose-500"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider block">Logistics Incident Simulator</span>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Inject mock real-time telemetry anomalies to test automated sentinel alert parameters and mitigation engines.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIncident('none');
                        setPlaybookMarkdown(null);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                        activeIncident === 'none'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/10'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      🟢 Reset Normal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIncident('suez');
                        setPlaybookMarkdown(null);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                        activeIncident === 'suez'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/10'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      🚢 Suez Detour
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIncident('strike');
                        setPlaybookMarkdown(null);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                        activeIncident === 'strike'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/10'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      ✈️ Air Cargo Strike
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIncident('surcharge');
                        setPlaybookMarkdown(null);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold text-center border cursor-pointer transition-all ${
                        activeIncident === 'surcharge'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/10'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      💰 Peak Surcharge
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Alerts List & Mitigation Action Panel */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider block">Active Sentinel Alert Feed</span>
                  
                  {kpiMetrics.some(m => m.hasTriggered) ? (
                    <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                      {kpiMetrics.filter(m => m.hasTriggered).map((m) => (
                        <div key={m.id} className="flex items-start gap-3 p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-xs animate-fadeIn">
                          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <strong className="font-extrabold text-rose-900">{m.name}</strong>
                              <span className="font-bold text-[10px] bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded uppercase">
                                Deviation: {m.deviationPct > 0 ? '+' : ''}{m.deviationPct}%
                              </span>
                            </div>
                            <p className="text-rose-700/90 leading-relaxed text-[11px]">
                              Current live metric of <strong>{m.liveValueFormatted}</strong> exceeds 30-day moving average of <strong>{m.movingAverage30DFormatted}</strong>. {m.alertExplanation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 bg-slate-50/50 border border-dashed border-slate-200 rounded-xl text-center space-y-1.5">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                      <strong className="text-slate-800 text-xs font-bold">Sentinel Tracking Secure</strong>
                      <p className="text-[11px] text-slate-400 max-w-sm">
                        All telemetry indicators remain within standard operational tolerance parameters (under ±{deviationThreshold}% variance threshold).
                      </p>
                    </div>
                  )}
                </div>

                {/* AI Playbook Action Button */}
                {kpiMetrics.some(m => m.hasTriggered) && (
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={loadingPlaybook}
                      onClick={() => {
                        setLoadingPlaybook(true);
                        const triggeredAlerts = kpiMetrics
                          .filter(m => m.hasTriggered)
                          .map(m => ({
                            metric: m.name,
                            liveValue: m.liveValueFormatted,
                            movingAverage: m.movingAverage30DFormatted,
                            deviation: `${m.deviationPct}%`
                          }));

                        fetch('/api/ai/remediation-playbook', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            activeIncident,
                            activeAlerts: triggeredAlerts,
                            threshold: deviationThreshold
                          })
                        })
                          .then(res => res.json())
                          .then(resData => {
                            setPlaybookMarkdown(resData.playbook);
                            setLoadingPlaybook(false);
                          })
                          .catch(err => {
                            console.error("Failed to generate playbook", err);
                            setLoadingPlaybook(false);
                          });
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-colors shadow-md cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>{loadingPlaybook ? 'Drafting Contingency Playbook...' : 'Generate AI Contingency Playbook'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Collapsible Playbook Output */}
            {playbookMarkdown && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 md:p-6 space-y-3 shadow-inner animate-fadeIn">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-500" />
                    <span className="text-xs font-black uppercase text-slate-800 tracking-wider">AI Anomaly Remediation Playbook</span>
                  </div>
                  <button
                    onClick={() => setPlaybookMarkdown(null)}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    Close Playbook
                  </button>
                </div>
                
                <div className="prose prose-sm prose-slate max-w-none text-xs text-slate-600 leading-relaxed space-y-2">
                  <div className="markdown-body">
                    <ReactMarkdown>{playbookMarkdown}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dynamic Alert-Reactive KPI Cards with Circular Progress Goals */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Key Performance Indicators & Goal Progress</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsTargetModalOpen(true)}
                className="bg-white hover:bg-slate-50 text-cyan-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors border border-cyan-200 cursor-pointer shadow-sm"
              >
                <Target className="w-3.5 h-3.5 text-cyan-600" />
                <span>Configure Targets</span>
              </button>
              <button
                onClick={handleDownloadCSV}
                className="bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors border border-slate-200 cursor-pointer shadow-sm"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export KPI Data</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {kpiMetrics.map((metric) => {
              const MetricIcon = metric.icon;
              return (
                <div 
                  key={metric.id}
                  className={`bg-white p-5 rounded-2xl shadow-sm border transition-all duration-300 flex flex-col justify-between ${
                    metric.hasTriggered 
                      ? 'border-rose-400 bg-rose-50/10 shadow-md shadow-rose-100/50 ring-2 ring-rose-500/10' 
                      : 'border-slate-100'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate pr-2">{metric.name}</p>
                      {metric.hasTriggered ? (
                        <span className="flex h-2 w-2 relative shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                        </span>
                      ) : (
                        <span className={`p-1.5 rounded-lg ${metric.bgClass} ${metric.colorClass}`}>
                          <MetricIcon className="w-4 h-4" />
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">{metric.liveValueFormatted}</h3>
                        <p className="text-[10px] font-semibold text-slate-400">Target: <span className="text-slate-700 font-bold">{metric.targetFormatted}</span></p>
                      </div>
                      <CircularProgressRing 
                        percentage={metric.progressPct} 
                        color={
                          metric.hasTriggered ? '#f43f5e' :
                          metric.id === 'spend' ? '#06b6d4' :
                          metric.id === 'shipments' ? '#f59e0b' :
                          metric.id === 'air_transit' ? '#0ea5e9' :
                          metric.id === 'ocean_transit' ? '#6366f1' : '#10b981'
                        }
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1 pt-2.5 border-t border-slate-100 text-[11px]">
                      <div className="flex justify-between text-slate-400">
                        <span>30D Avg:</span>
                        <span className="font-semibold text-slate-600">{metric.movingAverage30DFormatted}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Deviation:</span>
                        <span className={`font-black ${
                          metric.hasTriggered 
                            ? 'text-rose-600 animate-pulse' 
                            : metric.deviationPct > 0 
                              ? 'text-cyan-600' 
                              : metric.deviationPct < 0 
                                ? 'text-emerald-600' 
                                : 'text-slate-500'
                        }`}>
                          {metric.deviationPct > 0 ? '+' : ''}{metric.deviationPct}%
                        </span>
                      </div>
                    </div>

                    {metric.id === 'spend' && (
                      <div className="pt-2 border-t border-slate-100 space-y-1.5">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-500 font-medium">30D Proj:</span>
                          <span className="font-extrabold text-cyan-600">${projected30dSpend.toLocaleString()}</span>
                        </div>
                        <div className="h-8 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={spendTrendData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                              <Line type="monotone" dataKey="spend" stroke="#06b6d4" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Target Configuration Modal */}
          {isTargetModalOpen && (
            <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
              <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2 bg-cyan-50 text-cyan-600 rounded-xl">
                      <Target className="w-5 h-5" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">Configure Monthly KPI Goals</h3>
                  </div>
                  <button
                    onClick={() => setIsTargetModalOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 tracking-wider">
                      Monthly Freight Spend Goal ($ USD)
                    </label>
                    <input
                      type="number"
                      value={spendTarget}
                      onChange={(e) => setSpendTarget(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    />
                    <p className="text-[11px] text-slate-400">Target maximum budget ceiling for monthly freight expenditures.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 tracking-wider">
                      Monthly Shipment Volume Goal (Shipments)
                    </label>
                    <input
                      type="number"
                      value={shipmentTarget}
                      onChange={(e) => setShipmentTarget(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    />
                    <p className="text-[11px] text-slate-400">Target completed booking and cargo fulfillment volume per month.</p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setIsTargetModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setIsTargetModalOpen(false)}
                    className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs transition-all shadow-sm cursor-pointer"
                  >
                    Save Goals & Targets
                  </button>
                </div>
              </div>
            </div>
          )}

      {/* Carrier Reliability & Transit Performance Heatmap */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-100 pb-5 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-cyan-50 text-cyan-600 rounded-lg">
                <Activity className="w-5 h-5 text-cyan-500" />
              </span>
              <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">Carrier Reliability & Global Lane Performance</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Heatmap index displaying historical carrier reliability and transit durations across major shipping corridors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setActiveMetric('reliability')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeMetric === 'reliability'
                    ? 'bg-white text-slate-900 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                On-Time Reliability
              </button>
              <button
                type="button"
                onClick={() => setActiveMetric('transit')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeMetric === 'transit'
                    ? 'bg-white text-slate-900 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Avg. Transit Days
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side: Heatmap Grid Matrix */}
          <div className="lg:col-span-8 space-y-4">
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full min-w-[580px] border-collapse bg-white">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="p-4 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 w-[180px]">
                      Global Corridors
                    </th>
                    {carriersList.map(carrier => (
                      <th key={carrier} className="p-4 text-center text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100">
                        {carrier}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lanesList.map(lane => (
                    <tr key={lane} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/30">
                      <td className="p-4 font-bold text-xs text-slate-800 bg-slate-50/10">
                        <div className="flex items-center gap-2">
                          <Globe2 className="w-4 h-4 text-slate-400" />
                          <span className="font-bold tracking-tight">{lane}</span>
                        </div>
                      </td>
                      {carriersList.map(carrier => {
                        const cell = mergedHeatmapData.find(d => d.lane === lane && d.carrier === carrier);
                        const isAvailable = cell && cell.reliability > 0;
                        
                        if (!isAvailable || !cell) {
                          return (
                            <td key={carrier} className="p-3 text-center">
                              <div className="mx-auto w-12 h-12 rounded-lg bg-slate-50 text-slate-300 flex items-center justify-center font-bold text-[10px] select-none border border-slate-100/50">
                                N/A
                              </div>
                            </td>
                          );
                        }

                        const isReliability = activeMetric === 'reliability';
                        let cellBg = '';
                        
                        if (isReliability) {
                          const rel = cell.reliability;
                          if (rel >= 96) {
                            cellBg = 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/10';
                          } else if (rel >= 92) {
                            cellBg = 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-200';
                          } else if (rel >= 88) {
                            cellBg = 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-200';
                          } else {
                            cellBg = 'bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-200';
                          }
                        } else {
                          const days = cell.avgTransit;
                          if (days < 2) {
                            cellBg = 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/10';
                          } else if (days < 4) {
                            cellBg = 'bg-cyan-100 hover:bg-cyan-200 text-cyan-950 border border-cyan-200';
                          } else if (days < 20) {
                            cellBg = 'bg-indigo-100 hover:bg-indigo-200 text-indigo-950 border border-indigo-200';
                          } else {
                            cellBg = 'bg-slate-900 hover:bg-slate-800 text-slate-100';
                          }
                        }

                        const isSelected = selectedCellId.lane === lane && selectedCellId.carrier === carrier;

                        return (
                          <td key={carrier} className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => setSelectedCellId({ lane, carrier })}
                              className={`mx-auto w-12 h-12 rounded-xl flex flex-col items-center justify-center font-black text-xs cursor-pointer transition-all duration-150 relative ${cellBg} ${
                                isSelected
                                  ? 'ring-4 ring-cyan-500 ring-offset-2 scale-110 z-10 shadow-lg'
                                  : 'hover:scale-105 shadow-sm'
                              }`}
                            >
                              <span>{isReliability ? `${cell.reliability}%` : `${cell.avgTransit}d`}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legend & Help indicators */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200/60 rounded-xl text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-cyan-500" />
                <span className="font-bold">Corridor Performance Legend:</span>
              </div>
              
              {activeMetric === 'reliability' ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-emerald-600 border border-emerald-700/10"></span>
                    <span>Excellent (96%+)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-emerald-100 border border-emerald-200"></span>
                    <span>Good (92-95%)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-200"></span>
                    <span>Average (88-91%)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-rose-100 border border-rose-200"></span>
                    <span>Watch (&lt;88%)</span>
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-cyan-600 border border-cyan-700/10"></span>
                    <span>Next-Day (&lt;1.5d)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-cyan-100 border border-cyan-200"></span>
                    <span>Express Air (&lt;4d)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-indigo-100 border border-indigo-200"></span>
                    <span>Fast Ocean (15-25d)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded bg-slate-900 border border-slate-950"></span>
                    <span>Standard Ocean (25d+)</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Deep Performance Detail Card Panel */}
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 md:p-6 space-y-5 flex flex-col justify-between shadow-inner">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Performance Intel</span>
                <span className="text-[10px] font-extrabold bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-md uppercase">
                  {selectedCell.mode === 'air' ? '✈️ Air' : '🚢 Ocean'}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-950 text-base leading-tight">
                  {selectedCell.carrierFull}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">{selectedCell.laneFullName}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Schedule Reliability</span>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-xl font-black ${
                      selectedCell.reliability >= 95 
                        ? 'text-emerald-600' 
                        : selectedCell.reliability >= 90 
                          ? 'text-cyan-600' 
                          : 'text-amber-600'
                    }`}>
                      {selectedCell.reliability}%
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-semibold uppercase block">On-Time Arrival</span>
                </div>

                <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Avg Transit Duration</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-black text-slate-900">
                      {selectedCell.avgTransit}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">days</span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-semibold uppercase block">Target: {selectedCell.targetTransit}d</span>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {/* Reliability Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-600">Transit Schedule Adherence</span>
                    <span className="font-black text-slate-900">{selectedCell.reliability}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        selectedCell.reliability >= 95 ? 'bg-emerald-500' : selectedCell.reliability >= 90 ? 'bg-cyan-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${selectedCell.reliability}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Duration Jitter (Variance)
                    </span>
                    <span className="font-bold text-slate-800">± {selectedCell.varianceHours} hrs</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Leaf className="w-3.5 h-3.5 text-emerald-500" />
                      Carbon Offset Grade
                    </span>
                    <span className="font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded text-[10px]">
                      Grade {selectedCell.co2Rating}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Activity className="w-3.5 h-3.5 text-slate-400" />
                      Analyzed Vol (Last 6m)
                    </span>
                    <span className="font-bold text-slate-800">{selectedCell.totalShipments} bookings</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1.5 shadow-sm mt-4">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-800 uppercase">
                <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                <span>Logistics Assessment</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {selectedCell.reliability >= 95 
                  ? `Highly recommended trade-lane asset. ${selectedCell.carrier} exhibits exceptional reliability on this corridor with tight variance thresholds.` 
                  : `Solid carrier fallback. Under standard conditions, transit durations match schedule thresholds within minor variance boundaries.`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Carrier Performance Scorecard */}
      <div id="carrier-performance-scorecard" className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-100 pb-5 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <ShieldCheck className="w-5 h-5 text-blue-500" />
              </span>
              <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">Carrier Performance Scorecard</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Historical star ratings and average delay metrics compiled from your booking history and global carrier performance benchmarks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Filters */}
            <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setCarrierFilterMode('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  carrierFilterMode === 'all'
                    ? 'bg-white text-slate-900 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                All Modes
              </button>
              <button
                type="button"
                onClick={() => setCarrierFilterMode('air')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  carrierFilterMode === 'air'
                    ? 'bg-white text-slate-900 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Plane className="w-3 h-3" />
                Air Only
              </button>
              <button
                type="button"
                onClick={() => setCarrierFilterMode('ocean')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  carrierFilterMode === 'ocean'
                    ? 'bg-white text-slate-900 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Ship className="w-3 h-3" />
                Ocean Only
              </button>
            </div>

            {/* Sorting Controls */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Sort by:</span>
              <select
                value={carrierSortKey}
                onChange={(e) => setCarrierSortKey(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="rating">Star Rating</option>
                <option value="delay">Avg Delay</option>
                <option value="volume">Shipment Volume</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Scorecard Table */}
          <div className="lg:col-span-8 space-y-4">
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full min-w-[550px] border-collapse bg-white">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="p-4 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      Carrier Name
                    </th>
                    <th className="p-4 text-center text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      Transport Mode
                    </th>
                    <th className="p-4 text-center text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      Volume (Shipments)
                    </th>
                    <th className="p-4 text-center text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      Avg. Delay
                    </th>
                    <th className="p-4 text-center text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      On-Time Rate
                    </th>
                    <th className="p-4 text-right text-[11px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 pr-6">
                      Star Score
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCarrierScores.map((carrier) => {
                    const isSelected = selectedCarrierName === carrier.name;
                    return (
                      <tr
                        key={carrier.name}
                        onClick={() => setSelectedCarrierName(carrier.name)}
                        className={`border-b border-slate-100 last:border-b-0 cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/40 hover:bg-blue-50/60' : 'hover:bg-slate-50/30'
                        }`}
                      >
                        <td className="p-4 font-bold text-xs text-slate-800">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs border ${
                              isSelected ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-slate-50 text-slate-600 border-slate-200/60'
                            }`}>
                              {carrier.code}
                            </div>
                            <div>
                              <span className="font-extrabold text-slate-900 block">{carrier.name}</span>
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">code: {carrier.code}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            carrier.mode === 'air'
                              ? 'bg-sky-50 text-sky-700 border border-sky-100'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          }`}>
                            {carrier.mode === 'air' ? (
                              <>
                                <Plane className="w-3 h-3" />
                                <span>Air</span>
                              </>
                            ) : (
                              <>
                                <Ship className="w-3 h-3" />
                                <span>Ocean</span>
                              </>
                            )}
                          </span>
                        </td>
                        <td className="p-4 text-center font-extrabold text-slate-700 text-xs">
                          {carrier.totalShipments}
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex flex-col items-center">
                            <span className="font-extrabold text-slate-900 text-xs">
                              {carrier.avgDelayHours} hrs
                            </span>
                            <span className="text-[9px] text-slate-400 font-semibold block">
                              {carrier.mode === 'ocean' ? `(~${(carrier.avgDelayHours / 24).toFixed(1)}d)` : 'hours'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className={`text-xs font-black ${
                              carrier.onTimeRate >= 95
                                ? 'text-emerald-600'
                                : carrier.onTimeRate >= 90
                                  ? 'text-blue-600'
                                  : 'text-amber-600'
                            }`}>
                              {carrier.onTimeRate}%
                            </span>
                            <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  carrier.onTimeRate >= 95
                                    ? 'bg-emerald-500'
                                    : carrier.onTimeRate >= 90
                                      ? 'bg-blue-500'
                                      : 'bg-amber-500'
                                }`}
                                style={{ width: `${carrier.onTimeRate}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-right pr-6">
                          <div className="flex items-center justify-end gap-1">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((starIndex) => {
                                const diff = carrier.starRating - starIndex;
                                return (
                                  <Star
                                    key={starIndex}
                                    className={`w-3.5 h-3.5 ${
                                      diff >= 0
                                        ? 'text-amber-400 fill-amber-400'
                                        : diff >= -0.5
                                          ? 'text-amber-400 fill-amber-400/50'
                                          : 'text-slate-200 fill-transparent'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            <span className="font-black text-xs text-slate-800 ml-1.5">{carrier.starRating}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 p-3 bg-slate-50 border border-slate-200/50 rounded-xl">
              <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
              <span>
                <strong>Live integration:</strong> Scores automatically recalculate when bookings are added or cancelled in your Active Bookings panel.
              </span>
            </div>
          </div>

          {/* Carrier Intelligence Panel */}
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 md:p-6 space-y-5 flex flex-col justify-between shadow-inner">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Scorecard Analysis</span>
                <span className="text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200 px-2.5 py-0.5 rounded-md uppercase">
                  {selectedCarrierScore.mode === 'air' ? '✈️ Air Cargo' : '🚢 Ocean Line'}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-950 text-base leading-tight">
                  {selectedCarrierScore.name}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Code: {selectedCarrierScore.code}</span>
                  <span>•</span>
                  <span className="font-semibold text-slate-700">{selectedCarrierScore.totalShipments} Evaluated Voyages</span>
                </div>
              </div>

              {/* Stars & Big Rating */}
              <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Performance Score</span>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-2xl font-black text-slate-900">{selectedCarrierScore.starRating}</span>
                    <span className="text-xs text-slate-400 font-bold">/ 5.0</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((starIndex) => {
                      const diff = selectedCarrierScore.starRating - starIndex;
                      return (
                        <Star
                          key={starIndex}
                          className={`w-4 h-4 ${
                            diff >= 0
                              ? 'text-amber-400 fill-amber-400'
                              : diff >= -0.5
                                ? 'text-amber-400 fill-amber-400/50'
                                : 'text-slate-200 fill-transparent'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase">
                    {selectedCarrierScore.starRating >= 4.5 ? 'Elite Class' : selectedCarrierScore.starRating >= 4.0 ? 'Premium Class' : 'Standard Class'}
                  </span>
                </div>
              </div>

              {/* KPI metrics */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Average Delay</span>
                  <span className="text-base font-black text-slate-900 block">{selectedCarrierScore.avgDelayHours} hrs</span>
                  <span className="text-[9px] text-slate-400 font-semibold block">
                    {selectedCarrierScore.mode === 'air' ? 'Within 3h target' : `~${(selectedCarrierScore.avgDelayHours / 24).toFixed(1)} Days`}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">On-Time Accuracy</span>
                  <span className="text-base font-black text-emerald-600 block">{selectedCarrierScore.onTimeRate}%</span>
                  <span className="text-[9px] text-slate-400 font-semibold block">Arrival SLA adherence</span>
                </div>
              </div>

              {/* Insight Text block */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1.5 shadow-sm">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>Strategic Logistics Advisory</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {selectedCarrierScore.starRating >= 4.5 ? (
                    `Exceptional performance tier. ${selectedCarrierScore.name} is recommended for high-priority or sensitive supply chain corridors. Negligible delay averages make them optimal for express SLAs.`
                  ) : selectedCarrierScore.starRating >= 4.0 ? (
                    `Reliable, high-grade carrier. Suitable for standard commercial freight operations. Jitter holds within highly manageable thresholds.`
                  ) : (
                    `Average performer. Recommended for cost-sensitive bookings where arrival windows have built-in buffer space. We advise padding transit times by 24-48 hours.`
                  )}
                </p>
              </div>
            </div>

            {/* Carrier trend / volume bar chart or small list summary */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-slate-400">
                <span>Performance Trend</span>
                <span className={`px-2 py-0.5 rounded-full ${
                  selectedCarrierScore.trend === 'improving'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    : selectedCarrierScore.trend === 'declining'
                      ? 'bg-rose-50 text-rose-700 border border-rose-100'
                      : 'bg-slate-100 text-slate-600'
                }`}>
                  {selectedCarrierScore.trend}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                Based on booking delay offsets over the last 180 active operational cycles across all lanes.
              </p>
              <button
                type="button"
                onClick={() => setIsCarrierDelayModalOpen(true)}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-all shadow-sm cursor-pointer"
              >
                <span>🔍 View Delay Cause Drill-Down</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Carrier Transit Delay Cause Drill-Down Modal */}
      {isCarrierDelayModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl border border-slate-100 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
                  <ShieldCheck className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedCarrierScore.name} — Delay Drill-Down</h3>
                  <p className="text-xs text-slate-500">Code: <span className="font-bold text-slate-700">{selectedCarrierScore.code}</span> • Mode: <span className="uppercase font-bold">{selectedCarrierScore.mode}</span> • Rating: <span className="font-bold text-amber-600">{selectedCarrierScore.starRating}★</span></p>
                </div>
              </div>
              <button
                onClick={() => setIsCarrierDelayModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Total Evaluated Voyages</span>
                <span className="text-xl font-black text-slate-900 block">{selectedCarrierScore.totalShipments}</span>
                <span className="text-[10px] text-emerald-600 font-bold">{selectedCarrierScore.onTimeRate}% On-Time SLA</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Average Delay Offset</span>
                <span className="text-xl font-black text-slate-900 block">{selectedCarrierScore.avgDelayHours} hrs</span>
                <span className="text-[10px] text-slate-500 font-semibold">{selectedCarrierScore.mode === 'ocean' ? `~${(selectedCarrierScore.avgDelayHours / 24).toFixed(1)} Days variance` : 'Air cargo window'}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Performance Trend</span>
                <span className={`text-sm font-extrabold px-2.5 py-1 rounded-lg inline-block uppercase mt-1 ${
                  selectedCarrierScore.trend === 'improving' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-800'
                }`}>
                  {selectedCarrierScore.trend}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">Historical Transit Delay Root Cause Breakdown</h4>
              <div className="space-y-2.5">
                {[
                  { cause: selectedCarrierScore.mode === 'ocean' ? 'Port Terminal Congestion & Berth Wait' : 'Air Traffic Control (ATC) Flow Restriction', pct: 42, count: 14, severity: 'Medium' },
                  { cause: selectedCarrierScore.mode === 'ocean' ? 'Severe Weather / Typhoon Routing Offset' : 'Severe Weather / De-icing Hold', pct: 28, count: 9, severity: 'High' },
                  { cause: 'Customs Documentation Inspection Hold', pct: 18, count: 6, severity: 'Low' },
                  { cause: selectedCarrierScore.mode === 'ocean' ? 'Vessel Mechanical / Maintenance Delay' : 'Aircraft Ground Service Equipment (GSE) Delay', pct: 12, count: 4, severity: 'Medium' }
                ].map((item, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{item.cause}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                          item.severity === 'High' ? 'bg-rose-100 text-rose-800' :
                          item.severity === 'Medium' ? 'bg-amber-100 text-amber-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {item.severity} Impact
                        </span>
                        <span className="font-black text-slate-900">{item.pct}% ({item.count} incidents)</span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          item.severity === 'High' ? 'bg-rose-500' : item.severity === 'Medium' ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">Recent Historical Delay Incident Log</h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-400 font-black uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="p-3">Voyage / Ref</th>
                      <th className="p-3">Route</th>
                      <th className="p-3">Delay Offset</th>
                      <th className="p-3">Primary Cause</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    <tr>
                      <td className="p-3 font-bold text-slate-800">VOY-8842-X</td>
                      <td className="p-3 text-slate-600">SIN ➔ LAX</td>
                      <td className="p-3 font-extrabold text-rose-600">+{selectedCarrierScore.mode === 'ocean' ? '36 hrs' : '4.5 hrs'}</td>
                      <td className="p-3 text-slate-600">Port Terminal Congestion</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-800">VOY-7719-B</td>
                      <td className="p-3 text-slate-600">SHA ➔ RTM</td>
                      <td className="p-3 font-extrabold text-amber-600">+{selectedCarrierScore.mode === 'ocean' ? '18 hrs' : '2.1 hrs'}</td>
                      <td className="p-3 text-slate-600">Customs Inspection Hold</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-800">VOY-6204-A</td>
                      <td className="p-3 text-slate-600">HKG ➔ DXB</td>
                      <td className="p-3 font-extrabold text-emerald-600">On-Time (0h)</td>
                      <td className="p-3 text-slate-400">None</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  alert(`Exporting ${selectedCarrierScore.name} Delay Breakdown Report as PDF...`);
                }}
                className="bg-white hover:bg-slate-50 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs border border-slate-200 shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export Audit Report</span>
              </button>
              <button
                onClick={() => setIsCarrierDelayModalOpen(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl text-xs transition-all shadow-sm cursor-pointer"
              >
                Close Drill-Down
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Capacity Forecast & Spot Market Optimizer */}
      <div id="capacity-forecast-widget" className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-100 pb-5 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-cyan-50 text-cyan-600 rounded-lg">
                <CalendarRange className="w-5 h-5 text-cyan-500" />
              </span>
              <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">Predictive Capacity Forecast</h2>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              30-day forward-looking carrier space projections utilizing historical booking density, seasonal load variance, and real-time active bookings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Legend indicators */}
            <div className="flex items-center gap-4 text-xs font-bold text-slate-500 mr-2">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-cyan-500" />
                <span>Forecasted Space</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-1 border-t-2 border-dashed border-slate-400" />
                <span>Historical Baseline</span>
              </div>
            </div>
          </div>
        </div>

        {/* Input parameters panel */}
        <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Target Carrier</label>
            <select
              value={forecastCarrier}
              onChange={(e) => setForecastCarrier(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all cursor-pointer shadow-sm"
            >
              {BASE_CARRIERS.map(c => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.mode === 'air' ? 'Air' : 'Ocean'})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Planned Volume Load</label>
              <span className="text-xs font-extrabold text-cyan-600 bg-cyan-50 border border-cyan-100 px-2 py-0.5 rounded-md">
                {forecastDemand.toLocaleString()} {demandUnit}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={selectedForecastCarrierMode === 'air' ? 100 : 1}
                max={selectedForecastCarrierMode === 'air' ? 5000 : 25}
                step={selectedForecastCarrierMode === 'air' ? 100 : 1}
                value={forecastDemand}
                onChange={(e) => setForecastDemand(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <input
                type="number"
                min={selectedForecastCarrierMode === 'air' ? 100 : 1}
                max={selectedForecastCarrierMode === 'air' ? 5000 : 25}
                value={forecastDemand}
                onChange={(e) => setForecastDemand(Math.max(1, Number(e.target.value)))}
                className="w-16 bg-white border border-slate-200 rounded-lg py-0.5 px-1.5 text-center text-xs font-extrabold text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-2 gap-3.5 pt-2 md:pt-0 border-t md:border-t-0 md:border-l border-slate-200 pl-0 md:pl-6">
            <div className="space-y-0.5">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Avg Availability</span>
              <span className="text-sm font-black text-slate-800 block">{forecastStats.avgCapacity}%</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">30D Peak Day</span>
              <span className="text-xs font-black text-emerald-600 block truncate">{forecastStats.bestBookingDay.day}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Forecast Chart */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-slate-100 rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">30-Day Forward Space Forecast</span>
                <span className="text-[10px] font-bold text-slate-500 italic">Click chart nodes or use scroller to inspect dates</span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart 
                    data={forecastData}
                    onClick={(state) => {
                      if (state && state.activeTooltipIndex !== undefined) {
                        setSelectedDayIndex(Number(state.activeTooltipIndex));
                      }
                    }}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="capacityColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="day" 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      fontWeight="bold"
                      dy={6}
                    />
                    <YAxis 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      fontWeight="bold"
                      domain={[0, 100]}
                      tickFormatter={(val) => `${val}%`}
                    />
                    <RechartsTooltip 
                      formatter={(value: any, name: string) => [
                        `${value}%`, 
                        name === 'capacity' ? 'Forecasted Free Space' : 'Historical Baseline'
                      ]} 
                      labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#1e293b' }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                    />
                    <ReferenceLine 
                      y={40} 
                      stroke="#ef4444" 
                      strokeDasharray="3 3" 
                      label={{ value: 'Rollover Threshold (40%)', fill: '#ef4444', fontSize: 9, fontWeight: 'bold', position: 'insideBottomRight' }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="capacity" 
                      name="capacity"
                      stroke="#06b6d4" 
                      strokeWidth={2.5}
                      fillOpacity={1} 
                      fill="url(#capacityColor)" 
                      activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2, fill: '#06b6d4' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="baseline" 
                      name="baseline"
                      stroke="#94a3b8" 
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="transparent"
                      activeDot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Horizontal Timeline Scroller */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Rapid Date Navigator</span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200">
                {forecastData.map((d, index) => {
                  const isSelected = selectedDayIndex === index;
                  const isBottleneck = d.capacity < 40;
                  return (
                    <button
                      key={d.dateStr}
                      onClick={() => setSelectedDayIndex(index)}
                      className={`flex-shrink-0 w-16 p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm shadow-cyan-600/15' 
                          : isBottleneck 
                            ? 'bg-rose-50/50 hover:bg-rose-50 text-slate-800 border-rose-100'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className={`text-[9px] font-black block uppercase ${isSelected ? 'text-cyan-100' : 'text-slate-400'}`}>
                        {d.dayOfWeekName}
                      </span>
                      <span className="text-[11px] font-extrabold block leading-tight mt-0.5">
                        {d.day.split(' ')[1]}
                      </span>
                      <div className="mt-1.5 w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                        <div 
                          className={`h-full ${isSelected ? 'bg-white' : isBottleneck ? 'bg-rose-500' : 'bg-cyan-500'}`} 
                          style={{ width: `${d.capacity}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Inspector & advisory panel */}
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 md:p-6 space-y-5 flex flex-col justify-between shadow-inner">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Forecast Inspector</span>
                <span className="text-[10px] font-extrabold bg-cyan-100 text-cyan-800 border border-cyan-200 px-2.5 py-0.5 rounded-md uppercase">
                  {selectedDayForecast.day} ({selectedDayForecast.dayOfWeekName})
                </span>
              </div>

              {/* Day Availability Indicator */}
              <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Projected Capacity</span>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    selectedDayForecast.capacity > 70 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                      : selectedDayForecast.capacity > 40
                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                        : 'bg-rose-50 text-rose-700 border border-rose-100'
                  }`}>
                    {selectedDayForecast.capacity > 70 ? 'Abundant Space' : selectedDayForecast.capacity > 40 ? 'Moderate Space' : 'High Congestion'}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-2xl font-black ${
                    selectedDayForecast.capacity > 70 
                      ? 'text-emerald-600' 
                      : selectedDayForecast.capacity > 40
                        ? 'text-slate-800'
                        : 'text-rose-600'
                  }`}>{selectedDayForecast.capacity}%</span>
                  <span className="text-xs text-slate-400 font-bold">Space Available</span>
                </div>
                {/* Micro progress bar */}
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedDayForecast.capacity > 70 
                        ? 'bg-emerald-500' 
                        : selectedDayForecast.capacity > 40
                          ? 'bg-cyan-500'
                          : 'bg-rose-500'
                    }`}
                    style={{ width: `${selectedDayForecast.capacity}%` }}
                  />
                </div>
              </div>

              {/* Dynamic Spot Rates & Savings Estimate */}
              <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Rate Optimizer Estimates</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase">Spot Surcharge</span>
                    <span className={`text-xs font-black block mt-0.5 ${
                      selectedDayForecast.surchargePct > 0 
                        ? 'text-rose-600' 
                        : selectedDayForecast.surchargePct < 0 
                          ? 'text-emerald-600'
                          : 'text-slate-700'
                    }`}>
                      {selectedDayForecast.surchargePct > 0 
                        ? `+${selectedDayForecast.surchargePct}% Peak` 
                        : selectedDayForecast.surchargePct < 0 
                          ? `${selectedDayForecast.surchargePct}% Discount`
                          : 'Contract Tariff'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase">Est. Risk Factor</span>
                    <span className={`text-xs font-black block mt-0.5 ${
                      selectedDayForecast.riskLevel === 'High' 
                        ? 'text-rose-600' 
                        : selectedDayForecast.riskLevel === 'Medium' 
                          ? 'text-amber-500'
                          : 'text-emerald-600'
                    }`}>
                      {selectedDayForecast.riskLevel} Risk
                    </span>
                  </div>
                </div>

                {/* Simulated Real Quote Details */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 font-medium block">Est. Market Tariff Quote</span>
                    <strong className="text-slate-800 font-extrabold text-sm mt-0.5 block">
                      ${Math.round(
                        forecastDemand * 
                        (selectedForecastCarrierMode === 'air' ? 4.5 : 3200) * 
                        (1 + selectedDayForecast.surchargePct / 100)
                      ).toLocaleString()} USD
                    </strong>
                  </div>
                  {selectedDayForecast.surchargePct !== 0 && (
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${
                      selectedDayForecast.surchargePct < 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {selectedDayForecast.surchargePct < 0 ? 'Saved: ' : 'Premium: '}
                      ${Math.abs(Math.round(
                        forecastDemand * 
                        (selectedForecastCarrierMode === 'air' ? 4.5 : 3200) * 
                        (selectedDayForecast.surchargePct / 100)
                      )).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Dynamic Planning Recommendation */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-1.5 shadow-sm">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 uppercase">
                  {selectedDayForecast.riskLevel === 'High' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                  ) : selectedDayForecast.riskLevel === 'Medium' ? (
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                  <span>Booking Advisory</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {selectedDayForecast.riskLevel === 'High' ? (
                    `🚨 Critical Capacity Deficit. High probability of cargo rollover or container delay. We strongly advise moving your booking window 2 days earlier or routing through an alternate air carrier hub.`
                  ) : selectedDayForecast.riskLevel === 'Medium' ? (
                    `⚠️ Moderate Capacity load. Standard cargo will likely clear, but spot pricing incorporates premium congestion surcharges. Pre-booking at least 7 days in advance is advised.`
                  ) : (
                    `✅ Optimal Booking Conditions. Abundant space available for immediate cargo release. Spot rates are at baseline with high likelihood of immediate booking confirmations.`
                  )}
                </p>
              </div>
            </div>

            {/* Strategic planning tip */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wide block">Proactive Capacity Strategies</span>
              <ul className="text-[10px] text-slate-500 space-y-1 pl-1 list-none">
                <li className="flex items-start gap-1.5">
                  <span className="text-cyan-500">•</span>
                  <span><strong>Peak Avoidance:</strong> Schedule flight departures on Tuesdays/Wednesdays to bypass weekend bottlenecks, improving SLA compliance by 14%.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-cyan-500">•</span>
                  <span><strong>Early Lock-In:</strong> Pre-booking slots 10 days out guarantees current contract pricing, insulating you from forward-looking surcharge spikes.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {showYoY ? 'Year-over-Year Spend Comparison (2026 vs 2025)' : 'Monthly Freight Spend (Air vs Ocean)'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {showYoY ? 'Comparing current year performance against prior year historical baseline' : 'Detailed breakdown of air and ocean transport expenditures'}
              </p>
            </div>

            <button
              onClick={() => setShowYoY(!showYoY)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm flex items-center gap-2 ${
                showYoY
                  ? 'bg-cyan-600 text-white shadow-cyan-600/20'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>{showYoY ? 'YoY Comparison Active' : 'Enable YoY Comparison'}</span>
            </button>
          </div>

          {showYoY && data.yoyMetrics && (
            <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 block">Spend Growth YoY</span>
                <strong className="text-emerald-600 text-sm font-extrabold">+{data.yoyMetrics.spendGrowthPct}%</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Shipment Volume YoY</span>
                <strong className="text-cyan-600 text-sm font-extrabold">+{data.yoyMetrics.shipmentsGrowthPct}%</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Carbon Intensity YoY</span>
                <strong className="text-emerald-600 text-sm font-extrabold">{data.yoyMetrics.carbonReductionPct}%</strong>
              </div>
            </div>
          )}

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.spendByMonth}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <RechartsTooltip formatter={(value: any) => [`$${value.toLocaleString()}`, '']} />
                <Legend />
                {showYoY ? (
                  <>
                    <Bar dataKey="total" name="2026 Spend ($)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="totalPrior" name="2025 Spend (Prior YoY)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  </>
                ) : (
                  <>
                    <Bar dataKey="air" name="Air Freight ($)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ocean" name="Ocean Freight ($)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Carrier Volume Share</h2>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.carrierDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  label
                >
                  {data.carrierDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <SustainabilityMap />
        </div>
      </div>
    </>
  )}
</div>
);
};

const AuditLogTable: React.FC<{ logs: AuditLogEntry[] }> = ({ logs }) => {
  const [search, setSearch] = useState('');
  const [selectedAction, setSelectedAction] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');

  const uniqueActions = useMemo(() => {
    return Array.from(new Set(logs.map(l => l.action)));
  }, [logs]);

  const uniqueUsers = useMemo(() => {
    return Array.from(new Set(logs.map(l => l.user || 'System')));
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const now = new Date().getTime();
    return logs.filter(log => {
      const matchesSearch =
        log.details.toLowerCase().includes(search.toLowerCase()) ||
        log.targetId.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        (log.user && log.user.toLowerCase().includes(search.toLowerCase()));

      const matchesAction = selectedAction === 'all' || log.action === selectedAction;
      const matchesUser = selectedUser === 'all' || (log.user || 'System') === selectedUser;

      let matchesDate = true;
      if (dateRange !== 'all') {
        const logTime = new Date(log.timestamp).getTime();
        const diffHours = (now - logTime) / (1000 * 60 * 60);
        if (dateRange === '24h') matchesDate = diffHours <= 24;
        else if (dateRange === '7d') matchesDate = diffHours <= 24 * 7;
        else if (dateRange === '30d') matchesDate = diffHours <= 24 * 30;
      }

      return matchesSearch && matchesAction && matchesUser && matchesDate;
    });
  }, [logs, search, selectedAction, selectedUser, dateRange]);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fadeIn space-y-4">
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search logs by action, ID, user, or details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
          >
            <option value="all">All Actions</option>
            {uniqueActions.map(action => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>

          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
          >
            <option value="all">All Users</option>
            {uniqueUsers.map(user => (
              <option key={user} value={user}>{user}</option>
            ))}
          </select>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
          >
            <option value="all">All Time</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          {(search || selectedAction !== 'all' || selectedUser !== 'all' || dateRange !== 'all') && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedAction('all');
                setSelectedUser('all');
                setDateRange('all');
              }}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold px-3 py-2 rounded-xl bg-rose-50 border border-rose-100 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>Showing {filteredLogs.length} of {logs.length} audit events</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr className="border-b border-slate-200">
              <th className="p-3 font-bold text-slate-700">Timestamp</th>
              <th className="p-3 font-bold text-slate-700">User</th>
              <th className="p-3 font-bold text-slate-700">Action</th>
              <th className="p-3 font-bold text-slate-700">Type</th>
              <th className="p-3 font-bold text-slate-700">Target ID</th>
              <th className="p-3 font-bold text-slate-700">Details</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400 text-xs">
                  No audit logs matching current filter criteria.
                </td>
              </tr>
            ) : (
              filteredLogs.map(log => (
                <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="p-3 text-slate-600 font-mono text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="p-3 text-slate-800 font-medium text-xs">{log.user || 'System'}</td>
                  <td className="p-3 font-bold text-slate-900 text-xs">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded text-[11px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600 text-xs">{log.targetType}</td>
                  <td className="p-3 font-mono text-cyan-700 text-xs">{log.targetId}</td>
                  <td className="p-3 text-slate-600 text-xs">{log.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SLAMonitoringModule: React.FC<{ bookings: EBooking[] }> = ({ bookings }) => {
  const [filterMode, setFilterMode] = useState<'all' | 'delayed' | 'penalty'>('all');

  const slaRows = useMemo(() => {
    return [
      { id: 'SH-8821', carrier: 'Emirates SkyCargo', mode: 'air', origin: 'SIN', dest: 'FRA', promisedSlaDays: 2.0, actualDays: 2.3, variance: '+0.3d', penaltyEligible: false, refundAmount: 0, status: 'On Time' },
      { id: 'SH-8822', carrier: 'Maersk Line', mode: 'ocean', origin: 'SHA', dest: 'RTM', promisedSlaDays: 28.0, actualDays: 32.5, variance: '+4.5d', penaltyEligible: true, refundAmount: 4200, status: 'Delayed (Penalty Eligible)' },
      { id: 'SH-8823', carrier: 'Qatar Cargo', mode: 'air', origin: 'HKG', dest: 'ORD', promisedSlaDays: 1.8, actualDays: 1.9, variance: '+0.1d', penaltyEligible: false, refundAmount: 0, status: 'On Time' },
      { id: 'SH-8824', carrier: 'CMA CGM', mode: 'ocean', origin: 'SIN', dest: 'LAX', promisedSlaDays: 19.0, actualDays: 23.2, variance: '+4.2d', penaltyEligible: true, refundAmount: 3850, status: 'Delayed (Penalty Eligible)' },
      { id: 'SH-8825', carrier: 'Lufthansa Cargo', mode: 'air', origin: 'FRA', dest: 'JFK', promisedSlaDays: 1.5, actualDays: 1.4, variance: '-0.1d', penaltyEligible: false, refundAmount: 0, status: 'Exceeded SLA' },
      { id: 'SH-8826', carrier: 'MSC Mediterranean', mode: 'ocean', origin: 'QIN', dest: 'HAM', promisedSlaDays: 30.0, actualDays: 35.8, variance: '+5.8d', penaltyEligible: true, refundAmount: 5100, status: 'Delayed (Penalty Eligible)' },
      { id: 'SH-8827', carrier: 'Singapore Airlines', mode: 'air', origin: 'SIN', dest: 'LHR', promisedSlaDays: 2.2, actualDays: 2.2, variance: '0.0d', penaltyEligible: false, refundAmount: 0, status: 'On Time' },
    ];
  }, [bookings]);

  const filteredRows = slaRows.filter(r => {
    if (filterMode === 'delayed') return r.actualDays > r.promisedSlaDays;
    if (filterMode === 'penalty') return r.penaltyEligible;
    return true;
  });

  const totalPenaltyAmount = slaRows.reduce((acc, r) => acc + r.refundAmount, 0);
  const penaltyCount = slaRows.filter(r => r.penaltyEligible).length;

  return (
    <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 animate-fadeIn space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Carrier SLA Monitoring & Penalty Enforcement</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tracking actual transit days against carrier-promised Service Level Agreements (SLAs) with automated penalty and credit calculations.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${filterMode === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            All Shipments ({slaRows.length})
          </button>
          <button
            onClick={() => setFilterMode('penalty')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${filterMode === 'penalty' ? 'bg-rose-600 text-white shadow-sm' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}
          >
            Penalty Eligible ({penaltyCount})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Overall SLA Adherence</span>
          <div className="text-2xl font-extrabold text-slate-900">94.2%</div>
          <p className="text-[11px] text-emerald-600 font-medium">Within standard +2.0% variance</p>
        </div>
        <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Penalty-Eligible Shipments</span>
          <div className="text-2xl font-extrabold text-rose-600">{penaltyCount} Shipments</div>
          <p className="text-[11px] text-rose-500 font-medium">Exceeded SLA threshold by &gt; 2 days</p>
        </div>
        <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Refund / Credit Potential</span>
          <div className="text-2xl font-extrabold text-cyan-600">${totalPenaltyAmount.toLocaleString()} USD</div>
          <p className="text-[11px] text-slate-500 font-medium">Claimable under carrier contract clauses</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50">
            <tr className="border-b border-slate-200">
              <th className="p-3 font-bold text-slate-700">Shipment ID</th>
              <th className="p-3 font-bold text-slate-700">Carrier</th>
              <th className="p-3 font-bold text-slate-700">Mode / Route</th>
              <th className="p-3 font-bold text-slate-700">Promised SLA</th>
              <th className="p-3 font-bold text-slate-700">Actual Transit</th>
              <th className="p-3 font-bold text-slate-700">Variance</th>
              <th className="p-3 font-bold text-slate-700">Penalty Status</th>
              <th className="p-3 font-bold text-slate-700 text-right">Rebate Claim</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map(row => (
              <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                <td className="p-3 font-mono font-bold text-cyan-700 text-xs">{row.id}</td>
                <td className="p-3 font-bold text-slate-900 text-xs">{row.carrier}</td>
                <td className="p-3 text-xs text-slate-600">
                  <span className="uppercase font-semibold text-[10px] bg-slate-100 px-1.5 py-0.5 rounded mr-1.5">{row.mode}</span>
                  {row.origin} ➔ {row.dest}
                </td>
                <td className="p-3 font-mono text-xs text-slate-700">{row.promisedSlaDays} Days</td>
                <td className="p-3 font-mono text-xs font-semibold text-slate-900">{row.actualDays} Days</td>
                <td className={`p-3 font-mono text-xs font-bold ${row.actualDays > row.promisedSlaDays ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {row.variance}
                </td>
                <td className="p-3 text-xs">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    row.penaltyEligible ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {row.status}
                  </span>
                </td>
                <td className="p-3 text-xs font-mono font-bold text-right text-slate-900">
                  {row.refundAmount > 0 ? `$${row.refundAmount.toLocaleString()}` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CustomReportDesigner: React.FC = () => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([
    'total_spend',
    'fuel_surcharges',
    'carrier_reliability',
    'dwell_time'
  ]);
  const [reportTitle, setReportTitle] = useState('Q3 Executive Logistics & Spend Performance');
  const [chartType, setChartType] = useState<'bar' | 'area' | 'line'>('area');
  const [savedTemplates, setSavedTemplates] = useState<string[]>([
    'Monthly Freight Audit & Spend',
    'Carbon Emission & Eco-Routing Summary',
    'Carrier SLA & Penalty Report'
  ]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const availableMetrics = [
    { id: 'total_spend', label: 'Total Freight Spend ($)', category: 'Financial' },
    { id: 'fuel_surcharges', label: 'Fuel Surcharges & Indexing ($)', category: 'Financial' },
    { id: 'carrier_reliability', label: 'Carrier Reliability Score (%)', category: 'Operational' },
    { id: 'dwell_time', label: 'Port & Terminal Dwell Time (Hours)', category: 'Operational' },
    { id: 'carbon_offset', label: 'Carbon Offset Savings (Kg)', category: 'Sustainability' },
    { id: 'transit_variance', label: 'Transit Variance & Delays (Days)', category: 'Operational' },
    { id: 'volume_utilization', label: 'ULD / Container Volume Utilization (%)', category: 'Capacity' },
  ];

  const toggleMetric = (id: string) => {
    if (selectedMetrics.includes(id)) {
      if (selectedMetrics.length > 1) {
        setSelectedMetrics(selectedMetrics.filter(m => m !== id));
      }
    } else {
      setSelectedMetrics([...selectedMetrics, id]);
    }
  };

  const handleSaveTemplate = () => {
    if (!savedTemplates.includes(reportTitle)) {
      setSavedTemplates([...savedTemplates, reportTitle]);
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const mockCustomChartData = [
    { name: 'Feb', value1: 178000, value2: 24200, value3: 92.4 },
    { name: 'Mar', value1: 199000, value2: 28100, value3: 93.1 },
    { name: 'Apr', value1: 222000, value2: 31000, value3: 91.8 },
    { name: 'May', value1: 226000, value2: 29500, value3: 94.2 },
    { name: 'Jun', value1: 243000, value2: 34200, value3: 93.5 },
    { name: 'Jul', value1: 264000, value2: 38900, value3: 95.0 },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 animate-fadeIn space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-cyan-50 text-cyan-600 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Custom Performance Report Designer</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Select performance metrics to generate tailored dashboards and save reusable executive report templates.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
          <button
            onClick={handleSaveTemplate}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Template</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Report template successfully saved to your executive library!</span>
        </div>
      )}

      <div className="space-y-3">
        <label className="block text-xs font-extrabold uppercase text-slate-700 tracking-wider">Select Dashboard Metrics & KPIs</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {availableMetrics.map(metric => {
            const isSelected = selectedMetrics.includes(metric.id);
            return (
              <button
                key={metric.id}
                type="button"
                onClick={() => toggleMetric(metric.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected ? 'bg-cyan-50/60 border-cyan-300 shadow-sm' : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100/50'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                    metric.category === 'Financial' ? 'bg-blue-100 text-blue-800' :
                    metric.category === 'Operational' ? 'bg-indigo-100 text-indigo-800' :
                    metric.category === 'Sustainability' ? 'bg-emerald-100 text-emerald-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {metric.category}
                  </span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'bg-cyan-500 border-cyan-500 text-white' : 'border-slate-300'}`}>
                    {isSelected && <span className="text-[10px]">✓</span>}
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-900">{metric.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">{reportTitle}</h3>
            <p className="text-[11px] text-slate-500">Live generated dashboard preview based on selected metrics ({selectedMetrics.length} metrics active).</p>
          </div>
          <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
            <button
              onClick={() => setChartType('area')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${chartType === 'area' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-600'}`}
            >
              Area
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${chartType === 'bar' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-600'}`}
            >
              Bar
            </button>
            <button
              onClick={() => setChartType('line')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${chartType === 'line' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-600'}`}
            >
              Line
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={mockCustomChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <RechartsTooltip />
                <Legend />
                <Area type="monotone" dataKey="value1" name="Total Spend ($)" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.2} />
                <Area type="monotone" dataKey="value2" name="Fuel Surcharges ($)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              </AreaChart>
            ) : chartType === 'bar' ? (
              <BarChart data={mockCustomChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <RechartsTooltip />
                <Legend />
                <Bar dataKey="value1" name="Total Spend ($)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="value2" name="Fuel Surcharges ($)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={mockCustomChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <RechartsTooltip />
                <Legend />
                <Line type="monotone" dataKey="value3" name="Reliability Score (%)" stroke="#10b981" strokeWidth={3} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>

        <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Saved Report Templates:</span>
            {savedTemplates.map((t, idx) => (
              <span key={idx} className="bg-white border border-slate-200 text-slate-800 text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-sm">
                {t}
              </span>
            ))}
          </div>
          <button
            onClick={() => alert(`Exporting "${reportTitle}" as PDF and CSV report packages...`)}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Report Package</span>
          </button>
        </div>
      </div>
    </div>
  );
};
