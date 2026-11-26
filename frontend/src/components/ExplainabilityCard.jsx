import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Explainability breakdown component visualizing feature attribution impact
 * for next-semester CGPA and placement readiness models.
 */
export default function ExplainabilityCard({
  title = 'Score Breakdown & Key Drivers',
  subtitle = 'Factors contributing positively or negatively to this estimate',
  attributions = {},
  topPositive = null,
  topNegative = null,
  unit = 'impact',
}) {
  const entries = Object.entries(attributions || {});

  if (entries.length === 0) {
    return (
      <div className="p-5 rounded-lg bg-white border border-[#E4E4E7] text-xs text-[#52525B]">
        Factor breakdown will appear after an evaluation run.
      </div>
    );
  }

  const maxAbs = Math.max(...entries.map(([, v]) => Math.abs(Number(v) || 0)), 1);

  return (
    <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
      <div className="pb-3.5 mb-4 border-b border-[#E4E4E7]">
        <h3 className="font-serif text-base text-[#18181B]">{title}</h3>
        <p className="text-xs text-[#52525B] mt-0.5">{subtitle}</p>
      </div>

      {(topPositive || topNegative) && (
        <div className="flex flex-wrap gap-2 mb-4 text-xs">
          {topPositive && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-[#15803D]">
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>
                Strongest driver: <strong>{topPositive}</strong>
              </span>
            </div>
          )}
          {topNegative && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-50 border border-red-200 text-[#B91C1C]">
              <TrendingDown className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>
                Area to improve: <strong>{topNegative}</strong>
              </span>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 text-xs">
        {entries.map(([feature, val]) => {
          const num = Number(val) || 0;
          const isPositive = num >= 0;
          const pct = Math.min(100, (Math.abs(num) / maxAbs) * 100);

          return (
            <div key={feature} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#18181B]">{feature}</span>
                <span
                  className={`font-mono font-medium tabular-nums ${
                    isPositive ? 'text-[#15803D]' : 'text-[#B91C1C]'
                  }`}
                >
                  {isPositive ? `+${num}` : num} {unit}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F8F9FA] border border-[#E4E4E7] overflow-hidden flex">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isPositive ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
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
