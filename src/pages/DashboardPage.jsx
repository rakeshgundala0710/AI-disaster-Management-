import React from 'react';
import {
  Flame,
  AlertTriangle,
  Users,
  Boxes,
  ShieldCheck,
  TrendingUp,
  Activity,
  ArrowRight,
  MapPin,
  Cpu
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import StatCard from '../components/common/StatCard';
import SeverityDistributionChart from '../components/dashboard/SeverityDistributionChart';
import ResourceUtilizationChart from '../components/dashboard/ResourceUtilizationChart';
import RegionalStatisticsChart from '../components/dashboard/RegionalStatisticsChart';
import RecentAlertsFeed from '../components/dashboard/RecentAlertsFeed';
import EmergencyActivityTimeline from '../components/dashboard/EmergencyActivityTimeline';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const { stats, disasters, dataSourceHealth, isLiveTelemetry, lastSyncTime } = useDisaster();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner with Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-navy-900 to-navy-800 text-white p-6 rounded-2xl shadow-sm border border-navy-700/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500 text-white uppercase tracking-wider">
              National EOC
            </span>
            <span className="text-xs text-slate-300 font-mono">INCIDENT COMMAND DECK</span>
            {isLiveTelemetry && (
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                LIVE TELEMETRY SYNCED {lastSyncTime ? `(${lastSyncTime})` : ''}
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Operational Situation Overview
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Real-time multispectral disaster telemetry, AI-predicted impact trajectories, and centralized logistics deployment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/monitoring"
            className="px-4 py-2 rounded-xl bg-navy-700 hover:bg-navy-600 text-white font-semibold text-xs flex items-center gap-2 border border-navy-600 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-rose-400" />
            <span>Interactive Map</span>
          </Link>
          <Link
            to="/predict"
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-colors"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Run AI Severity Inference</span>
          </Link>
        </div>
      </div>

      {/* Official Data Source Telemetry Health Strip */}
      {dataSourceHealth && dataSourceHealth.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs text-xs">
          <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
            Data Source Health:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {dataSourceHealth.map((ds) => (
              <span
                key={ds.source || ds.source_name}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium ${ds.status === 'Operational' && !ds.isStale
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${ds.status === 'Operational' && !ds.isStale ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                />
                <span className="font-semibold">{ds.source || ds.source_name}:</span>
                <span>{ds.isStale ? 'Delayed / Stale' : ds.status}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 5 Core Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Active Disasters"
          value={stats.totalActiveDisasters}
          subtext="Under multi-agency response"
          icon={AlertTriangle}
          color="orange"
          badge="Live"
        />

        <StatCard
          title="Critical Disasters"
          value={stats.criticalDisasters}
          subtext="Stage-IV evacuation active"
          icon={Flame}
          color="red"
          badge="Immediate"
        />

        <StatCard
          title="People Affected"
          value={stats.totalPeopleAffected.toLocaleString()}
          subtext="Across 5 active zones"
          icon={Users}
          color="purple"
        />

        <StatCard
          title="Resources Available"
          value={stats.availableResourceUnits.toLocaleString()}
          subtext={`${stats.overallUtilization}% overall deployed`}
          icon={Boxes}
          color="emerald"
        />

        <StatCard
          title="Active Emergency Teams"
          value={stats.activeEmergencyTeams}
          subtext={`${stats.availableTeams} squads on reserve`}
          icon={ShieldCheck}
          color="blue"
          badge={`${stats.totalTeams} Total`}
        />
      </div>

      {/* Primary Analytics Grid: Severity Donut + Resource Utilization Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <SeverityDistributionChart />
        </div>
        <div className="lg:col-span-7">
          <ResourceUtilizationChart />
        </div>
      </div>

      {/* Secondary Analytics Grid: Regional Stats + Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RegionalStatisticsChart />
        </div>
        <div className="lg:col-span-5">
          <RecentAlertsFeed />
        </div>
      </div>

      {/* Response Activity Timeline */}
      <div>
        <EmergencyActivityTimeline />
      </div>
    </div>
  );
};

export default DashboardPage;

