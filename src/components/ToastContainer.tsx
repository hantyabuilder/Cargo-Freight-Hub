import React from 'react';
import { ToastNotification } from '../types';
import { CheckCircle2, AlertTriangle, Info, XCircle, Bell, X, ExternalLink } from 'lucide-react';

interface ToastContainerProps {
  notifications: ToastNotification[];
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onSelectNotification?: (notification: ToastNotification) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  notifications,
  onDismiss,
  onClearAll,
  onSelectNotification
}) => {
  const recentToasts = notifications.slice(0, 4);

  if (recentToasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none">
      {recentToasts.map((toast) => {
        const isStatus = toast.type === 'status-update';
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-slate-900/95 backdrop-blur-md text-white border rounded-2xl p-4 shadow-2xl transition-all animate-slideUp flex items-start gap-3.5 ${
              isSuccess ? 'border-emerald-500/40 bg-gradient-to-r from-slate-900 to-emerald-950/40' :
              isWarning ? 'border-amber-500/40 bg-gradient-to-r from-slate-900 to-amber-950/40' :
              isError ? 'border-rose-500/40 bg-gradient-to-r from-slate-900 to-rose-950/40' :
              isStatus ? 'border-cyan-500/40 bg-gradient-to-r from-slate-900 to-blue-950/40' :
              'border-slate-700'
            }`}
          >
            <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${
              isSuccess ? 'bg-emerald-500/20 text-emerald-400' :
              isWarning ? 'bg-amber-500/20 text-amber-400' :
              isError ? 'bg-rose-500/20 text-rose-400' :
              'bg-cyan-500/20 text-cyan-400'
            }`}>
              {isSuccess ? <CheckCircle2 className="w-5 h-5" /> :
               isWarning ? <AlertTriangle className="w-5 h-5" /> :
               isError ? <XCircle className="w-5 h-5" /> :
               <Bell className="w-5 h-5" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-bold text-white tracking-tight truncate">{toast.title}</h4>
                <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">{toast.timestamp}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{toast.message}</p>
              
              {toast.awbOrBol && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                    {toast.awbOrBol}
                  </span>
                  {onSelectNotification && (
                    <button
                      onClick={() => onSelectNotification(toast)}
                      className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      View Details <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
