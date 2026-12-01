import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { useDisaster } from '../../context/DisasterContext';

const ResourceUtilizationChart = () => {
  const { resources, stats } = useDisaster();

  // Prepare chart data for main operational resources
  const data = Object.keys(resources).map((key) => {
    const res = resources[key];
    const available = Math.max(0, res.total - res.allocated);
    const rate = res.total > 0 ? Math.round((res.allocated / res.total) * 100) : 0;
    return {
      name: res.name.replace('Supplies', '').replace('Equipment', 'Equip.').trim(),
      Allocated: res.allocated,
      Available: available,
      total: res.total,
      unit: res.unit,
      rate
    };
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-xs border border-slate-700 min-w-[160px]">
          <p className="font-semibold text-sm border-b border-slate-700 pb-1 mb-1.5">{label}</p>
          <div className="space-y-1 text-slate-300">
            <div className="flex justify-between">
              <span className="text-rose-400 font-medium">Allocated:</span>
              <span className="font-bold text-white">{item.Allocated.toLocaleString()} {item.unit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-400 font-medium">Available:</span>
              <span className="font-bold text-white">{item.Available.toLocaleString()} {item.unit}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-1 text-[11px]">
              <span>Utilization:</span>
              <span className="font-bold text-amber-400">{item.rate}%</span>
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
          <h3 className="font-semibold text-slate-900 text-sm">Emergency Resource Allocation</h3>
          <p className="text-xs text-slate-500">Inventory deployment across active disaster zones</p>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {stats.overallUtilization}% Total Utilized
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="name"
              angle={-25}
              textAnchor="end"
              interval={0}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: '11px', paddingBottom: '8px' }}
            />
            <Bar dataKey="Allocated" fill="#EF4444" radius={[4, 4, 0, 0]} stackId="a" />
            <Bar dataKey="Available" fill="#10B981" radius={[4, 4, 0, 0]} stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ResourceUtilizationChart;

