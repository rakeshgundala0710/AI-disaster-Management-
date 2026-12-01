import React from 'react';

const SeverityGauge = ({ score = 50, severity = 'Medium', confidence = 90 }) => {
  // Normalize score between 0 and 100
  const clampedScore = Math.max(0, Math.min(100, score));

  // Gauge angle from -90 deg (0 score) to +90 deg (100 score) -> total 180 deg
  const angle = (clampedScore / 100) * 180 - 90;

  const getSeverityColor = () => {
    if (clampedScore >= 75) return { bg: '#EF4444', text: 'text-rose-600', ring: 'ring-rose-500/20', label: 'CRITICAL' };
    if (clampedScore >= 55) return { bg: '#F97316', text: 'text-orange-600', ring: 'ring-orange-500/20', label: 'HIGH' };
    if (clampedScore >= 35) return { bg: '#F59E0B', text: 'text-amber-600', ring: 'ring-amber-500/20', label: 'MEDIUM' };
    return { bg: '#10B981', text: 'text-emerald-600', ring: 'ring-emerald-500/20', label: 'LOW' };
  };

  const current = getSeverityColor();

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
      <div className="text-center mb-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          AI Risk Severity Index
        </span>
      </div>

      <div className="relative w-56 h-32 flex items-center justify-center overflow-hidden">
        {/* Semi-circular gauge SVG */}
        <svg viewBox="0 0 200 110" className="w-full h-full">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="35%" stopColor="#F59E0B" />
              <stop offset="65%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>

          {/* Background Arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Value colored track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Needle pivot */}
          <circle cx="100" cy="100" r="8" fill="#0f172a" />
          <circle cx="100" cy="100" r="4" fill="#ffffff" />

          {/* Dynamic Needle line */}
          <g transform={`rotate(${angle}, 100, 100)`}>
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="30"
              stroke="#0f172a"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
            <polygon points="97,35 103,35 100,22" fill="#0f172a" />
          </g>
        </svg>

        {/* Center score display */}
        <div className="absolute bottom-1 text-center">
          <div className="flex items-baseline justify-center gap-0.5">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {clampedScore}
            </span>
            <span className="text-xs font-semibold text-slate-400">/100</span>
          </div>
        </div>
      </div>

      {/* Severity & Confidence Badges */}
      <div className="mt-2 flex items-center gap-3">
        <span
          className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-wider ${current.text} bg-slate-50 border border-slate-200 ring-2 ${current.ring}`}
        >
          {severity.toUpperCase()} SEVERITY
        </span>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
          {confidence}% Confidence
        </span>
      </div>
    </div>
  );
};

export default SeverityGauge;

