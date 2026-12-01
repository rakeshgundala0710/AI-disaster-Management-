import React, { useState } from 'react';
import {
  Cpu,
  BrainCircuit,
  Sparkles,
  ArrowRight,
  RotateCcw,
  AlertTriangle,
  Flame,
  CheckCircle,
  HelpCircle,
  FileText
} from 'lucide-react';
import { predictSeverity } from '../services/predictionService';
import PredictionResultCard from '../components/prediction/PredictionResultCard';

const PRESET_SCENARIOS = [
  {
    name: 'Super Cyclone Threat (East Coast)',
    data: {
      disasterType: 'Cyclone',
      location: 'Ganjam & Puri Coastal Districts, Odisha',
      magnitude: 4.8,
      rainfallLevel: 310,
      windSpeed: 195,
      populationDensity: 740,
      infrastructureDamage: 85,
      peopleAffected: 380000
    }
  },
  {
    name: 'Glacial Dam Breach & Flood',
    data: {
      disasterType: 'Flood',
      location: 'Upper Alaknanda Valley, Uttarakhand',
      magnitude: 0,
      rainfallLevel: 280,
      windSpeed: 40,
      populationDensity: 290,
      infrastructureDamage: 80,
      peopleAffected: 72000
    }
  },
  {
    name: 'Industrial Earthquake Mw 6.2',
    data: {
      disasterType: 'Earthquake',
      location: 'Kutch Industrial Corridor, Gujarat',
      magnitude: 6.2,
      rainfallLevel: 0,
      windSpeed: 15,
      populationDensity: 620,
      infrastructureDamage: 68,
      peopleAffected: 110000
    }
  },
  {
    name: 'Localized Urban Drain Overspill',
    data: {
      disasterType: 'Flood',
      location: 'Suburban Tech Park Basin, Bengaluru',
      magnitude: 0,
      rainfallLevel: 75,
      windSpeed: 20,
      populationDensity: 8500,
      infrastructureDamage: 12,
      peopleAffected: 8500
    }
  }
];

const PredictionPage = () => {
  const [formData, setFormData] = useState({
    disasterType: 'Flood',
    location: 'Brahmaputra River Sector 5',
    magnitude: 0,
    rainfallLevel: 240,
    windSpeed: 45,
    populationDensity: 520,
    infrastructureDamage: 60,
    peopleAffected: 65000
  });

  const [isLoading, setIsLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'location' || name === 'disasterType' ? value : Number(value)
    }));
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await predictSeverity(formData);
      setTimeout(() => {
        setPredictionResult(result);
        setIsLoading(false);
      }, 500); // Smooth tactical inference latency feel
    } catch (err) {
      console.error(err);
      setIsLoading(false);
    }
  };

  const handlePreload = (scenario) => {
    setFormData(scenario.data);
    setPredictionResult(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <Cpu className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              AI Disaster Severity Prediction Engine
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit field sensory telemetry and environmental factors to generate probabilistic severity classifications with explainable weights
          </p>
        </div>

        {/* Preset quick test dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Preload Scenario:</span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_SCENARIOS.map((sc, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handlePreload(sc)}
                className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
              >
                {sc.name.split(' ')[0]} {sc.name.split(' ')[1]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Form Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Telemetry Input Parameters</h3>
              <p className="text-xs text-slate-500">Provide real-time or simulated meteorological readings</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              Scikit-XGB / SHAP
            </span>
          </div>

          <form onSubmit={handlePredict} className="space-y-3.5 text-xs">
            {/* Disaster Type */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Disaster Hazard Classification *
              </label>
              <select
                name="disasterType"
                value={formData.disasterType}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-semibold"
              >
                <option value="Flood">Flood (Riverine / Flash)</option>
                <option value="Heavy Rainfall">Heavy Rainfall (Severe Precipitation / Runoff)</option>
                <option value="Cyclone">Cyclone (Tropical Storm / Super Cyclone)</option>
                <option value="Earthquake">Earthquake (Tectonic Seismic Shock)</option>
                <option value="Landslide">Landslide (Debris Flow / Mudslide)</option>
              </select>
            </div>

            {/* Target Location */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Geographic Location / Incident Zone *
              </label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Puri Coastal Belt, Odisha"
                className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            {/* Magnitude (Only for Earthquake) */}
            {formData.disasterType === 'Earthquake' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Seismic Magnitude (Moment Scale Mw) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="9.5"
                  name="magnitude"
                  value={formData.magnitude}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            )}

            {/* Rainfall & Wind Speed */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Rainfall Level (mm / 24h) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="600"
                  name="rainfallLevel"
                  required
                  value={formData.rainfallLevel}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Wind Speed (km/h) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="300"
                  name="windSpeed"
                  required
                  value={formData.windSpeed}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            </div>

            {/* Population Density & Infrastructure Damage */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Population Density (/km²) *
                </label>
                <input
                  type="number"
                  min="0"
                  name="populationDensity"
                  required
                  value={formData.populationDensity}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Infrastructure Damage (%) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  name="infrastructureDamage"
                  required
                  value={formData.infrastructureDamage}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            </div>

            {/* People Affected */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Estimated Civilians in Impact Footprint *
              </label>
              <input
                type="number"
                min="0"
                name="peopleAffected"
                required
                value={formData.peopleAffected}
                onChange={handleChange}
                placeholder="e.g. 50,000"
                className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            {/* Predict Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-rose-600/30 transition-all hover:shadow-md cursor-pointer mt-2"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Calculating Model Attribution...</span>
                </div>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Execute AI Severity Prediction</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Prediction Output Display */}
        <div className="lg:col-span-7">
          {predictionResult ? (
            <PredictionResultCard result={predictionResult} />
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center flex flex-col items-center justify-center space-y-4 min-h-[460px]">
              <div className="p-4 rounded-2xl bg-rose-50 text-rose-600 ring-8 ring-rose-50/50">
                <BrainCircuit className="w-10 h-10 animate-pulse" />
              </div>
              <div className="max-w-sm space-y-1">
                <h3 className="font-bold text-slate-900 text-base">Awaiting Inference Run</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enter hazard telemetry on the left or select a preset scenario, then click <strong className="text-slate-800">"Execute AI Severity Prediction"</strong> to view real-time confidence, risk score gauge, and SHAP drivers.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictionPage;

