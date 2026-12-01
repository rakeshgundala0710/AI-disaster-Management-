import React from 'react';
import { Radio, CheckCircle, ExternalLink, ShieldAlert } from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import SeverityBadge from '../common/SeverityBadge';
import { Link } from 'react-router-dom';

const RecentAlertsFeed = () => {
  const { alerts, acknowledgeAlert } = useDisaster();

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">Recent Disaster Alerts</h3>
            <p className="text-xs text-slate-500">Live emergency broadcasts & bulletins</p>
          </div>
        </div>
        <Link
          to="/alerts"
          className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          Alert Hub <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      <div className="space-y-2.5 max-h-[310px] overflow-y-auto pr-1">
        {alerts.slice(0, 5).map((alert) => (
          <div
            key={alert.id}
            className={`p-3 rounded-lg border transition-all ${
              alert.acknowledged
                ? 'bg-slate-50/70 border-slate-200/80 opacity-75'
                : alert.severity === 'Critical'
                ? 'bg-rose-50/60 border-rose-200 ring-1 ring-rose-300'
                : 'bg-orange-50/60 border-orange-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <SeverityBadge severity={alert.severity} size="sm" pulse={!alert.acknowledged} />
                <h4 className="text-xs font-bold text-slate-900 truncate max-w-[200px] md:max-w-xs">
                  {alert.title}
                </h4>
              </div>

              {!alert.acknowledged ? (
                <button
                  onClick={() => acknowledgeAlert(alert.id)}
                  title="Acknowledge alert receipt"
                  className="px-2 py-0.5 rounded text-[11px] font-medium bg-white border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition-colors flex items-center gap-1 shrink-0"
                >
                  <CheckCircle className="w-3 h-3" /> Ack
                </button>
              ) : (
                <span className="text-[10px] text-slate-400 font-medium">Ack'd</span>
              )}
            </div>

            <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
              {alert.message}
            </p>

            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/50">
              <span className="font-medium text-slate-500">{alert.source}</span>
              <span>{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentAlertsFeed;

