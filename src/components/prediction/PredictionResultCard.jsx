import React, { useState } from 'react';
import {
  BrainCircuit,
  TrendingUp,
  AlertOctagon,
  ArrowRight,
  Boxes,
  PlusCircle,
  CheckCircle,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import SeverityGauge from './SeverityGauge';
import FeatureImportanceChart from './FeatureImportanceChart';
import SeverityBadge from '../common/SeverityBadge';
import { useNavigate } from 'react-router-dom';
import { useDisaster } from '../../context/DisasterContext';

const PredictionResultCard = ({ result, onSaveAsIncident }) => {
  const navigate = useNavigate();
  const { addDisaster } = useDisaster();
  const [isSaved, setIsSaved] = useState(false);

  if (!result) return null;

  const handleSaveIncident = async () => {
    if (isSaved) return;
    const newDisaster = {
      title: `${result.disasterType} Alert - ${result.location || 'Tactical Sector'}`,
      type: result.disasterType,
      severity: result.severity,
      riskScore: result.riskScore,
      location: result.location || 'Operational Zone 4',
      region: 'Central Sector',
      coordinates: [21.5, 80.5],
      peopleAffected: result.peopleAffected || 45000,
      magnitude: result.magnitude || 0,
      rainfallLevel: result.rainfallLevel || 120,
      windSpeed: result.windSpeed || 65,
      populationDensity: result.populationDensity || 600,
      infrastructureDamage: result.infrastructureDamage || 45,
      isSimulated: Boolean(result.isSimulated),
      description: result.explanationText,
      recommendedActions: [
        'Deploy designated district response teams',
        'Issue Level-3 civilian mobile alerts',
        'Pre-stage temporary sheltering pods'
      ]
    };

    await addDisaster(newDisaster);
    setIsSaved(true);
    if (onSaveAsIncident) onSaveAsIncident(newDisaster);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 space-y-6 animate-fade-in">
      {/* Header status */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <BrainCircuit className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-slate-900">
              AI Severity Prediction Output
            </h3>
            {result.isSimulated ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                SIMULATED XAI MODEL
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                LIVE ML: {result.modelVersion || 'RF-Hydro-v2.4'}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluated for {result.disasterType} at {result.location || 'Target Location'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SeverityBadge severity={result.severity} size="lg" pulse={result.severity === 'Critical'} />
        </div>
      </div>

      {/* Main Metric Row: Gauge + Key Drivers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Visual Gauge */}
        <div className="lg:col-span-5 flex justify-center">
          <SeverityGauge
            score={result.riskScore}
            severity={result.severity}
            confidence={result.confidence}
          />
        </div>

        {/* Right: Key Factors Breakdown */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Top Influencing Predictors
            </h4>
            <span className="text-[11px] text-slate-400">SHAP Additive Contribution</span>
          </div>

          <div className="space-y-2">
            {result.topFactors?.map((factor, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-900 block">{factor.feature}</span>
                  <span className="text-[11px] text-slate-500">{factor.description || 'Assessed value: ' + factor.value}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900 block">{factor.value}</span>
                  <span
                    className={`text-[11px] font-bold ${
                      factor.shapValue >= 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {factor.shapValue >= 0 ? `+${factor.shapValue} pts` : `${factor.shapValue} pts`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Importance Bar Chart */}
      <div className="border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Feature Importance Distribution</h4>
            <p className="text-xs text-slate-500">Relative weight assigned by the machine learning ensemble</p>
          </div>
        </div>
        <FeatureImportanceChart data={result.featureImportance} />
      </div>

      {/* AI-Generated Explanation Section */}
      <div className="rounded-xl bg-slate-900 p-4 text-white shadow-inner">
        <div className="flex items-center gap-2 mb-2">
          <BrainCircuit className="w-4 h-4 text-rose-400" />
          <h4 className="text-xs font-bold tracking-wider uppercase text-rose-300">
            Explainable AI (XAI) Synthesis
          </h4>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed font-normal">
          {result.explanationText}
        </p>
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
          <span>Inference Engine: Random Forest / XGBoost Regressor</span>
          <span className="text-emerald-400 font-mono">Convergence: Optimal</span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={() => navigate(`/xai?score=${result.riskScore}&type=${result.disasterType}`)}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <BrainCircuit className="w-4 h-4 text-purple-600" />
          <span>Inspect Deep SHAP Attribution</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveIncident}
            disabled={isSaved}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              isSaved
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isSaved ? (
              <>
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Incident Logged</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Save as Active Incident</span>
              </>
            )}
          </button>

          <button
            onClick={() => navigate('/resources')}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-rose-600/30 transition-colors"
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>Mobilize Emergency Resources</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PredictionResultCard;

