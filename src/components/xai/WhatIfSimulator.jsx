import React, { useState, useEffect, useMemo } from 'react';
import { Sliders, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { predictSeverity, simulatePrediction } from '../../services/predictionService';
import SeverityGauge from '../prediction/SeverityGauge';
import SeverityBadge from '../common/SeverityBadge';

const WhatIfSimulator = () => {
  const [params, setParams] = useState({
    disasterType: 'Flood',
    rainfallLevel: 260,
    windSpeed: 45,
    magnitude: 0,
    populationDensity: 650,
    infrastructureDamage: 65,
    peopleAffected: 95000,
    location: 'Simulation Sandbox Sector'
  });

  const handleChange = (field, val) => {
    setParams((prev) => ({ ...prev, [field]: val }));
  };

  const fallbackResult = useMemo(() => simulatePrediction(params), [params]);
  const [liveResult, setLiveResult] = useState(fallbackResult);

  // Debounced live ML inference on slider tweak
  useEffect(() => {
    let cancelled = false;
    setLiveResult(fallbackResult);
    const timer = setTimeout(() => {
      predictSeverity(params).then((res) => {
        if (!cancelled && res) {
          setLiveResult(res);
        }
      });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [params, fallbackResult]);

  const resetSimulation = () => {
    setParams({
      disasterType: 'Flood',
      rainfallLevel: 150,
      windSpeed: 30,
      magnitude: 0,
      populationDensity: 400,
      infrastructureDamage: 30,
      peopleAffected: 25000,
      location: 'Simulation Sandbox Sector'
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Interactive "What-If" Counterfactual Scenario Simulator
            </h3>
            <p className="text-xs text-slate-500">
              Adjust variables in real-time to inspect how climate and structural shifts trigger ML severity transitions
            </p>
          </div>
        </div>

        <button
          onClick={resetSimulation}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Parameters</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive Controls */}
        <div className="lg:col-span-7 space-y-4">
          {/* Disaster Type Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
              Disaster Classification Archetype
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs">
              {['Flood', 'Cyclone', 'Earthquake', 'Heavy Rainfall', 'Landslide'].map((t) => (
                <button
                  key={t}
                  onClick={() => handleChange('disasterType', t)}
                  className={`py-2 px-2 rounded-xl font-medium border text-center transition-all ${params.disasterType === t
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Slider 1: Rainfall */}
          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Precipitation Accumulation</span>
              <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {params.rainfallLevel} mm
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="400"
              step="5"
              value={params.rainfallLevel}
              onChange={(e) => handleChange('rainfallLevel', Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
              <span>0 mm (Drought)</span>
              <span>200 mm</span>
              <span>400 mm (Extreme Deluge)</span>
            </div>
          </div>

          {/* Slider 2: Wind Speed */}
          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Surface Wind Velocity</span>
              <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                {params.windSpeed} km/h
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="240"
              step="5"
              value={params.windSpeed}
              onChange={(e) => handleChange('windSpeed', Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
              <span>Calm (0)</span>
              <span>Gale (100)</span>
              <span>Super Cyclone (240)</span>
            </div>
          </div>

          {/* Slider 3: Infrastructure Damage */}
          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Infrastructure Damage Index</span>
              <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                {params.infrastructureDamage}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={params.infrastructureDamage}
              onChange={(e) => handleChange('infrastructureDamage', Number(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
              <span>Intact (0%)</span>
              <span>Moderate (50%)</span>
              <span>Total Collapse (100%)</span>
            </div>
          </div>

          {/* Slider 4: People Affected */}
          <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Estimated People Within Hazard Zone</span>
              <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {params.peopleAffected.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min="1000"
              max="500000"
              step="5000"
              value={params.peopleAffected}
              onChange={(e) => handleChange('peopleAffected', Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Magnitude (Only relevant for Earthquake) */}
          {params.disasterType === 'Earthquake' && (
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-semibold text-amber-900">Seismic Magnitude (Moment Scale)</span>
                <span className="font-mono font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                  {params.magnitude} Mw
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="8.8"
                step="0.1"
                value={params.magnitude}
                onChange={(e) => handleChange('magnitude', Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Right: Live Simulated Gauge & Counterfactual Insight */}
        <div className="lg:col-span-5 flex flex-col items-center justify-between space-y-4">
          <div className="w-full">
            <SeverityGauge
              score={liveResult.riskScore}
              severity={liveResult.severity}
              confidence={liveResult.confidence}
            />
          </div>

          <div className="w-full bg-slate-900 text-white p-4 rounded-xl shadow-md text-xs space-y-2">
            <div className="flex items-center gap-1.5 text-rose-400 font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>Real-Time Model Deduction</span>
            </div>
            <p className="text-slate-300 leading-relaxed font-normal text-[11px]">
              {liveResult.explanationText}
            </p>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-400">
              <span>{liveResult.isSimulated ? 'Simulated Fallback' : `Model: ${liveResult.modelVersion || 'RF-Hydro-v2.4'}`}</span>
              <span className="text-emerald-400 font-mono">
                {liveResult.isSimulated ? 'Mode: Offline Cache' : 'Status: Live TreeSHAP'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatIfSimulator;

