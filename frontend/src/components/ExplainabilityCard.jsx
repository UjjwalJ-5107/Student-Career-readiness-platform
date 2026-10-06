import React from 'react';
import { Sparkles, TrendingUp, TrendingDown, HelpCircle } from 'lucide-react';

/**
 * Explainability breakdown component visualizing feature attribution impact
 * for next-semester CGPA and placement readiness models.
 */
export default function ExplainabilityCard({
  title = 'AI Feature Attributions & Impact Factors',
  subtitle = 'Understand why the machine learning models reached this prediction',
  attributions = {},
  topPositive = null,
  topNegative = null,
  unit = 'impact',
}) {
  const entries = Object.entries(attributions || {});

  if (entries.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-750 text-xs text-slate-400 italic">
        Explainability attributes will populate upon next AI evaluation run.
      </div>
    );
  }

  // Find maximum absolute value to normalize progress bar
  const maxAbs = Math.max(...entries.map(([, v]) => Math.abs(Number(v) || 0)), 1);

  return (
    <div className="p-6 rounded-2xl bg-slate-850/80 bg-slate-800/70 border border-slate-700/60 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700/50">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">{title}</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </div>

      {/* Driver summary tags */}
      {(topPositive || topNegative) && (
        <div className="flex flex-wrap gap-2.5 mb-5 text-xs">
          {topPositive && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Strongest Catalyst: <strong>{topPositive}</strong>
              </span>
            </div>
          )}
          {topNegative && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300">
              <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
              <span>
                Primary Remediation Area: <strong>{topNegative}</strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Feature attribution waterfall bars */}
      <div className="space-y-3.5 text-xs">
        {entries.map(([feature, val]) => {
          const num = Number(val) || 0;
          const isPositive = num >= 0;
          const pct = Math.min(100, (Math.abs(num) / maxAbs) * 100);

          return (
            <div key={feature} className="space-y-1">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-medium text-slate-200">{feature}</span>
                <span
                  className={`font-mono font-bold ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? `+${num}` : num} {unit}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden flex">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isPositive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-gradient-to-r from-rose-500 to-amber-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
