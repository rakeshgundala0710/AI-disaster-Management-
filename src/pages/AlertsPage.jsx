import React, { useState } from 'react';
import {
  BellRing,
  Radio,
  PlusCircle,
  Volume2,
  VolumeX,
  CheckCircle2,
  Check,
  AlertTriangle,
  Flame,
  Clock,
  ShieldAlert,
  Search
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import SeverityBadge from '../components/common/SeverityBadge';
import CreateAlertModal from '../components/alerts/CreateAlertModal';

const AlertsPage = () => {
  const {
    alerts,
    acknowledgeAlert,
    soundEnabled,
    setSoundEnabled,
    triggerAudioAlert
  } = useDisaster();

  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.source.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = severityFilter === 'All' || alert.severity === severityFilter;
    const matchesStatus =
      statusFilter === 'All'
        ? true
        : statusFilter === 'Unacknowledged'
        ? !alert.acknowledged
        : alert.acknowledged;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const unackCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <Radio className="w-5 h-5 animate-pulse" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              Emergency Broadcast Center & Citizen Alert Feeds
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage multi-channel warning sirens, civil defense broadcasts, and responder priority bulletins
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Siren test button */}
          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) triggerAudioAlert();
            }}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              soundEnabled
                ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-500/20'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-rose-600 animate-pulse" />
                <span>Audio Alert Active</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span>Enable Siren Audio</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-2 shadow-sm shadow-rose-600/30 transition-all hover:shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Issue Emergency Broadcast</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search alerts by headline, keyword or agency..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Status filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {['All', 'Unacknowledged', 'Acknowledged'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st} {st === 'Unacknowledged' && unackCount > 0 && `(${unackCount})`}
              </button>
            ))}
          </div>

          {/* Severity filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 p-2 bg-slate-50 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
          </select>
        </div>
      </div>

      {/* Broadcast Feed List */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`bg-white rounded-2xl border p-5 transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              !alert.acknowledged
                ? alert.severity === 'Critical'
                  ? 'border-rose-300 ring-2 ring-rose-500/10 bg-rose-50/20'
                  : 'border-orange-300 ring-2 ring-orange-500/10 bg-orange-50/20'
                : 'border-slate-200/80 opacity-85'
            }`}
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={alert.severity} size="sm" pulse={!alert.acknowledged} />
                <span className="font-mono text-[11px] font-bold text-slate-400">
                  {alert.id}
                </span>
                <h3 className="font-bold text-sm text-slate-900">
                  {alert.title}
                </h3>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                {alert.message}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                <span className="font-medium text-slate-500">
                  Source: {alert.source}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {new Date(alert.timestamp).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Action */}
            <div className="flex items-center gap-2 shrink-0">
              {!alert.acknowledged ? (
                <button
                  onClick={() => acknowledgeAlert(alert.id)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Acknowledge Bulletin</span>
                </button>
              ) : (
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Acknowledged</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredAlerts.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400 text-xs">
            No broadcast bulletins match the current filter selection.
          </div>
        )}
      </div>

      {/* Modal */}
      <CreateAlertModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default AlertsPage;
