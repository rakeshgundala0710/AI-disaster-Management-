import React from 'react';
import { AlertCircle, AlertTriangle, ShieldCheck, Flame } from 'lucide-react';

const SeverityBadge = ({ severity = 'Medium', size = 'md', showIcon = true, pulse = false }) => {
  const norm = severity ? severity.charAt(0).toUpperCase() + severity.slice(1).toLowerCase() : 'Medium';

  const config = {
    Critical: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20',
      dot: 'bg-rose-600',
      icon: Flame,
      label: 'Critical'
    },
    High: {
      bg: 'bg-orange-50 text-orange-700 border-orange-200 ring-orange-500/20',
      dot: 'bg-orange-500',
      icon: AlertTriangle,
      label: 'High'
    },
    Medium: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20',
      dot: 'bg-amber-500',
      icon: AlertCircle,
      label: 'Medium'
    },
    Low: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20',
      dot: 'bg-emerald-500',
      icon: ShieldCheck,
      label: 'Low'
    }
  };

  const current = config[norm] || config.Medium;
  const Icon = current.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs font-semibold px-2.5 py-1 gap-1.5',
    lg: 'text-sm font-semibold px-3 py-1.5 gap-2'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ring-1 ${current.bg} ${sizeClasses[size] || sizeClasses.md} transition-colors`}
    >
      <span className="relative flex h-2 w-2">
        {(pulse || norm === 'Critical') && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${current.dot}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${current.dot}`} />
      </span>
      {showIcon && <Icon className="w-3.5 h-3.5" />}
      <span>{current.label}</span>
    </span>
  );
};

export default SeverityBadge;

