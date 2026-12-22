import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export const APIHealthMonitor: React.FC = () => {
  const [latency, setLatency] = useState(120);
  const [status, setStatus] = useState<'Operational' | 'Degraded' | 'Down'>('Operational');
  const [uptime, setUptime] = useState(99.99);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time latency updates
      setLatency(Math.floor(Math.random() * 50) + 100);
      
      // Randomly simulate status change for demonstration
      if (Math.random() > 0.95) {
        setStatus('Degraded');
        setTimeout(() => setStatus('Operational'), 3000);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">API Health Monitor</p>
        <div className="flex items-center space-x-2 mt-1">
          <h3 className="text-2xl font-bold text-slate-900">{latency}ms</h3>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
            status === 'Operational' ? 'bg-emerald-100 text-emerald-800' :
            status === 'Degraded' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
          }`}>
            {status}
          </span>
        </div>
        <span className="text-xs text-slate-500 font-medium flex items-center mt-1">
          <Clock className="w-3 h-3 mr-1" /> {uptime}% Uptime (24h)
        </span>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
        status === 'Operational' ? 'bg-emerald-50 text-emerald-600' :
        status === 'Degraded' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
      }`}>
        <Activity className="w-6 h-6" />
      </div>
    </div>
  );
};
