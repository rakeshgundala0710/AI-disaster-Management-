import React, { useState, useEffect } from 'react';
import {
  Bell,
  Volume2,
  VolumeX,
  Clock,
  RotateCcw,
  Radio,
  Shield,
  Menu,
  X,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const Navbar = ({ toggleSidebar, isSidebarOpen }) => {
  const { alerts, stats, soundEnabled, setSoundEnabled, triggerAudioAlert, resetDemoData } = useDisaster();
  const { user, logout } = useAuth();
  const [timeStr, setTimeStr] = useState('');
  const [utcStr, setUtcStr] = useState('');
  const [showAlertMenu, setShowAlertMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Live Clock update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setUtcStr(now.toISOString().substring(11, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged);
  const criticalAlert = unacknowledgedAlerts.find((a) => a.severity === 'Critical') || alerts[0];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 md:px-6 backdrop-blur-md shadow-sm">
      {/* Left: Mobile Toggle & Live Incident Banner */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Toggle Navigation"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Live Broadcast Pill */}
        {criticalAlert && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-rose-50 border border-rose-200 rounded-full text-xs text-rose-800">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
            </span>
            <span className="font-bold uppercase tracking-wider text-[10px] text-rose-600">LIVE ALERT:</span>
            <span className="font-medium max-w-xs md:max-w-md truncate">
              {criticalAlert.title}
            </span>
          </div>
        )}
      </div>

      {/* Right: Telemetry, Clock, Audio, Alerts, Profile */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Real-time Clock */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-700">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span className="font-mono font-medium">{timeStr}</span>
          <span className="text-slate-400">|</span>
          <span className="font-mono text-slate-500 text-[11px]">{utcStr}</span>
        </div>

        {/* Audio Ping Toggle */}
        <button
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (next) triggerAudioAlert();
          }}
          title={soundEnabled ? 'Emergency siren audio active (Click to mute)' : 'Muted (Click to enable audio ping)'}
          className={`p-2 rounded-lg border transition-all ${
            soundEnabled
              ? 'bg-rose-50 border-rose-200 text-rose-600 ring-2 ring-rose-500/20'
              : 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Reset Demo Data Button */}
        <button
          onClick={() => {
            if (window.confirm('Reset emergency state back to initial simulated scenario?')) {
              resetDemoData();
            }
          }}
          title="Reset simulated data"
          className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Alerts Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowAlertMenu(!showAlertMenu)}
            className="relative p-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Alerts"
          >
            <Bell className="w-4 h-4" />
            {unacknowledgedAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-sm">
                {unacknowledgedAlerts.length}
              </span>
            )}
          </button>

          {showAlertMenu && (
            <div className="absolute right-0 mt-2 w-80 md:w-96 rounded-xl border border-slate-200 bg-white p-3 shadow-xl z-50 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-rose-600" />
                  <h4 className="font-semibold text-sm text-slate-900">Emergency Broadcast Feed</h4>
                </div>
                <span className="text-xs text-slate-500">
                  {unacknowledgedAlerts.length} unread
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-2.5 rounded-lg border text-xs transition-colors ${
                      alert.severity === 'Critical'
                        ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                        : alert.severity === 'High'
                        ? 'bg-orange-50/70 border-orange-200 text-orange-900'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold mb-1">
                      <span>{alert.title}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-500">
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-slate-600 line-clamp-2">{alert.message}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{alert.source}</span>
                      <span>{alert.timestamp.substring(11, 16)} UTC</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between items-center">
                <Link
                  to="/alerts"
                  onClick={() => setShowAlertMenu(false)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                >
                  View All Broadcasts <ExternalLink className="w-3 h-3" />
                </Link>
                <button
                  onClick={() => setShowAlertMenu(false)}
                  className="text-xs text-slate-500 hover:text-slate-700"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Card / Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <div className="h-8 w-8 rounded-lg bg-navy-850 flex items-center justify-center text-white font-bold text-xs shadow-sm ring-2 ring-navy-850/10">
              SK
            </div>
            <div className="hidden sm:block text-left text-xs leading-tight">
              <p className="font-semibold text-slate-900">{user?.name || 'Commander'}</p>
              <p className="text-[10px] text-slate-500">{user?.role || 'Incident Officer'}</p>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-fade-in text-xs">
              <div className="p-2 border-b border-slate-100">
                <p className="font-semibold text-slate-900">{user?.name}</p>
                <p className="text-slate-500 text-[11px] truncate">{user?.email}</p>
                <span className="mt-1 inline-block px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium text-[10px]">
                  {user?.badgeId || 'EOC-ALPHA-01'}
                </span>
              </div>
              <div className="p-1 space-y-1">
                <Link
                  to="/reports"
                  onClick={() => setShowProfileMenu(false)}
                  className="block px-2.5 py-1.5 rounded-md hover:bg-slate-100 text-slate-700"
                >
                  Incident Log Archives
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-rose-50 text-rose-600 font-medium"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

