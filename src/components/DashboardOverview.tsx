import React, { useState, useEffect } from 'react';
import { Plane, Ship, Search, TrendingUp, ShieldCheck, Clock, ArrowUpRight, Zap, Globe, Package, CheckCircle2, AlertTriangle, Bookmark, X } from 'lucide-react';
import { EBooking, AuditLogEntry, ToastNotification } from '../types';
import { useLanguage } from '../lib/LanguageContext';
import { APIHealthMonitor } from './APIHealthMonitor';
import { ResourceAllocation } from './ResourceAllocation';
import { WorkflowBuilder } from './WorkflowBuilder';
import { RecentActivityPanel } from './RecentActivityPanel';

interface DashboardOverviewProps {
  setActiveTab: (tab: string) => void;
  bookings: EBooking[];
  addNotification: (notif: ToastNotification) => void;
  auditLogs: AuditLogEntry[];
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ setActiveTab, bookings, addNotification, auditLogs }) => {
  const { t } = useLanguage();
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('dashboard-bookmarks');
    if (saved) setBookmarks(JSON.parse(saved));
  }, []);

  const toggleBookmark = (id: string) => {
    const newBookmarks = bookmarks.includes(id) 
      ? bookmarks.filter(b => b !== id) 
      : [...bookmarks, id];
    setBookmarks(newBookmarks);
    localStorage.setItem('dashboard-bookmarks', JSON.stringify(newBookmarks));
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-8 md:p-12 shadow-xl border border-slate-800">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10 pointer-events-none">
          <Plane className="w-96 h-96 text-cyan-400 transform -rotate-45" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 px-3 py-1 rounded-full text-xs font-semibold mb-4">
            <Zap className="w-3.5 h-3.5" />
            <span>{t('instantPlatform')}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
            {t('heroHeading')}
          </h1>
          <p className="text-slate-300 text-base md:text-lg mb-8 leading-relaxed">
            {t('heroSub')}
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setActiveTab('search')}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-lg transition-all flex items-center space-x-2 text-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{t('searchRatesBtn')}</span>
            </button>
            <button
              onClick={() => setActiveTab('ai-advisor')}
              className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-6 py-3.5 rounded-xl border border-slate-700 transition-all flex items-center space-x-2 text-sm cursor-pointer"
            >
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>{t('askAiAdvisorBtn')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bookmarks */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center">
            <Bookmark className="w-4 h-4 mr-2 text-cyan-500" /> Quick Bookmarks
        </h3>
        <div className="flex gap-2">
            {bookmarks.length === 0 && <span className="text-sm text-slate-400">No bookmarks yet. Pin shipments/docs to see them here.</span>}
            {bookmarks.map(b => (
                <div key={b} className="flex items-center gap-2 px-3 py-1 bg-cyan-50 text-cyan-700 text-xs font-semibold rounded-full">
                    {b}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => toggleBookmark(b)} />
                </div>
            ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        <APIHealthMonitor />
        <ResourceAllocation bookings={bookings} addNotification={addNotification} />
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between col-span-2 lg:col-span-1">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{t('activeShipments')}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{bookings.length} {t('activeShipments')}</h3>
            <span className="text-xs text-emerald-600 font-medium flex items-center mt-1">
              <CheckCircle2 className="w-3 h-3 mr-1" /> {t('allVerified')}
            </span>
          </div>
          <div className="w-12 h-12 bg-cyan-50 text-cyan-600 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{t('connectedCarriers')}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{t('airlinesAndLines')}</h3>
            <span className="text-xs text-blue-600 font-medium flex items-center mt-1">
              <Globe className="w-3 h-3 mr-1" /> Emirates, Maersk, Qatar...
            </span>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Plane className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">TAC Air Index (SIN-FRA)</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">$4.50 <span className="text-xs font-normal text-slate-500">/kg</span></h3>
            <span className="text-xs text-emerald-600 font-medium flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" /> +2.4% {t('thisWeek')}
            </span>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{t('bookingSpeed')}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">&lt; 30 Seconds</h3>
            <span className="text-xs text-purple-600 font-medium flex items-center mt-1">
              <Clock className="w-3 h-3 mr-1" /> {t('instantGeneration')}
            </span>
          </div>
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <WorkflowBuilder />
          </div>
          <RecentActivityPanel logs={auditLogs} />
      </div>


      {/* Automated 24h Milestone Alert Sentinel */}
      <div className="bg-gradient-to-r from-cyan-900 via-slate-900 to-blue-950 text-white rounded-2xl p-6 shadow-md border border-cyan-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-cyan-500/20 text-cyan-400 rounded-xl flex items-center justify-center shrink-0 border border-cyan-500/30">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-cyan-500 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Active Sentinel</span>
              <h2 className="text-base font-bold text-white">Automated 24-Hour Milestone Alert System</h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Continuously monitoring active shipments ({bookings.length} in transit) and dispatching dashboard notifications 24 hours prior to scheduled departures and arrival milestones.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <div className="text-right hidden sm:block">
            <span className="text-[11px] text-cyan-400 font-bold block">Status: Armed</span>
            <span className="text-[10px] text-slate-400">Zero Latency Push</span>
          </div>
          <button
            onClick={() => setActiveTab('bookings')}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-all shadow-md cursor-pointer flex items-center space-x-1.5"
          >
            <span>View Active Shipments</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Search Widget */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Quick Freight Rate Search</h2>
            <p className="text-sm text-slate-500">Instantly query spot rates and flight/vessel availability</p>
          </div>
          <button
            onClick={() => setActiveTab('search')}
            className="text-sm font-semibold text-cyan-600 hover:text-cyan-700 flex items-center space-x-1"
          >
            <span>Advanced Search</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-cyan-500 transition-all cursor-pointer" onClick={() => setActiveTab('search')}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-500">Air Cargo</span>
              <Plane className="w-5 h-5 text-cyan-600" />
            </div>
            <p className="font-semibold text-slate-900">SIN (Singapore) → FRA (Frankfurt)</p>
            <p className="text-xs text-slate-500 mt-1">1,250 kg • Electronics</p>
            <div className="mt-4 flex items-center justify-between text-xs font-bold text-cyan-600">
              <span>Compare 4 Airlines</span>
              <span>→</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-cyan-500 transition-all cursor-pointer" onClick={() => setActiveTab('search')}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-500">Ocean FCL</span>
              <Ship className="w-5 h-5 text-blue-600" />
            </div>
            <p className="font-semibold text-slate-900">SHA (Shanghai) → RTM (Rotterdam)</p>
            <p className="text-xs text-slate-500 mt-1">40' Dry Container • Auto Parts</p>
            <div className="mt-4 flex items-center justify-between text-xs font-bold text-blue-600">
              <span>Compare 4 Carriers</span>
              <span>→</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-cyan-500 transition-all cursor-pointer" onClick={() => setActiveTab('search')}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-500">Air Cargo</span>
              <Plane className="w-5 h-5 text-cyan-600" />
            </div>
            <p className="font-semibold text-slate-900">HKG (Hong Kong) → LAX (Los Angeles)</p>
            <p className="text-xs text-slate-500 mt-1">850 kg • E-Commerce Goods</p>
            <div className="mt-4 flex items-center justify-between text-xs font-bold text-cyan-600">
              <span>Compare 4 Airlines</span>
              <span>→</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-cyan-500 transition-all cursor-pointer" onClick={() => setActiveTab('search')}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-500">Ocean LCL</span>
              <Ship className="w-5 h-5 text-blue-600" />
            </div>
            <p className="font-semibold text-slate-900">SIN (Singapore) → NYC (New York)</p>
            <p className="text-xs text-slate-500 mt-1">12 CBM • Industrial Machinery</p>
            <div className="mt-4 flex items-center justify-between text-xs font-bold text-blue-600">
              <span>Compare 4 Carriers</span>
              <span>→</span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Route Anomaly Alerts */}
      <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-500 rounded-xl shrink-0">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-rose-900 dark:text-rose-100">Active Route Anomaly Alerts</h2>
              <span className="px-2.5 py-1 bg-rose-600 text-white text-xs font-bold rounded-lg shadow-sm">2 Critical Incidents</span>
            </div>
            <p className="text-sm text-rose-700/80 dark:text-rose-300/80 mt-1 mb-4">AI Sentinel has detected live disruptions affecting your active freight lanes.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/30 p-4 rounded-xl shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Ship className="w-4 h-4 text-rose-600 dark:text-rose-500" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Suez Canal / Red Sea</span>
                </div>
                <p className="text-sm font-semibold text-rose-900 dark:text-rose-100">Geopolitical Rerouting Active</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">Vessels bound for Europe are actively detouring around the Cape of Good Hope, adding ~14 days to transit. Impacts 3 of your active LCL shipments.</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Severity: Critical</span>
                  <button className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer">View Affected Shipments</button>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900/30 p-4 rounded-xl shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Plane className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Frankfurt Hub (FRA)</span>
                </div>
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-100">Labor Strike Escalation</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">Ground handling union strike causing 48-72 hour backlog on cargo breakdown. Suggest re-routing urgent airfreight to RTM or AMS.</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Severity: High</span>
                  <button onClick={() => setActiveTab('search')} className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer">Search Alternative Routes</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bookings preview */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent E-Bookings & AWBs</h2>
            <p className="text-sm text-slate-500">Live operational status of your active freight bookings</p>
          </div>
          <button
            onClick={() => setActiveTab('bookings')}
            className="text-sm font-semibold text-cyan-600 hover:text-cyan-700 flex items-center space-x-1"
          >
            <span>View All ({bookings.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="py-3 px-4">Booking Ref / AWB</th>
                <th className="py-3 px-4">Carrier & Mode</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Commodity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Total Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {bookings.slice(0, 3).map((bk) => (
                <tr key={bk.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {bk.bookingRef}
                    <div className="text-xs font-normal text-slate-500">{bk.awbOrBolNumber}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="p-1 rounded bg-slate-100 text-slate-700 text-xs">
                        {bk.mode === 'air' ? '✈️' : '🚢'}
                      </span>
                      <span className="font-medium text-slate-800">{bk.carrierName}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <span className="font-semibold">{bk.origin}</span> → <span className="font-semibold">{bk.destination}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{bk.commodity}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      bk.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                      bk.status === 'In Transit' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {bk.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">${bk.totalCost.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
