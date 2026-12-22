import React, { useEffect, useState } from 'react';
import { RateSheet } from '../types';
import { FileSpreadsheet, Plus, CheckCircle2, ShieldCheck, DollarSign } from 'lucide-react';

export const RateManagementView: React.FC = () => {
  const [rateSheets, setRateSheets] = useState<RateSheet[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/ratesheets')
      .then(res => res.json())
      .then(data => {
        setRateSheets(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load rate sheets", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-8 pb-12">
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Carrier Contract & Spot Rate Management</h1>
          <p className="text-sm text-slate-500">Manage private airline and ocean carrier rate agreements, tariffs, and minimum charges</p>
        </div>
        <button
          onClick={() => alert("Upload Rate Sheet feature: In production, upload Excel/CSV rate files from carriers.")}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-5 py-3 rounded-xl shadow-md transition-all text-sm flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Carrier Rate Sheet</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-4 px-6">Carrier Name</th>
                <th className="py-4 px-6">Mode</th>
                <th className="py-4 px-6">Trade Route</th>
                <th className="py-4 px-6">Rate (Per Unit)</th>
                <th className="py-4 px-6">Minimum Charge</th>
                <th className="py-4 px-6">Validity Period</th>
                <th className="py-4 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">Loading rate sheets...</td>
                </tr>
              ) : rateSheets.map((rs) => (
                <tr key={rs.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6 font-bold text-slate-900">{rs.carrierName}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                      rs.mode === 'air' ? 'bg-cyan-50 text-cyan-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                      {rs.mode === 'air' ? '✈️ Air' : '🚢 Ocean'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-800 font-medium">{rs.route}</td>
                  <td className="py-4 px-6 font-bold text-slate-900">
                    ${rs.ratePerKgOrContainer.toLocaleString()} {rs.mode === 'air' ? '/kg' : '/container'}
                  </td>
                  <td className="py-4 px-6 text-slate-600">${rs.minCharge.toLocaleString()}</td>
                  <td className="py-4 px-6 text-xs text-slate-500">
                    {rs.validFrom} → {rs.validTo}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {rs.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
