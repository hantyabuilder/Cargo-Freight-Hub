import React from 'react';
import { ToastNotification } from '../types';
import { Bell, Check, Trash2, X, CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';

interface NotificationCenterModalProps {
  notifications: ToastNotification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
  onDismiss: (id: string) => void;
  onSimulateUpdate: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  notifications,
  isOpen,
  onClose,
  onMarkAllAsRead,
  onClearAll,
  onDismiss,
  onSimulateUpdate
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Real-Time Notification Center
                {unreadCount > 0 && (
                  <span className="bg-cyan-500 text-slate-950 text-xs font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Live shipment alerts & carrier status updates</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action bar */}
        <div className="py-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 text-xs">
          <button
            onClick={onSimulateUpdate}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Bell className="w-3.5 h-3.5" /> Simulate Live Status Update
          </button>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onMarkAllAsRead}
              className="text-cyan-600 dark:text-cyan-400 hover:underline font-medium cursor-pointer"
            >
              Mark all read
            </button>
            <button
              onClick={onClearAll}
              className="text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
            >
              Clear all
            </button>
          </div>
        </div>

        {/* List of Notifications */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Bell className="w-10 h-10 mx-auto mb-3 opacity-30 text-slate-500" />
              <p className="text-sm font-medium">No notifications yet</p>
              <p className="text-xs text-slate-500 mt-1">Live tracking and booking updates will appear here instantly.</p>
            </div>
          ) : (
            notifications.map((n) => {
              const isSuccess = n.type === 'success';
              const isWarning = n.type === 'warning';
              const isError = n.type === 'error';
              const isStatus = n.type === 'status-update';

              return (
                <div
                  key={n.id}
                  className={`p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                    n.read ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-80' : 'bg-white dark:bg-slate-800 border-cyan-500/30 shadow-sm'
                  }`}
                >
                  <div className={`p-2 rounded-lg mt-0.5 shrink-0 ${
                    isSuccess ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' :
                    isWarning ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' :
                    isError ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400' :
                    'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-400'
                  }`}>
                    {isSuccess ? <CheckCircle2 className="w-4 h-4" /> :
                     isWarning ? <AlertTriangle className="w-4 h-4" /> :
                     isError ? <XCircle className="w-4 h-4" /> :
                     <Bell className="w-4 h-4" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{n.title}</h4>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">{n.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.message}</p>
                    
                    {n.awbOrBol && (
                      <div className="mt-2 inline-block">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-cyan-600 dark:text-cyan-400 font-medium">
                          {n.awbOrBol}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onDismiss(n.id)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
