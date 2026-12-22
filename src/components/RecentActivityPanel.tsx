import React from 'react';
import { AuditLogEntry } from '../types';
import { Clock } from 'lucide-react';

interface RecentActivityPanelProps {
  logs: AuditLogEntry[];
}

export const RecentActivityPanel: React.FC<RecentActivityPanelProps> = ({ logs }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
        <Clock className="w-5 h-5 mr-2 text-cyan-500" />
        Recent Activity
      </h3>
      <div className="space-y-4">
        {logs.slice(0, 5).map(log => (
          <div key={log.id} className="flex items-start gap-3 text-sm">
            <div className="w-2 h-2 mt-1.5 rounded-full bg-cyan-400" />
            <div>
              <p className="font-medium text-slate-900">{log.action} {log.targetType}</p>
              <p className="text-xs text-slate-500">{log.details}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{new Date(log.timestamp).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
