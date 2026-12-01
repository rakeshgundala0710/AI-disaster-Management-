import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useDisaster } from '../../context/DisasterContext';

const RegionalStatisticsChart = () => {
  const { regionalStats } = useDisaster();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-xs border border-slate-700 min-w-[180px]">
          <p className="font-semibold text-sm border-b border-slate-700 pb-1 mb-1.5">{label}</p>
          <div className="space-y-1 text-slate-300">
            <div className="flex justify-between">
              <span>Active Disasters:</span>
              <span className="font-bold text-rose-400">{item.activeDisasters}</span>
            </div>
            <div className="flex justify-between">
              <span>People Affected:</span>
              <span className="font-bold text-white">{item.peopleAffected.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Severity Index:</span>
              <span className="font-bold text-amber-400">{item.criticalLevel}/100</span>
            </div>
            <div className="flex justify-between">
              <span>Units Deployed:</span>
              <span className="font-bold text-emerald-400">{item.resourcesDeployed}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-slate-900 text-sm">Regional Disaster Impact</h3>
          <p className="text-xs text-slate-500">People affected & severity index by operational zone</p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={regionalStats} margin={{ top: 10, right: 10, left: 5, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="region" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis
              yAxisId="left"
              orientation="left"
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              yAxisId="left"
              dataKey="peopleAffected"
              name="People Affected"
              fill="#3B82F6"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RegionalStatisticsChart;

