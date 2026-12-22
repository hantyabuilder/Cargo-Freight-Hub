import React, { useState } from 'react';
import { 
  Plane, 
  Ship, 
  MapPin, 
  Navigation, 
  Activity, 
  CheckCircle2, 
  Clock, 
  CloudSun, 
  AlertTriangle, 
  Compass, 
  Calendar, 
  Thermometer, 
  ArrowRight,
  Sparkles,
  CloudLightning,
  Wind,
  Waves,
  Sun
} from 'lucide-react';

export interface RouteNode {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  coordinates: { x: number; y: number };
  status: 'completed' | 'active' | 'pending';
  arrivalEstimate?: string;
  departureEstimate?: string;
  delayRisk: 'Low' | 'Medium' | 'High';
  weather: string;
  temperature: string;
  activityType: string;
  details: string;
  isOrigin?: boolean;
  isDestination?: boolean;
}

interface ShipmentRouteMapProps {
  origin: string;
  destination: string;
  mode: 'air' | 'ocean';
  carrierName: string;
  flightOrVessel: string;
  currentStatus: string;
  mapLayer?: 'standard' | 'satellite' | 'terrain';
}

// Coordinate mappings for major hubs and terminals
const coords: Record<string, { x: number; y: number; label: string; city: string; country: string }> = {
  'SIN': { x: 780, y: 340, label: 'Singapore Changi (SIN)', city: 'Singapore', country: 'Singapore' },
  'FRA': { x: 480, y: 160, label: 'Frankfurt Main (FRA)', city: 'Frankfurt', country: 'Germany' },
  'SHA': { x: 820, y: 260, label: 'Shanghai Port (SHA)', city: 'Shanghai', country: 'China' },
  'RTM': { x: 460, y: 140, label: 'Rotterdam Port (RTM)', city: 'Rotterdam', country: 'Netherlands' },
  'HKG': { x: 800, y: 280, label: 'Hong Kong Intl (HKG)', city: 'Hong Kong', country: 'Hong Kong' },
  'LAX': { x: 180, y: 220, label: 'Los Angeles (LAX)', city: 'Los Angeles', country: 'United States' },
  
  // Transit Hubs
  'DXB': { x: 630, y: 230, label: 'Dubai International (DXB)', city: 'Dubai', country: 'United Arab Emirates' },
  'NRT': { x: 870, y: 210, label: 'Tokyo Narita (NRT)', city: 'Tokyo', country: 'Japan' },
  'ANC': { x: 120, y: 110, label: 'Anchorage Intl (ANC)', city: 'Anchorage', country: 'United States' },
  'SUZ': { x: 570, y: 200, label: 'Suez Canal (SUZ)', city: 'Suez Canal Zone', country: 'Egypt' },
  'ALG': { x: 470, y: 190, label: 'Algeciras Port (ALG)', city: 'Algeciras', country: 'Spain' }
};

export const ShipmentRouteMap: React.FC<ShipmentRouteMapProps> = ({
  origin,
  destination,
  mode,
  carrierName,
  flightOrVessel,
  currentStatus,
  mapLayer = 'standard'
}) => {
  // Parse origin and destination codes
  const originKey = origin.substring(0, 3).toUpperCase();
  const destKey = destination.substring(0, 3).toUpperCase();

  // Retrieve coordinate and info
  const getCoordAndInfo = (str: string, isDest = false) => {
    const code = str.substring(0, 3).toUpperCase();
    if (coords[code]) {
      return { ...coords[code], code };
    }
    // Determinisitc coordinate calculation to support custom/mock entries gracefully
    let sum = 0;
    for (let i = 0; i < code.length; i++) sum += code.charCodeAt(i);
    const x = 200 + (sum % 600);
    const y = 120 + ((sum * 7) % 250);
    return {
      x,
      y,
      label: `${str} (${code})`,
      city: str.split(' ')[0] || str,
      country: isDest ? 'Destination Country' : 'Origin Country',
      code
    };
  };

  const origInfo = getCoordAndInfo(origin);
  const destInfo = getCoordAndInfo(destination, true);

  // Dynamic transit hubs generator
  const getTransitHubs = (
    origCode: string,
    destCode: string,
    transportMode: 'air' | 'ocean'
  ): RouteNode[] => {
    const isDelivered = currentStatus.toLowerCase().includes('delivered');
    
    if (transportMode === 'air') {
      // Europe bound from Asia
      if ((origCode === 'SIN' || origCode === 'SHA' || origCode === 'HKG') && (destCode === 'FRA' || destCode === 'RTM')) {
        return [
          {
            id: 'hub-dxb',
            code: 'DXB',
            name: 'Dubai International Airport',
            city: 'Dubai',
            country: 'United Arab Emirates',
            coordinates: { x: 630, y: 230 },
            status: isDelivered ? 'completed' : 'completed',
            arrivalEstimate: 'July 29, 06:15 UTC',
            departureEstimate: 'July 29, 08:30 UTC',
            delayRisk: 'Low',
            weather: 'Sunny / Dry',
            temperature: '41°C',
            activityType: 'Fuel Stop & Cargo Sorting',
            details: 'Refueling completed successfully. High-priority medical and electronics cargo sorted and loaded onto connecting flight EK-432.'
          }
        ];
      }
      // US bound from Asia
      if ((origCode === 'SHA' || origCode === 'HKG' || origCode === 'SIN') && destCode === 'LAX') {
        return [
          {
            id: 'hub-nrt',
            code: 'NRT',
            name: 'Tokyo Narita International Airport',
            city: 'Tokyo',
            country: 'Japan',
            coordinates: { x: 870, y: 210 },
            status: isDelivered ? 'completed' : 'completed',
            arrivalEstimate: 'July 29, 11:30 UTC',
            departureEstimate: 'July 29, 13:00 UTC',
            delayRisk: 'Low',
            weather: 'Partly Cloudy',
            temperature: '26°C',
            activityType: 'Transshipment Hub',
            details: 'Pallet cargo transfer and customs transit clearance complete. Flight connection established.'
          }
        ];
      }
      // Fallback
      const midX = Math.round((origInfo.x + destInfo.x) / 2);
      const midY = Math.round((origInfo.y + destInfo.y) / 2 - 40);
      return [
        {
          id: 'hub-fallback-air',
          code: 'DXB',
          name: 'Dubai Cargo Gateway (DXB)',
          city: 'Dubai',
          country: 'United Arab Emirates',
          coordinates: { x: midX, y: midY },
          status: isDelivered ? 'completed' : 'completed',
          arrivalEstimate: 'July 29, 10:00 UTC',
          departureEstimate: 'July 29, 11:45 UTC',
          delayRisk: 'Low',
          weather: 'Clear Skylines',
          temperature: '38°C',
          activityType: 'Refuelling & Ground Handling',
          details: 'Routine ground handling and crew swap executed. Cargo hold security sweep normal.'
        }
      ];
    } else {
      // Ocean mode
      if ((origCode === 'SHA' || origCode === 'SIN' || origCode === 'HKG') && (destCode === 'RTM' || destCode === 'FRA')) {
        const hubs: RouteNode[] = [];
        
        // Singapore (PSA terminal)
        if (origCode === 'SHA' || origCode === 'HKG') {
          hubs.push({
            id: 'hub-sin-ocean',
            code: 'SIN',
            name: 'Port of Singapore (PSA Terminal)',
            city: 'Singapore',
            country: 'Singapore',
            coordinates: { x: 780, y: 340 },
            status: isDelivered ? 'completed' : 'completed',
            arrivalEstimate: 'August 06, 22:00 UTC',
            departureEstimate: 'August 08, 04:00 UTC',
            delayRisk: 'Low',
            weather: 'Tropical Showers',
            temperature: '31°C',
            activityType: 'Transshipment & Bunkering',
            details: 'Container crane operation completed. Fuel levels refilled for long-haul voyage. Stowage plan adjusted and approved.'
          });
        }

        // Suez Canal (Egypt)
        hubs.push({
          id: 'hub-suz-canal',
          code: 'SUZ',
          name: 'Suez Canal Transit Corridor',
          city: 'Port Said',
          country: 'Egypt',
          coordinates: { x: 570, y: 200 },
          status: isDelivered ? 'completed' : 'active',
          arrivalEstimate: 'August 18, 08:00 UTC',
          departureEstimate: 'August 19, 14:00 UTC',
          delayRisk: 'Medium',
          weather: 'Strong Winds / Sandy',
          temperature: '36°C',
          activityType: 'Canal Convoy Passage',
          details: 'Suez Canal Authority convoy pilot boarded. Sailing in southbound-northbound transit convoy #S-24.'
        });

        // Algeciras Port (Spain)
        hubs.push({
          id: 'hub-alg-port',
          code: 'ALG',
          name: 'Port of Algeciras',
          city: 'Algeciras',
          country: 'Spain',
          coordinates: { x: 470, y: 190 },
          status: isDelivered ? 'completed' : 'pending',
          arrivalEstimate: 'August 24, 11:00 UTC',
          departureEstimate: 'August 25, 05:00 UTC',
          delayRisk: 'Low',
          weather: 'Sunny / Gentle Breeze',
          temperature: '27°C',
          activityType: 'Customs Filing & Crew Change',
          details: 'Filing ENS (Entry Summary Declaration) with EU customs authorities. Scheduled crew shift change and mechanical inspection.'
        });

        return hubs;
      }

      // Default Ocean Fallback
      const midX1 = Math.round(origInfo.x + (destInfo.x - origInfo.x) * 0.33);
      const midY1 = Math.round(origInfo.y + (destInfo.y - origInfo.y) * 0.33 - 10);
      const midX2 = Math.round(origInfo.x + (destInfo.x - origInfo.x) * 0.66);
      const midY2 = Math.round(origInfo.y + (destInfo.y - origInfo.y) * 0.66 - 15);
      
      return [
        {
          id: 'hub-mid1',
          code: 'SGP',
          name: 'Singapore Port Gateway',
          city: 'Singapore',
          country: 'Singapore',
          coordinates: { x: midX1, y: midY1 },
          status: isDelivered ? 'completed' : 'completed',
          arrivalEstimate: 'August 06, 02:00 UTC',
          departureEstimate: 'August 07, 18:00 UTC',
          delayRisk: 'Low',
          weather: 'Humid / Light Rain',
          temperature: '29°C',
          activityType: 'Container Stacking',
          details: 'Container discharged from feeder and loaded onto mainline vessel.'
        },
        {
          id: 'hub-mid2',
          code: 'SUZ',
          name: 'Suez Canal Transit',
          city: 'Suez',
          country: 'Egypt',
          coordinates: { x: midX2, y: midY2 },
          status: isDelivered ? 'completed' : 'active',
          arrivalEstimate: 'August 18, 12:00 UTC',
          departureEstimate: 'August 19, 16:00 UTC',
          delayRisk: 'Medium',
          weather: 'Sunny',
          temperature: '34°C',
          activityType: 'Canal Transit',
          details: 'Entering Suez Canal convoy. Transit duration estimated at 12 hours.'
        }
      ];
    }
  };

  const isDelivered = currentStatus.toLowerCase().includes('delivered');

  const originNode: RouteNode = {
    id: 'origin',
    code: origInfo.code,
    name: origInfo.label,
    city: origInfo.city,
    country: origInfo.country,
    coordinates: { x: origInfo.x, y: origInfo.y },
    status: 'completed',
    isOrigin: true,
    delayRisk: 'Low',
    weather: 'Clear Skies',
    temperature: '24°C',
    activityType: 'Origin Cargo Departure',
    details: `Cargo loaded onto transit vessel/aircraft. Initial flight/voyage manifest approved by customs.`
  };

  const destinationNode: RouteNode = {
    id: 'destination',
    code: destInfo.code,
    name: destInfo.label,
    city: destInfo.city,
    country: destInfo.country,
    coordinates: { x: destInfo.x, y: destInfo.y },
    status: isDelivered ? 'completed' : 'pending',
    isDestination: true,
    delayRisk: 'Low',
    weather: 'Overcast',
    temperature: '18°C',
    activityType: 'Final Terminal Acceptance',
    details: `Scheduled destination port delivery and carrier release. Stage waiting for import customs filing.`
  };

  const hubs = getTransitHubs(origInfo.code, destInfo.code, mode);
  const allNodes: RouteNode[] = [originNode, ...hubs, destinationNode];

  // Auto-detect currently active node/hub
  const defaultActiveNode = allNodes.find(n => n.status === 'active') || allNodes.find(n => n.id === 'origin') || allNodes[0];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(defaultActiveNode.id);

  const selectedNode = allNodes.find(n => n.id === selectedNodeId) || defaultActiveNode;

  // Live weather & sea state overlays states
  const [showWeatherLayer, setShowWeatherLayer] = useState<boolean>(true);
  const [hoveredWeatherIndex, setHoveredWeatherIndex] = useState<number | null>(null);
  const [selectedWeatherIndex, setSelectedWeatherIndex] = useState<number | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'hubs' | 'weather'>('hubs');

  // Generate deterministic segment weather conditions to avoid re-render fluctuations
  const segmentWeathers = React.useMemo(() => {
    return allNodes.slice(0, -1).map((node, index) => {
      // Deterministic generation based on index and code
      const seed = (node.code.charCodeAt(0) + index) % 4;
      
      if (mode === 'air') {
        const types: Array<{
          type: 'storm' | 'wind' | 'clear' | 'turbulence';
          title: string;
          intensity: 'Low' | 'Medium' | 'High';
          overlayColor: string;
          description: string;
          windSpeed: string;
          turbulenceRisk: 'Smooth' | 'Light' | 'Severe';
        }> = [
          {
            type: 'storm',
            title: 'Severe Convective Cell',
            intensity: 'High',
            overlayColor: 'rgba(239, 68, 68, 0.25)',
            description: 'Intense thunderstorm activity with lightning and severe updrafts. Advising altitude change.',
            windSpeed: '55 kts gusts',
            turbulenceRisk: 'Severe'
          },
          {
            type: 'wind',
            title: 'Jet Stream Shear Zone',
            intensity: 'Medium',
            overlayColor: 'rgba(245, 158, 11, 0.2)',
            description: 'Strong high-altitude jet stream causing light to moderate wind shear.',
            windSpeed: '95 kts tailwind',
            turbulenceRisk: 'Light'
          },
          {
            type: 'turbulence',
            title: 'Clear Air Turbulence (CAT)',
            intensity: 'Medium',
            overlayColor: 'rgba(99, 102, 241, 0.18)',
            description: 'Non-convective mechanical turbulence detected between FL340 and FL380.',
            windSpeed: '25 kts',
            turbulenceRisk: 'Light'
          },
          {
            type: 'clear',
            title: 'Optimal Flight Path',
            intensity: 'Low',
            overlayColor: 'rgba(16, 185, 129, 0.1)',
            description: 'Favorable winds, clear visibility, and smooth air across the current waypoint leg.',
            windSpeed: '12 kts headwind',
            turbulenceRisk: 'Smooth'
          }
        ];
        return types[seed];
      } else {
        const types: Array<{
          type: 'storm' | 'wind' | 'waves' | 'clear';
          title: string;
          intensity: 'Low' | 'Medium' | 'High';
          overlayColor: string;
          description: string;
          waveHeight: string;
          windSpeed: string;
          seaState: string;
        }> = [
          {
            type: 'storm',
            title: 'Heavy Maritime Gale Storm',
            intensity: 'High',
            overlayColor: 'rgba(239, 68, 68, 0.25)',
            description: 'Significant low-pressure system bringing severe gale force winds and massive swells.',
            waveHeight: '6.5 meters',
            windSpeed: '48 kts',
            seaState: 'Rough / Very High'
          },
          {
            type: 'waves',
            title: 'Active Ocean Swell Front',
            intensity: 'Medium',
            overlayColor: 'rgba(245, 158, 11, 0.2)',
            description: 'Long-period swells migrating from southern storm cells. Vessels maintaining reduced speed.',
            waveHeight: '3.8 meters',
            windSpeed: '22 kts',
            seaState: 'Moderate Swells'
          },
          {
            type: 'wind',
            title: 'Strong Trade Wind Corridor',
            intensity: 'Medium',
            overlayColor: 'rgba(99, 102, 241, 0.18)',
            description: 'Persistent coastal trade winds. Normal shipping lane operations with mild drift.',
            waveHeight: '2.1 meters',
            windSpeed: '30 kts',
            seaState: 'Choppy'
          },
          {
            type: 'clear',
            title: 'Calm Sea State Corridor',
            intensity: 'Low',
            overlayColor: 'rgba(16, 185, 129, 0.1)',
            description: 'Calm waters with minimal wave actions. Optimal fuel efficiency cruising speed.',
            waveHeight: '0.8 meters',
            windSpeed: '8 kts',
            seaState: 'Smooth / Calm'
          }
        ];
        return types[seed];
      }
    });
  }, [allNodes, mode]);

  // Let's find if there is an active leg in progress.
  // The active leg goes from the node immediately preceding the 'active' node to the 'active' node itself.
  const activeNodeIndex = allNodes.findIndex(n => n.status === 'active');
  const activeLegExists = activeNodeIndex > 0;

  // Calculate live vessel position along the active leg or current progress
  let vehicleCoordinates = { x: 0, y: 0 };
  let activeLegStart = { x: 0, y: 0 };
  let activeLegEnd = { x: 0, y: 0 };
  let activeMidPoint = { x: 0, y: 0 };

  if (activeLegExists) {
    activeLegStart = allNodes[activeNodeIndex - 1].coordinates;
    activeLegEnd = allNodes[activeNodeIndex].coordinates;
    activeMidPoint = {
      x: (activeLegStart.x + activeLegEnd.x) / 2,
      y: Math.min(activeLegStart.y, activeLegEnd.y) - 30
    };
    
    // Position vessel exactly 60% of the way along the quadratic bezier curve
    const t = 0.60;
    vehicleCoordinates.x = (1 - t) * (1 - t) * activeLegStart.x + 2 * (1 - t) * t * activeMidPoint.x + t * t * activeLegEnd.x;
    vehicleCoordinates.y = (1 - t) * (1 - t) * activeLegStart.y + 2 * (1 - t) * t * activeMidPoint.y + t * t * activeLegEnd.y;
  } else if (isDelivered) {
    // Resting at destination
    vehicleCoordinates = destinationNode.coordinates;
  } else {
    // Midpoint of entire route as backup
    const t = 0.5;
    const start = originNode.coordinates;
    const end = destinationNode.coordinates;
    const mid = { x: (start.x + end.x) / 2, y: Math.min(start.y, end.y) - 50 };
    vehicleCoordinates.x = (1 - t) * (1 - t) * start.x + 2 * (1 - t) * t * mid.x + t * t * end.x;
    vehicleCoordinates.y = (1 - t) * (1 - t) * start.y + 2 * (1 - t) * t * mid.y + t * t * end.y;
  }

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 md:p-6 shadow-2xl relative overflow-hidden space-y-6">
      {/* Background Grid Accent */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-35 pointer-events-none" />
      
      {/* Top Banner HUD */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Compass className="w-5 h-5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
            <h3 className="text-base font-extrabold text-white uppercase tracking-wider">
              Geospatial Multi-Stop Radar Telemetry
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Real-time multi-stop transshipment routing for <strong className="text-cyan-400 font-mono font-bold">{flightOrVessel}</strong> ({carrierName})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setShowWeatherLayer(!showWeatherLayer);
              if (!showWeatherLayer) {
                setSidebarTab('weather');
                setSelectedWeatherIndex(0);
              }
            }}
            className={`flex items-center gap-2 text-[10px] font-extrabold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              showWeatherLayer 
                ? 'bg-cyan-950/80 text-cyan-400 border-cyan-800 hover:bg-cyan-900/40' 
                : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300 hover:border-slate-700'
            }`}
          >
            <CloudSun className={`w-3.5 h-3.5 ${showWeatherLayer ? 'animate-bounce' : ''}`} />
            <span>WEATHER INTEL {showWeatherLayer ? 'ACTIVE' : 'MUTED'}</span>
          </button>

          <div className="flex items-center gap-2 text-[10px] font-bold bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-300 font-mono uppercase">EDI GPS VERIFIED</span>
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* SVG Map Container (8 cols) */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className={`relative w-full h-[400px] rounded-xl border border-slate-800/80 overflow-hidden shadow-inner flex items-center justify-center transition-colors ${
            mapLayer === 'satellite' ? 'bg-slate-950' : 
            mapLayer === 'terrain' ? 'bg-[#1e293b]/80' : 
            'bg-slate-900/60'
          }`}>
            <svg viewBox="0 0 1000 480" className="w-full h-full object-cover">
              {/* Stylized Continents Representation */}
              <g className={`transition-opacity ${
                mapLayer === 'satellite' ? 'text-slate-800/40 opacity-20' : 
                mapLayer === 'terrain' ? 'text-emerald-900/30 opacity-40' : 
                'text-slate-800/70 opacity-30'
              }`} fill="currentColor">
                {/* North America */}
                <path d="M110,120 Q170,100 230,140 Q270,180 210,240 Q140,280 90,220 Z" />
                {/* Europe */}
                <path d="M440,110 Q510,90 550,140 Q490,180 430,150 Z" />
                {/* Africa */}
                <path d="M420,180 Q500,200 520,280 Q480,360 410,320 Q370,240 420,180 Z" />
                {/* Asia */}
                <path d="M590,100 Q770,80 870,180 Q790,320 610,280 Q570,200 590,100 Z" />
                {/* Australia */}
                <path d="M770,360 Q870,350 850,440 Q750,450 770,360 Z" />
                {/* South America */}
                <path d="M200,280 Q250,300 260,370 Q210,440 170,400 Z" />
              </g>

              {/* Meridian & Latitudinal Grid lines */}
              <g stroke="#334155" strokeWidth="0.5" strokeDasharray="5 5" opacity="0.3">
                <line x1="0" y1="240" x2="1000" y2="240" />
                <line x1="250" y1="0" x2="250" y2="480" />
                <line x1="500" y1="0" x2="500" y2="480" />
                <line x1="750" y1="0" x2="750" y2="480" />
              </g>

              {/* DRAW SEGMENTS of Multi-Stop Route */}
              {allNodes.map((node, index) => {
                if (index === allNodes.length - 1) return null;
                const nextNode = allNodes[index + 1];
                const ptA = node.coordinates;
                const ptB = nextNode.coordinates;
                const midSegmentX = (ptA.x + ptB.x) / 2;
                const midSegmentY = Math.min(ptA.y, ptB.y) - 30;

                // Color leg based on status flow
                let strokeColor = '#475569'; // Slate for pending
                let strokeDash = '6 6';
                let strokeW = '2.5';
                let glowEffect = false;

                if (node.status === 'completed' && nextNode.status === 'completed') {
                  strokeColor = '#06b6d4'; // Cyan for completed
                  strokeDash = '0'; // Solid
                  strokeW = '3';
                } else if (nextNode.status === 'active') {
                  strokeColor = '#10b981'; // Emerald for active leg
                  strokeDash = '5 4';
                  strokeW = '3.5';
                  glowEffect = true;
                }

                return (
                  <g key={`leg-${index}`}>
                    {glowEffect && (
                      <path
                        d={`M ${ptA.x} ${ptA.y} Q ${midSegmentX} ${midSegmentY} ${ptB.x} ${ptB.y}`}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="8"
                        opacity="0.15"
                        strokeLinecap="round"
                      />
                    )}
                    <path
                      d={`M ${ptA.x} ${ptA.y} Q ${midSegmentX} ${midSegmentY} ${ptB.x} ${ptB.y}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      strokeDasharray={strokeDash}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* DRAW LIVE WEATHER AND SEA STATE OVERLAYS */}
              {showWeatherLayer && allNodes.map((node, index) => {
                if (index === allNodes.length - 1) return null;
                const nextNode = allNodes[index + 1];
                const ptA = node.coordinates;
                const ptB = nextNode.coordinates;
                const midSegmentX = (ptA.x + ptB.x) / 2;
                const midSegmentY = Math.min(ptA.y, ptB.y) - 30;

                const legMidX = 0.25 * ptA.x + 0.5 * midSegmentX + 0.25 * ptB.x;
                const legMidY = 0.25 * ptA.y + 0.5 * midSegmentY + 0.25 * ptB.y;

                const segWeather = segmentWeathers[index];
                if (!segWeather) return null;

                const isHighlighted = hoveredWeatherIndex === index || selectedWeatherIndex === index;

                return (
                  <g key={`weather-zone-${index}`}>
                    {/* Visual Overlay Boundaries */}
                    {segWeather.intensity === 'High' && (
                      <g>
                        <circle 
                          cx={legMidX} 
                          cy={legMidY} 
                          r="35" 
                          fill="none" 
                          stroke="#ef4444" 
                          strokeWidth="1.5" 
                          strokeDasharray="4 4" 
                          opacity="0.4" 
                          className="animate-spin" 
                          style={{ transformOrigin: `${legMidX}px ${legMidY}px`, animationDuration: '24s' }} 
                        />
                        <circle 
                          cx={legMidX} 
                          cy={legMidY} 
                          r="22" 
                          fill="rgba(239, 68, 68, 0.12)" 
                          stroke="rgba(239, 68, 68, 0.3)" 
                          strokeWidth="1" 
                          className="animate-pulse"
                        />
                      </g>
                    )}

                    {segWeather.intensity === 'Medium' && (
                      <g>
                        {segWeather.type === 'wind' || segWeather.type === 'turbulence' ? (
                          <ellipse 
                            cx={legMidX} 
                            cy={legMidY} 
                            rx="30" 
                            ry="14" 
                            fill="rgba(245, 158, 11, 0.08)" 
                            stroke="rgba(245, 158, 11, 0.3)" 
                            strokeWidth="1" 
                            strokeDasharray="5 3"
                            style={{ transform: `rotate(-15deg)`, transformOrigin: `${legMidX}px ${legMidY}px` }}
                          />
                        ) : (
                          <circle 
                            cx={legMidX} 
                            cy={legMidY} 
                            r="20" 
                            fill="rgba(99, 102, 241, 0.08)" 
                            stroke="rgba(99, 102, 241, 0.3)" 
                            strokeWidth="1" 
                          />
                        )}
                      </g>
                    )}

                    {segWeather.intensity === 'Low' && (
                      <circle 
                        cx={legMidX} 
                        cy={legMidY} 
                        r="14" 
                        fill="rgba(16, 185, 129, 0.04)" 
                        stroke="rgba(16, 185, 129, 0.15)" 
                        strokeWidth="0.5" 
                      />
                    )}

                    {/* Interactive Clickable Weather Trigger */}
                    <g
                      className="cursor-pointer group/weather"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedWeatherIndex(selectedWeatherIndex === index ? null : index);
                        setSidebarTab('weather');
                      }}
                      onMouseEnter={() => setHoveredWeatherIndex(index)}
                      onMouseLeave={() => setHoveredWeatherIndex(null)}
                    >
                      {/* Interactive Target Circle */}
                      <circle 
                        cx={legMidX} 
                        cy={legMidY} 
                        r="14" 
                        fill="#0f172a" 
                        stroke={isHighlighted ? '#22d3ee' : segWeather.intensity === 'High' ? '#ef4444' : segWeather.intensity === 'Medium' ? '#f59e0b' : '#10b981'} 
                        strokeWidth={isHighlighted ? '2.5' : '1.5'} 
                        className="transition-all duration-300 shadow-md"
                      />

                      {/* Icon overlay inside target circle */}
                      <foreignObject
                        x={legMidX - 7}
                        y={legMidY - 7}
                        width="14"
                        height="14"
                        className="pointer-events-none"
                      >
                        <div className="flex items-center justify-center w-full h-full text-white">
                          {segWeather.type === 'storm' && <CloudLightning className="w-3.5 h-3.5 text-rose-400" />}
                          {segWeather.type === 'wind' && <Wind className="w-3.5 h-3.5 text-amber-400" />}
                          {segWeather.type === 'waves' && <Waves className="w-3.5 h-3.5 text-indigo-400" />}
                          {segWeather.type === 'turbulence' && <Activity className="w-3.5 h-3.5 text-indigo-400" />}
                          {segWeather.type === 'clear' && <Sun className="w-3.5 h-3.5 text-emerald-400 animate-spin" style={{ animationDuration: '12s' }} />}
                        </div>
                      </foreignObject>

                      {/* Floating Indicator Title text */}
                      <text
                        x={legMidX}
                        y={legMidY + 22}
                        textAnchor="middle"
                        fill={isHighlighted ? '#22d3ee' : '#94a3b8'}
                        fontSize="8"
                        fontWeight="black"
                        fontFamily="monospace"
                        className="pointer-events-none select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] opacity-60 group-hover/weather:opacity-100 transition-opacity"
                      >
                        {segWeather.type === 'storm' && '⚠️ STORM'}
                        {segWeather.type === 'wind' && '💨 WIND'}
                        {segWeather.type === 'waves' && '🌊 SWELLS'}
                        {segWeather.type === 'turbulence' && '⚡ TURB'}
                        {segWeather.type === 'clear' && '☀️ CALM'}
                      </text>
                    </g>

                    {/* Popover Card inside SVG viewport (aligned above the node) */}
                    {isHighlighted && (
                      <g style={{ pointerEvents: 'none' }}>
                        <foreignObject
                          x={legMidX - 90}
                          y={legMidY - 110}
                          width="180"
                          height="95"
                          className="z-50"
                        >
                          <div className="bg-slate-950/95 border border-slate-800 rounded-lg p-2.5 shadow-2xl text-[10px] space-y-1 backdrop-blur-md">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                              <span className="font-extrabold text-cyan-400 uppercase truncate max-w-[110px]">
                                {segWeather.title}
                              </span>
                              <span className={`px-1.5 py-0.2 rounded-[3px] text-[8px] font-black uppercase ${
                                segWeather.intensity === 'High' 
                                  ? 'bg-rose-950/85 text-rose-400 border border-rose-900/60' 
                                  : segWeather.intensity === 'Medium' 
                                    ? 'bg-amber-950/85 text-amber-400 border border-amber-900/60' 
                                    : 'bg-emerald-950/85 text-emerald-400 border border-emerald-900/60'
                              }`}>
                                {segWeather.intensity} RISK
                              </span>
                            </div>
                            <p className="text-[9px] text-slate-300 leading-normal line-clamp-2">
                              {segWeather.description}
                            </p>
                            <div className="flex justify-between items-center text-[8px] text-slate-400 pt-1 border-t border-slate-900">
                              <span>Wind: <strong className="text-slate-200">{segWeather.windSpeed}</strong></span>
                              {mode === 'ocean' && 'waveHeight' in segWeather && (
                                <span>Swells: <strong className="text-slate-200">{(segWeather as any).waveHeight}</strong></span>
                              )}
                              {mode === 'air' && 'turbulenceRisk' in segWeather && (
                                <span>Turb: <strong className="text-slate-200">{(segWeather as any).turbulenceRisk}</strong></span>
                              )}
                            </div>
                          </div>
                        </foreignObject>
                        {/* Triangle arrow for the bubble speech effect */}
                        <polygon
                          points={`${legMidX - 5},${legMidY - 15} ${legMidX + 5},${legMidY - 15} ${legMidX},${legMidY - 10}`}
                          fill="#020617"
                          stroke="#1e293b"
                          strokeWidth="1"
                        />
                      </g>
                    )}
                  </g>
                );
              })}

              {/* DRAW INTERACTIVE MAP NODES (Clickable) */}
              {allNodes.map((node, idx) => {
                const isSelected = selectedNodeId === node.id;
                let color = '#475569'; // Pending: slate
                let r = 7;

                if (node.isOrigin) {
                  color = '#06b6d4'; // Origin: Cyan
                  r = 8;
                } else if (node.isDestination) {
                  color = isDelivered ? '#06b6d4' : '#6366f1'; // Dest: Indigo
                  r = 8;
                } else if (node.status === 'completed') {
                  color = '#0ea5e9'; // Completed Hub: Sky
                  r = 7;
                } else if (node.status === 'active') {
                  color = '#10b981'; // Active Hub: Emerald
                  r = 7.5;
                }

                return (
                  <g 
                    key={node.id} 
                    transform={`translate(${node.coordinates.x}, ${node.coordinates.y})`}
                    className="cursor-pointer group"
                    onClick={() => setSelectedNodeId(node.id)}
                  >
                    {/* Ring highlight on hover or select */}
                    <circle 
                      r={r + 8} 
                      fill="transparent" 
                      stroke={isSelected ? '#22d3ee' : color} 
                      strokeWidth="1.5" 
                      className={`transition-all duration-300 ${isSelected ? 'opacity-100 scale-110' : 'opacity-0 group-hover:opacity-40'}`} 
                    />
                    
                    {/* Pulsing glow ring for active hub on map */}
                    {node.status === 'active' && (
                      <circle r={r + 12} fill={color} opacity="0.15" className="animate-ping" />
                    )}

                    {/* Core node shape */}
                    {node.isOrigin || node.isDestination ? (
                      <rect 
                        x={-r} 
                        y={-r} 
                        width={r * 2} 
                        height={r * 2} 
                        rx="2"
                        fill={color} 
                        stroke="#ffffff" 
                        strokeWidth="2" 
                      />
                    ) : (
                      <circle 
                        r={r} 
                        fill={color} 
                        stroke="#ffffff" 
                        strokeWidth="2" 
                      />
                    )}

                    {/* Stop index indicator badge inside circle */}
                    {!node.isOrigin && !node.isDestination && (
                      <text 
                        y="3.5" 
                        textAnchor="middle" 
                        fill="#ffffff" 
                        fontSize="9" 
                        fontWeight="black" 
                        fontFamily="sans-serif"
                      >
                        {idx}
                      </text>
                    )}

                    {/* Text Label on map */}
                    <text 
                      x="0" 
                      y={node.coordinates.y < 150 ? "26" : "-20"} 
                      textAnchor="middle" 
                      fill={isSelected ? '#ffffff' : '#94a3b8'} 
                      fontSize="10" 
                      fontFamily="monospace" 
                      fontWeight="bold"
                      className="transition-colors pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                    >
                      {node.code}
                    </text>
                  </g>
                );
              })}

              {/* DYNAMIC VEHICLE MARKER ON GEODESIC PATH */}
              <g transform={`translate(${vehicleCoordinates.x}, ${vehicleCoordinates.y})`} className="transition-all duration-500">
                <circle r="18" fill="#22d3ee" opacity="0.2" className="animate-pulse" />
                <circle r="8" fill="#0891b2" stroke="#ffffff" strokeWidth="2" />
                
                {/* Little floating text pointing out cargo */}
                <foreignObject x="-40" y="-35" width="80" height="24">
                  <div className="bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-500/40 text-[8px] font-mono text-center font-bold tracking-tight shadow-lg uppercase whitespace-nowrap truncate">
                    {mode === 'air' ? '✈️ ' : '🚢 '} {flightOrVessel.split(' ')[0]}
                  </div>
                </foreignObject>
              </g>
            </svg>

            {/* Float HUD coordinate indicator */}
            <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400">
              POS CODE: {selectedNode.code} ({selectedNode.coordinates.x}°E, {selectedNode.coordinates.y}°N)
            </div>
          </div>

          {/* Interactive Hub Stepper Timeline */}
          <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/60 flex items-center justify-between gap-2 overflow-x-auto">
            {allNodes.map((node, index) => {
              const isSelected = selectedNodeId === node.id;
              const isCompleted = node.status === 'completed';
              const isActive = node.status === 'active';

              return (
                <React.Fragment key={node.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`flex flex-col items-center gap-1.5 shrink-0 transition-all cursor-pointer focus:outline-none ${
                      isSelected ? 'scale-105' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-lg shadow-cyan-500/10'
                        : isActive
                          ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/60 animate-pulse'
                          : isCompleted
                            ? 'bg-slate-800 text-slate-300 border-cyan-500/40'
                            : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}>
                      {node.isOrigin ? 'Start' : node.isDestination ? 'End' : index}
                    </div>
                    <div className="text-center">
                      <span className={`block text-[10px] font-extrabold ${isSelected ? 'text-cyan-400' : 'text-slate-300'}`}>
                        {node.code}
                      </span>
                      <span className="block text-[8px] text-slate-500 uppercase tracking-tight">
                        {node.isOrigin ? 'Origin' : node.isDestination ? 'Dest' : `Hub ${index}`}
                      </span>
                    </div>
                  </button>

                  {index < allNodes.length - 1 && (
                    <div className="flex-1 min-w-[20px] h-0.5 border-t border-dashed border-slate-800" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Cargo / Hub Intelligence Panel (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-xl p-5 space-y-4 flex flex-col justify-between shadow-lg">
          <div className="space-y-4">
            
            {/* Sidebar Tabs */}
            <div className="flex border-b border-slate-800 pb-1 gap-2">
              <button
                type="button"
                onClick={() => setSidebarTab('hubs')}
                className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${
                  sidebarTab === 'hubs'
                    ? 'border-cyan-500 text-white font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-300 font-medium'
                }`}
              >
                Hub Telemetry
              </button>
              <button
                type="button"
                onClick={() => {
                  setSidebarTab('weather');
                  if (selectedWeatherIndex === null) setSelectedWeatherIndex(0);
                }}
                className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'weather'
                    ? 'border-cyan-500 text-white font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-300 font-medium'
                }`}
              >
                <CloudSun className="w-3.5 h-3.5" />
                Weather Intel
                {showWeatherLayer && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                )}
              </button>
            </div>

            {sidebarTab === 'hubs' ? (
              // HUB TELEMETRY VIEW
              <div className="space-y-4">
                {/* Panel Title Info */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    Hub Inspector
                  </span>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                    selectedNode.status === 'completed'
                      ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/60'
                      : selectedNode.status === 'active'
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 animate-pulse'
                        : 'bg-slate-850 text-slate-500 border border-slate-800'
                  }`}>
                    {selectedNode.status}
                  </span>
                </div>

                {/* Name and Geographics */}
                <div className="space-y-1">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-extrabold text-white text-sm leading-tight">
                        {selectedNode.name}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {selectedNode.city}, {selectedNode.country}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Environmental Weather HUD */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-slate-950/80 border border-slate-800/60 p-2.5 rounded-lg flex items-center gap-2">
                    <CloudSun className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <span className="block text-[8px] font-bold text-slate-500 uppercase">Weather</span>
                      <span className="text-[10px] font-semibold text-slate-200 block truncate">{selectedNode.weather}</span>
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800/60 p-2.5 rounded-lg flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-rose-400 shrink-0" />
                    <div>
                      <span className="block text-[8px] font-bold text-slate-500 uppercase">Temp</span>
                      <span className="text-[10px] font-semibold text-slate-200 block">{selectedNode.temperature}</span>
                    </div>
                  </div>
                </div>

                {/* Operational Activities */}
                <div className="bg-slate-950/60 rounded-lg p-3 border border-slate-800/60 space-y-1.5">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Operational Activity</span>
                  </div>
                  <p className="text-[11px] font-extrabold text-white">
                    {selectedNode.activityType}
                  </p>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                    {selectedNode.details}
                  </p>
                </div>

                {/* Scheduling Info */}
                <div className="space-y-2">
                  <span className="text-[9px] font-bold uppercase text-slate-500 tracking-wider block">Timestamps & Arrival Logs</span>
                  
                  <div className="space-y-1.5 text-xs">
                    {selectedNode.arrivalEstimate && (
                      <div className="flex items-center justify-between bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                        <span className="text-[10px] text-slate-400 font-semibold">ETA / Arrival:</span>
                        <span className="font-mono text-[10px] font-bold text-slate-200">{selectedNode.arrivalEstimate}</span>
                      </div>
                    )}
                    {selectedNode.departureEstimate && (
                      <div className="flex items-center justify-between bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                        <span className="text-[10px] text-slate-400 font-semibold">ETD / Departure:</span>
                        <span className="font-mono text-[10px] font-bold text-slate-200">{selectedNode.departureEstimate}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // WEATHER & SEASTATE OVERLAY DETAIL VIEW
              <div className="space-y-4">
                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Route Weather Segments
                </span>

                {/* Vertical Segment List Selector */}
                <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                  {segmentWeathers.map((sw, index) => {
                    const isSel = selectedWeatherIndex === index;
                    const fromCode = allNodes[index].code;
                    const toCode = allNodes[index + 1].code;
                    
                    return (
                      <button
                        key={`sw-item-${index}`}
                        type="button"
                        onClick={() => setSelectedWeatherIndex(index)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                          isSel
                            ? 'bg-cyan-950/40 border-cyan-500/70 text-white shadow-sm'
                            : 'bg-slate-950/20 border-slate-800/80 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <div className="space-y-0.5 truncate max-w-[150px]">
                          <div className="flex items-center gap-1 text-[9px] font-black font-mono text-slate-400 uppercase">
                            <span>{fromCode}</span>
                            <ArrowRight className="w-2.5 h-2.5 text-cyan-500" />
                            <span>{toCode}</span>
                          </div>
                          <span className="text-[11px] font-extrabold block truncate leading-tight">
                            {sw.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                            sw.intensity === 'High' 
                              ? 'bg-rose-950/60 text-rose-400 border border-rose-900/40' 
                              : sw.intensity === 'Medium' 
                                ? 'bg-amber-950/60 text-amber-400 border border-amber-900/40' 
                                : 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/40'
                          }`}>
                            {sw.intensity}
                          </span>
                          <span className="p-1 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-center">
                            {sw.type === 'storm' && <CloudLightning className="w-3.5 h-3.5 text-rose-400" />}
                            {sw.type === 'wind' && <Wind className="w-3.5 h-3.5 text-amber-400" />}
                            {sw.type === 'waves' && <Waves className="w-3.5 h-3.5 text-indigo-400" />}
                            {sw.type === 'turbulence' && <Activity className="w-3.5 h-3.5 text-indigo-400" />}
                            {sw.type === 'clear' && <Sun className="w-3.5 h-3.5 text-emerald-400" />}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Weather details container */}
                {selectedWeatherIndex !== null && segmentWeathers[selectedWeatherIndex] && (() => {
                  const sw = segmentWeathers[selectedWeatherIndex];
                  const fromCode = allNodes[selectedWeatherIndex].code;
                  const toCode = allNodes[selectedWeatherIndex + 1].code;

                  return (
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-2 shadow-inner">
                      <div className="flex justify-between items-start border-b border-slate-900 pb-1.5">
                        <div className="truncate max-w-[150px]">
                          <span className="block text-[8px] font-black text-cyan-400 uppercase font-mono tracking-wider">
                            SEGMENT {selectedWeatherIndex + 1} INTEL
                          </span>
                          <h5 className="font-extrabold text-white text-xs mt-0.5 leading-tight truncate">
                            {sw.title}
                          </h5>
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono font-black shrink-0">{fromCode} → {toCode}</span>
                      </div>

                      <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                        {sw.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                        <div className="bg-slate-900/60 border border-slate-800/80 p-2 rounded-lg">
                          <span className="block text-[8px] font-bold text-slate-500 uppercase">Wind Velocity</span>
                          <span className="font-extrabold text-slate-200 mt-0.5 block">{sw.windSpeed}</span>
                        </div>

                        {mode === 'ocean' && 'waveHeight' in sw && (
                          <div className="bg-slate-900/60 border border-slate-800/80 p-2 rounded-lg">
                            <span className="block text-[8px] font-bold text-slate-500 uppercase">Sea Wave State</span>
                            <span className="font-extrabold text-slate-200 mt-0.5 block">{(sw as any).waveHeight} Swells</span>
                          </div>
                        )}

                        {mode === 'ocean' && 'seaState' in sw && (
                          <div className="bg-slate-900/60 border border-slate-800/80 p-2 rounded-lg col-span-2">
                            <span className="block text-[8px] font-bold text-slate-500 uppercase">Marine Classification</span>
                            <span className="font-extrabold text-slate-200 mt-0.5 block">{(sw as any).seaState}</span>
                          </div>
                        )}

                        {mode === 'air' && 'turbulenceRisk' in sw && (
                          <div className="bg-slate-900/60 border border-slate-800/80 p-2 rounded-lg">
                            <span className="block text-[8px] font-bold text-slate-500 uppercase">Turbulence Risk</span>
                            <span className="font-extrabold text-slate-200 mt-0.5 block">{(sw as any).turbulenceRisk}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Delay Risk Flag */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1">
              <AlertTriangle className={`w-3.5 h-3.5 ${
                sidebarTab === 'hubs'
                  ? (selectedNode.delayRisk === 'High' ? 'text-rose-500' : selectedNode.delayRisk === 'Medium' ? 'text-amber-500' : 'text-emerald-500')
                  : (selectedWeatherIndex !== null && segmentWeathers[selectedWeatherIndex]?.intensity === 'High' ? 'text-rose-500' : selectedWeatherIndex !== null && segmentWeathers[selectedWeatherIndex]?.intensity === 'Medium' ? 'text-amber-500' : 'text-emerald-500')
              }`} />
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                {sidebarTab === 'hubs' ? 'Transit Delay Risk' : 'Weather Hazard Risk'}
              </span>
            </div>
            {sidebarTab === 'hubs' ? (
              <span className={`px-2 py-0.5 rounded font-black text-[9px] uppercase ${
                selectedNode.delayRisk === 'High'
                  ? 'bg-rose-950/80 text-rose-400 border border-rose-800'
                  : selectedNode.delayRisk === 'Medium'
                    ? 'bg-amber-950/80 text-amber-400 border border-amber-800'
                    : 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
              }`}>
                {selectedNode.delayRisk} Risk
              </span>
            ) : (
              <span className={`px-2 py-0.5 rounded font-black text-[9px] uppercase ${
                selectedWeatherIndex !== null && segmentWeathers[selectedWeatherIndex]?.intensity === 'High'
                  ? 'bg-rose-950/80 text-rose-400 border border-rose-800'
                  : selectedWeatherIndex !== null && segmentWeathers[selectedWeatherIndex]?.intensity === 'Medium'
                    ? 'bg-amber-950/80 text-amber-400 border border-amber-800'
                    : 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
              }`}>
                {selectedWeatherIndex !== null ? `${segmentWeathers[selectedWeatherIndex]?.intensity} Risk` : 'Low Risk'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
