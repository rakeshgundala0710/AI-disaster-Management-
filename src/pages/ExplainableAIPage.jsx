import React, { useState, useEffect, useMemo } from 'react';
import {
  BrainCircuit,
  Sliders,
  HelpCircle,
  FileCheck2,
  TrendingUp,
  AlertTriangle,
  Layers,
  Info,
  CheckCircle2
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import { explainPrediction, simulatePrediction } from '../services/predictionService';
import ShapWaterfallChart from '../components/xai/ShapWaterfallChart';
import WhatIfSimulator from '../components/xai/WhatIfSimulator';
import FeatureImportanceChart from '../components/prediction/FeatureImportanceChart';
import SeverityBadge from '../components/common/SeverityBadge';
import { useSearchParams } from 'react-router-dom';

const ExplainableAIPage = () => {
  const { disasters } = useDisaster();
  const [searchParams] = useSearchParams();
  const requestedIncidentId = searchParams.get('incidentId');

  // Active Incident Selection for deep dive
  const [selectedIncidentId, setSelectedIncidentId] = useState(
    requestedIncidentId || disasters[0]?.id || 'DIS-2026-001'
  );

  const activeDisaster = disasters.find((d) => d.id === selectedIncidentId) || disasters[0];

  // Instant fallback while live TreeSHAP loads
  const fallbackResult = useMemo(() => {
    if (!activeDisaster) return null;
    return simulatePrediction({
      disasterType: activeDisaster.type,
      location: activeDisaster.location,
      magnitude: activeDisaster.magnitude || 0,
      rainfallLevel: activeDisaster.rainfallLevel || 0,
      windSpeed: activeDisaster.windSpeed || 0,
      populationDensity: activeDisaster.populationDensity || 400,
      infrastructureDamage: activeDisaster.infrastructureDamage || 50,
      peopleAffected: activeDisaster.peopleAffected || 50000
    });
  }, [activeDisaster]);

  const [xaiResult, setXaiResult] = useState(fallbackResult);

  useEffect(() => {
    if (!activeDisaster) return;
    let cancelled = false;
    setXaiResult(fallbackResult);

    explainPrediction({
      disasterType: activeDisaster.type,
      location: activeDisaster.location,
      magnitude: activeDisaster.magnitude || 0,
      rainfallLevel: activeDisaster.rainfallLevel || 0,
      windSpeed: activeDisaster.windSpeed || 0,
      populationDensity: activeDisaster.populationDensity || 400,
      infrastructureDamage: activeDisaster.infrastructureDamage || 50,
      peopleAffected: activeDisaster.peopleAffected || 50000
    }).then((res) => {
      if (!cancelled && res) {
        setXaiResult(res);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeDisaster, fallbackResult]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <BrainCircuit className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              Explainable AI (XAI) & Interpretability Command
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Deconstruct black-box severity predictions with TreeSHAP additive feature attributions and counterfactual reasoning
          </p>
        </div>

        {/* Live vs Simulated XAI Notice Badge */}
        <div className="flex items-center gap-2">
          {xaiResult && !xaiResult.isSimulated ? (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-semibold">Live TreeSHAP ({xaiResult.modelVersion || 'RF-Hydro-v2.4'}):</span>
              <span className="text-[11px] text-emerald-700">Additive verification active</span>
            </div>
          ) : (
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="font-semibold">Simulated XAI Fallback:</span>
              <span className="text-[11px] text-amber-700">Connecting to Python TreeSHAP endpoint</span>
            </div>
          )}
        </div>
      </div>

      {/* Incident Switcher Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase text-slate-400">
            Inspect Active Incident:
          </span>
          <select
            value={selectedIncidentId}
            onChange={(e) => setSelectedIncidentId(e.target.value)}
            className="text-xs font-semibold rounded-xl border border-slate-200 p-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          >
            {disasters.map((d) => (
              <option key={d.id} value={d.id}>
                [{d.severity.toUpperCase()}] {d.title} - {d.location}
              </option>
            ))}
          </select>
        </div>

        {activeDisaster && (
          <div className="flex items-center gap-2">
            <SeverityBadge severity={activeDisaster.severity} size="md" pulse={activeDisaster.severity === 'Critical'} />
            <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
              Risk: {xaiResult?.riskScore}/100
            </span>
            <span className="text-xs font-medium text-slate-500">
              {xaiResult?.confidence}% Confidence
            </span>
          </div>
        )}
      </div>

      {/* Narrative Card: Human-Readable Justification */}
      {xaiResult && (
        <div className="bg-gradient-to-r from-slate-900 via-navy-900 to-slate-900 rounded-2xl p-6 text-white shadow-md border border-slate-800">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-2">
            <BrainCircuit className="w-4 h-4" />
            <span>AI Incident Rationale & Decision Tree Justification</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed font-normal">
            {xaiResult.explanationText}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Primary Risk Accelerators</span>
              <span className="font-semibold text-rose-400">
                {xaiResult.topFactors.map((f) => f.feature).slice(0, 2).join(', ')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Mitigating Environmental Buffers</span>
              <span className="font-semibold text-emerald-400">
                {xaiResult.mitigatingFactors.length > 0
                  ? xaiResult.mitigatingFactors.map((f) => f.feature).join(', ')
                  : 'Minimal topological buffers'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Auditability Verification</span>
              <span className="font-mono text-slate-300">SHAP Shapley Values (Additive)</span>
            </div>
          </div>
        </div>
      )}

      {/* SHAP Waterfall Chart */}
      {xaiResult && (
        <ShapWaterfallChart
          shapData={xaiResult.shapContributions}
          baseValue={xaiResult.baseValue}
          finalScore={xaiResult.riskScore}
          severity={xaiResult.severity}
        />
      )}

      {/* Feature Importance Grid */}
      {xaiResult && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Ensemble Feature Importance (Global vs Local)
              </h3>
              <p className="text-xs text-slate-500">
                Comparison of overall model weight allocation across sensory indicators
              </p>
            </div>
          </div>
          <FeatureImportanceChart data={xaiResult.featureImportance} />
        </div>
      )}

      {/* Interactive What-If Scenario Sandbox */}
      <div>
        <WhatIfSimulator />
      </div>
    </div>
  );
};

export default ExplainableAIPage;

