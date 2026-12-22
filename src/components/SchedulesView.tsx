import React, { useEffect, useState } from 'react';
import { ScheduleItem } from '../types';
import { Calendar, Plane, Ship, Search, Clock, CheckCircle2 } from 'lucide-react';

export const SchedulesView: React.FC = () => {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterMode, setFilterMode] = useState<'all' | 'air' | 'ocean'>('all');

  useEffect(() => {
    fetch('/api/schedules')
      .then(res => res.json())
      .then(data => {
        setSchedules(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load schedules", err);
        setLoading(false);
      });
  }, []);

  const filtered = schedules.filter(s => filterMode === 'all' ? true : s.mode === filterMode);

  return (
    <div className="space-y-8 pb-12">
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Carrier Flight & Vessel Schedules</h1>
          <p className="text-sm text-slate-500">Live timetable and capacity availability across global airline freighters and container vessels</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filterMode === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            All Modes
          </button>
          <button
            onClick={() => setFilterMode('air')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filterMode === 'air' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Air Freighters
          </button>
          <button
            onClick={() => setFilterMode('ocean')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filterMode === 'ocean' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Ocean Carriers
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6">Carrier & Service</th>
                <th className="py-4 px-6">Mode</th>
                <th className="py-4 px-6">Route</th>
                <th className="py-4 px-6">Departure / Arrival</th>
                <th className="py-4 px-6">Operating Days</th>
                <th className="py-4 px-6">Capacity Available</th>
                <th className="py-4 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">Loading schedules...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">No schedules found.</td>
                </tr>
              ) : (
                filtered.map((sch) => (
                  <tr key={sch.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{sch.carrierName}</div>
                      <div className="text-xs font-mono text-cyan-600">{sch.flightOrVessel}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                        sch.mode === 'air' ? 'bg-cyan-50 text-cyan-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {sch.mode === 'air' ? '✈️ Air Cargo' : '🚢 Ocean Vessel'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      {sch.origin} → {sch.destination}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <div>Dep: {sch.departureTime}</div>
                      <div className="text-xs text-slate-400">Arr: {sch.arrivalTime}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1">
                        {sch.daysOfWeek.map((day, idx) => (
                          <span key={idx} className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                            {day}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-800 font-medium">
                      {sch.capacityAvailable}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {sch.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
