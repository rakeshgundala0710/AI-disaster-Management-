import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Cpu,
  BrainCircuit,
  Boxes,
  Users,
  FileSpreadsheet,
  BellRing,
  ShieldAlert,
  Activity,
  LogOut,
  Radio
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { stats, alerts } = useDisaster();
  const { logout } = useAuth();
  const unreadAlerts = alerts.filter((a) => !a.acknowledged).length;

  const navItems = [
    {
      to: '/',
      label: 'Main Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      to: '/monitoring',
      label: 'Disaster Monitoring',
      icon: MapPin,
      badge: stats.totalActiveDisasters,
      badgeColor: 'bg-rose-600'
    },
    {
      to: '/predict',
      label: 'AI Severity Prediction',
      icon: Cpu,
      badge: 'ML'
    },
    {
      to: '/xai',
      label: 'Explainable AI (XAI)',
      icon: BrainCircuit,
      badge: 'SHAP'
    },
    {
      to: '/resources',
      label: 'Resource Allocation',
      icon: Boxes,
      badge: `${stats.overallUtilization}%`
    },
    {
      to: '/teams',
      label: 'Emergency Teams',
      icon: Users,
      badge: stats.activeEmergencyTeams
    },
    {
      to: '/reports',
      label: 'Disaster Reports',
      icon: FileSpreadsheet,
      badge: null
    },
    {
      to: '/alerts',
      label: 'Broadcast Alerts',
      icon: BellRing,
      badge: unreadAlerts > 0 ? unreadAlerts : null,
      badgeColor: 'bg-rose-500 text-white'
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col bg-navy-900 text-slate-300 shadow-2xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo and Brand */}
        <div className="flex h-16 items-center gap-3 border-b border-navy-800 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-600 to-orange-500 shadow-lg shadow-rose-600/30 ring-2 ring-white/10">
            <ShieldAlert className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-extrabold tracking-wider text-white">
                AEGIS<span className="text-rose-500">·AI</span>
              </h1>
              <span className="rounded bg-rose-500/20 px-1 py-0.2 text-[9px] font-bold text-rose-400 uppercase tracking-wider">
                EOC
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400">
              Disaster Response & XAI
            </p>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-5">
          <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Emergency Operations
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeSidebar}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25 font-semibold'
                      : 'text-slate-300 hover:bg-navy-800/80 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      item.badgeColor || 'bg-navy-800 text-slate-300 group-hover:bg-navy-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Live System Status Card */}
        <div className="p-4 border-t border-navy-800">
          <div className="rounded-xl bg-navy-850/80 p-3 border border-navy-800 text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                Live Sensor Grid
              </span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/50">
                ACTIVE
              </span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-300">
              <div className="flex justify-between">
                <span>Model Engine:</span>
                <span className="font-mono text-white">XGB-SHAP v2.4</span>
              </div>
              <div className="flex justify-between">
                <span>Telemetry Ingest:</span>
                <span className="font-mono text-emerald-400">12,480 eps</span>
              </div>
            </div>
          </div>

          {/* Quick Signout */}
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-slate-400 hover:bg-navy-800 hover:text-rose-400 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>End Command Session</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
