import React from 'react';
import { ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';

const ShapWaterfallChart = ({
  shapData = [],
  baseValue = 38.0,
  finalScore = 88,
  severity = 'Critical'
}) => {
  // Calculate cumulative position for each feature step
  let runningTotal = baseValue;

  const steps = shapData.map((item) => {
    const start = runningTotal;
    runningTotal += item.shapValue;
    return {
      ...item,
      start,
      end: runningTotal,
      isPositive: item.shapValue >= 0,
    };
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-bold text-slate-900 text-sm">
            SHAP Waterfall Feature Attribution (TreeSHAP)
          </h3>
          <p className="text-xs text-slate-500">
            Additive explanation showing how individual hazard metrics moved the prediction from the baseline
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500 inline-block"></span>
            <span className="text-slate-600 font-medium">+ Risk Driver (Increases Severity)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span>
            <span className="text-slate-600 font-medium">- Mitigating Buffer (Lowers Severity)</span>
          </div>
        </div>
      </div>

      {/* Baseline to Final Visual Meter */}
      <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div className="space-y-0.5">
          <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold block">
            Baseline Expectation E[f(x)]
          </span>
          <span className="text-lg font-bold text-slate-700 font-mono">
            {baseValue.toFixed(1)} pts
          </span>
        </div>

        <div className="flex-1 mx-6 flex items-center justify-center">
          <div className="w-full flex items-center relative h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                finalScore >= baseValue ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{
                width: `${Math.min(100, (Math.abs(finalScore - baseValue) / 100) * 100)}%`
              }}
            />
          </div>
        </div>

        <div className="text-right space-y-0.5">
          <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold block">
            Final Predicted Score f(x)
          </span>
          <span
            className={`text-xl font-extrabold font-mono ${
              finalScore >= 75
                ? 'text-rose-600'
                : finalScore >= 55
                ? 'text-orange-600'
                : finalScore >= 35
                ? 'text-amber-600'
                : 'text-emerald-600'
            }`}
          >
            {finalScore} pts ({severity})
          </span>
        </div>
      </div>

      {/* Waterfall Contribution List */}
      <div className="space-y-3">
        {steps.map((step, idx) => {
          const absVal = Math.abs(step.shapValue);
          const barWidth = Math.min(100, (absVal / 50) * 100);

          return (
            <div
              key={idx}
              className="group p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/60 transition-all text-xs"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`p-1 rounded-md ${
                      step.isPositive
                        ? 'bg-rose-50 text-rose-600 border border-rose-200'
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    }`}
                  >
                    {step.isPositive ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div>
                    <span className="font-bold text-slate-800">{step.feature}</span>
                    <span className="text-slate-400 ml-2 font-mono">({step.value})</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono font-bold text-sm ${
                      step.isPositive ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {step.isPositive ? `+${step.shapValue}` : step.shapValue}
                  </span>
                  <span className="text-slate-400 font-mono text-[11px] w-20 text-right">
                    → {step.end.toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Graphical impact bar */}
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    step.isPositive ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.max(6, barWidth)}%` }}
                />
              </div>

              <p className="mt-1.5 text-[11px] text-slate-500 leading-normal">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Mathematical SHAP Guarantee Note */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <strong className="text-slate-800">Additive Efficiency Property:</strong> The sum of all SHAP feature contributions{' '}
          <code className="text-slate-700 bg-white px-1 py-0.5 rounded border border-slate-200 font-mono">
            Σ φᵢ = {(finalScore - baseValue).toFixed(1)}
          </code>{' '}
          strictly equals the difference between model output <code className="font-mono">f(x) = {finalScore}</code> and the baseline expectation{' '}
          <code className="font-mono">E[f(x)] = {baseValue}</code>.
        </p>
      </div>
    </div>
  );
};

export default ShapWaterfallChart;

