import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

const FeatureImportanceChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-xs text-slate-400">
        No feature data calculated yet.
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-2.5 rounded-lg shadow-lg text-xs border border-slate-700 min-w-[170px]">
          <p className="font-semibold text-slate-200 border-b border-slate-800 pb-1 mb-1">{item.name}</p>
          <div className="space-y-0.5 text-slate-300">
            <div className="flex justify-between">
              <span>Importance Weight:</span>
              <span className="font-bold text-white">{item.importance}%</span>
            </div>
            {item.shap !== undefined && (
              <div className="flex justify-between">
                <span>SHAP Impact Delta:</span>
                <span className={`font-bold ${item.shap >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {item.shap >= 0 ? `+${item.shap}` : item.shap}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} unit="%" />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
            width={120}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.shap !== undefined && entry.shap < 0 ? '#10B981' : '#3B82F6'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FeatureImportanceChart;

