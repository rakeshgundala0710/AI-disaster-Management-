import React from 'react';
import { Activity, CheckCircle2, AlertTriangle, Info, Flame } from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';

const EmergencyActivityTimeline = () => {
  const { timeline } = useDisaster();

  const getIcon = (type) => {
    switch (type) {
      case 'critical':
        return <Flame className="w-3.5 h-3.5 text-rose-600" />;
      case 'warning':
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />;
      case 'success':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
      default:
        return <Info className="w-3.5 h-3.5 text-blue-600" />;
    }
  };

  const getBg = (type) => {
    switch (type) {
      case 'critical':
        return 'bg-rose-100 border-rose-200';
      case 'warning':
        return 'bg-amber-100 border-amber-200';
      case 'success':
        return 'bg-emerald-100 border-emerald-200';
      default:
        return 'bg-blue-100 border-blue-200';
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">Emergency Response Timeline</h3>
            <p className="text-xs text-slate-500">Live operational events & tactical dispatches</p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
          Real-time Log
        </span>
      </div>

      <div className="relative pl-6 space-y-4 max-h-[310px] overflow-y-auto pr-2 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {timeline.map((event, index) => (
          <div key={index} className="relative group">
            {/* Timeline node */}
            <div
              className={`absolute -left-6 top-1 flex h-5 w-5 items-center justify-center rounded-full border ${getBg(
                event.type
              )} shadow-xs`}
            >
              {getIcon(event.type)}
            </div>

            <div className="bg-slate-50/70 hover:bg-slate-50 p-2.5 rounded-lg border border-slate-200/70 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-xs font-semibold text-slate-900">{event.title}</h4>
                <span className="text-[11px] font-mono text-slate-400">{event.time}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{event.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmergencyActivityTimeline;

