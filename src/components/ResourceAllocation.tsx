import React, { useState, useEffect } from 'react';
import { Users, Truck, AlertCircle, ToggleLeft, ToggleRight, TrendingUp } from 'lucide-react';
import { Resource, EBooking, ToastNotification } from '../types';

interface ResourceAllocationProps {
  bookings: EBooking[];
  addNotification: (notif: ToastNotification) => void;
}

export const ResourceAllocation: React.FC<ResourceAllocationProps> = ({ bookings, addNotification }) => {
  const [resources, setResources] = useState<Resource[]>([
    { id: '1', name: 'Warehouse Staff', type: 'Staff', totalCapacity: 50, currentlyAllocated: 35, status: 'Operational', isOffline: false },
    { id: '2', name: 'Forklifts', type: 'Equipment', totalCapacity: 10, currentlyAllocated: 9, status: 'Operational', isOffline: false },
    { id: '3', name: 'Loading Docks', type: 'Equipment', totalCapacity: 5, currentlyAllocated: 5, status: 'Under-staffed', isOffline: false },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      let triggeredNotifications: Resource[] = [];
      
      setResources(prev => {
        const next = prev.map(res => {
          if (res.isOffline) return res;
          const fluctuation = Math.floor(Math.random() * 5) - 2;
          let newAllocated = Math.max(0, Math.min(res.totalCapacity, res.currentlyAllocated + fluctuation));
          let newStatus: Resource['status'] = 'Operational';
          
          if (newAllocated / res.totalCapacity > 0.9) {
            newStatus = 'Under-staffed';
          }
          
          return { ...res, currentlyAllocated: newAllocated, status: newStatus };
        });

        // Identify status changes
        next.forEach((res, i) => {
          const oldRes = prev[i];
          if (res.status === 'Under-staffed' && oldRes.status !== 'Under-staffed') {
            triggeredNotifications.push(res);
          }
        });

        return next;
      });

      // Trigger notifications after state update scheduled
      if (triggeredNotifications.length > 0) {
        triggeredNotifications.forEach(res => {
          addNotification({
            id: `notif-resource-${res.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            title: 'Scale-up Required',
            message: `${res.name} is reaching capacity. Please scale up operations.`,
            type: 'warning',
            timestamp: 'Just now',
            read: false
          });
        });
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [addNotification]);

  const toggleOffline = (id: string) => {
    setResources(prev => prev.map(res => res.id === id ? { ...res, isOffline: !res.isOffline } : res));
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-2">
      <h3 className="text-lg font-bold text-slate-900 mb-4">Resource Allocation</h3>
      <div className="space-y-4">
        {resources.map(res => (
          <div key={res.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${res.type === 'Staff' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                {res.type === 'Staff' ? <Users className="w-5 h-5" /> : <Truck className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{res.name}</p>
                <p className="text-xs text-slate-500">{res.isOffline ? 'Offline' : `${res.currentlyAllocated} / ${res.totalCapacity} allocated`}</p>
              </div>
            </div>
            <button onClick={() => toggleOffline(res.id)} className="mr-4">
                {res.isOffline ? <ToggleLeft className="w-6 h-6 text-slate-400" /> : <ToggleRight className="w-6 h-6 text-cyan-600" />}
            </button>
            {res.status === 'Under-staffed' && !res.isOffline && <AlertCircle className="w-5 h-5 text-rose-500" />}
            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full ${res.status === 'Under-staffed' ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${res.isOffline ? 0 : (res.currentlyAllocated / res.totalCapacity) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6">
        <h4 className="text-sm font-bold text-slate-700 mb-2 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" /> 7-Day Predictive Heatmap
        </h4>
        <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className={`h-8 rounded-md ${i > 4 ? 'bg-rose-200' : 'bg-emerald-200'}`} title={`Day ${i+1}`} />
            ))}
        </div>
      </div>
    </div>
  );
};
