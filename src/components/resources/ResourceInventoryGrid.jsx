import React from 'react';
import {
  Truck,
  HeartPulse,
  Users,
  Flame,
  PackageCheck,
  Droplets,
  ShieldAlert,
  Home
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';

const iconMap = {
  Truck,
  HeartPulse,
  Users,
  Flame,
  PackageCheck,
  Droplets,
  ShieldAlert,
  Home
};

const ResourceInventoryGrid = () => {
  const { resources } = useDisaster();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Object.entries(resources).map(([key, item]) => {
        const Icon = iconMap[item.icon] || ShieldAlert;
        const available = Math.max(0, item.total - item.allocated);
        const utilization = item.total > 0 ? Math.round((item.allocated / item.total) * 100) : 0;

        return (
          <div
            key={key}
            className="group relative bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="p-2 rounded-xl text-white shadow-xs"
                  style={{ backgroundColor: item.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{item.name}</h4>
                  <span className="text-[10px] uppercase font-semibold text-slate-400">
                    {item.category}
                  </span>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  utilization >= 85
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : utilization >= 60
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {utilization}% Used
              </span>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-1 py-2 border-y border-slate-100 text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-medium block">Total</span>
                <span className="font-bold text-slate-900">{item.total.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-rose-500 uppercase font-medium block">Allocated</span>
                <span className="font-bold text-rose-600">{item.allocated.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-emerald-600 uppercase font-medium block">Available</span>
                <span className="font-bold text-emerald-600">{available.toLocaleString()}</span>
              </div>
            </div>

            {/* Utilization progress bar */}
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Deployment</span>
                <span className="font-medium text-slate-600">{item.unit}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    utilization >= 85
                      ? 'bg-rose-500'
                      : utilization >= 60
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${utilization}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ResourceInventoryGrid;

