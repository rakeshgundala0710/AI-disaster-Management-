import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Search,
  Filter,
  Calendar,
  CheckCircle,
  Clock,
  TrendingDown,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import SeverityBadge from '../components/common/SeverityBadge';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const RESPONSE_TIME_DATA = [
  { month: 'Jun', avgDispatchMins: 14.2, targetMins: 10 },
  { month: 'Jul', avgDispatchMins: 11.8, targetMins: 10 },
  { month: 'Aug', avgDispatchMins: 8.5, targetMins: 10 },
  { month: 'Sep', avgDispatchMins: 7.2, targetMins: 10 },
  { month: 'Oct', avgDispatchMins: 5.4, targetMins: 10 },
  { month: 'Nov', avgDispatchMins: 3.8, targetMins: 10 },
];

const ReportsPage = () => {
  const { disasters, allocations, stats } = useDisaster();

  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const filteredDisasters = disasters.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = severityFilter === 'All' || d.severity === severityFilter;
    const matchesType = typeFilter === 'All' || d.type === typeFilter;

    return matchesSearch && matchesSeverity && matchesType;
  });

  // Export as CSV function
  const exportCSV = () => {
    const headers = [
      'Incident ID',
      'Title',
      'Disaster Type',
      'Severity',
      'Risk Score',
      'Location',
      'Region',
      'People Affected',
      'Rainfall (mm)',
      'Wind Speed (km/h)',
      'Damage (%)',
      'Reported Time'
    ];

    const rows = filteredDisasters.map((d) => [
      d.id,
      `"${d.title.replace(/"/g, '""')}"`,
      d.type,
      d.severity,
      d.riskScore,
      `"${d.location}"`,
      d.region || 'N/A',
      d.peopleAffected,
      d.rainfallLevel,
      d.windSpeed,
      d.infrastructureDamage,
      d.reportedAt
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Aegis_Disaster_Report_${new Date().toISOString().substring(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header with Export Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              Disaster Incident Reports & Response Analytics
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit historical hazard records, operational response latencies, and export official CSV dossiers
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Export Official Report (CSV)</span>
        </button>
      </div>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Average Dispatch Time
            </span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900">3.8 Mins</span>
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
              <TrendingDown className="w-3.5 h-3.5" /> -62% YoY
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Accelerated by AI severity prioritization</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Evacuation Fulfillment
            </span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900">94.2%</span>
            <span className="text-xs font-medium text-slate-500">of high-risk zones</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Over 720k citizens relocated to safe bunkers</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Stockpile Resilience
            </span>
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900">{stats.availableResourceUnits.toLocaleString()}</span>
            <span className="text-xs font-medium text-slate-500">units in reserve</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Maintained above national buffer guidelines</p>
        </div>
      </div>

      {/* Response Time Trend Analytics Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Response Time Optimization Trajectory</h3>
            <p className="text-xs text-slate-500">Incident detection-to-mobilization latency over the last 6 months</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Target Met: &lt;10 mins
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={RESPONSE_TIME_DATA} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="m" />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white p-2.5 rounded-lg shadow-xl text-xs border border-slate-700">
                        <span className="font-semibold block">{label} Latency</span>
                        <span className="text-emerald-400 font-bold">
                          {payload[0].value} Minutes Average
                        </span>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="avgDispatchMins"
                name="Avg Dispatch Mins"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ r: 4, fill: '#3B82F6' }}
              />
              <Line
                type="monotone"
                dataKey="targetMins"
                name="Target Baseline"
                stroke="#EF4444"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter and Disaster Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Disaster Incident Master Ledger</h3>
            <p className="text-xs text-slate-500">Historical database of active and cataloged emergencies</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ledger..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 w-48"
              />
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="text-xs rounded-xl border border-slate-200 p-1.5 bg-slate-50 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs rounded-xl border border-slate-200 p-1.5 bg-slate-50 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="All">All Hazard Types</option>
              <option value="Flood">Flood</option>
              <option value="Heavy Rainfall">Heavy Rainfall</option>
              <option value="Cyclone">Cyclone</option>
              <option value="Earthquake">Earthquake</option>
              <option value="Landslide">Landslide</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50">
                <th className="py-2.5 px-3">Incident ID</th>
                <th className="py-2.5 px-3">Disaster Name</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Severity</th>
                <th className="py-2.5 px-3">Risk Index</th>
                <th className="py-2.5 px-3">Location & Zone</th>
                <th className="py-2.5 px-3">People Impacted</th>
                <th className="py-2.5 px-3">Rainfall / Wind</th>
                <th className="py-2.5 px-3 text-right">Reported Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDisasters.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-mono font-medium text-slate-500">
                    {d.id}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900 max-w-xs truncate">
                    {d.title}
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-700">
                    {d.type}
                  </td>
                  <td className="py-3 px-3">
                    <SeverityBadge severity={d.severity} size="sm" />
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    <span
                      className={
                        d.riskScore >= 75
                          ? 'text-rose-600'
                          : d.riskScore >= 55
                            ? 'text-orange-600'
                            : 'text-amber-600'
                      }
                    >
                      {d.riskScore}/100
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    {d.location} ({d.region})
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-800">
                    {d.peopleAffected.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                    {d.rainfallLevel}mm | {d.windSpeed}km/h
                  </td>
                  <td className="py-3 px-3 text-right text-slate-500">
                    {new Date(d.reportedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;

