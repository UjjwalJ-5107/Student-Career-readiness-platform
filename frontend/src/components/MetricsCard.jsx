import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * MetricsCard
 * Editorial KPI card for predicted CGPA and placement readiness.
 */
export default function MetricsCard({
  title,
  value,
  subValue,
  badgeText,
  trend,
  trendLabel,
  trendDirection = 'up',
  footerNote,
  icon: Icon,
}) {
  const trendColor =
    trendDirection === 'up'
      ? 'text-[#15803D]'
      : trendDirection === 'down'
      ? 'text-[#B91C1C]'
      : 'text-[#52525B]';

  return (
    <div className="flex flex-col justify-between p-5 rounded-lg bg-white border border-[#E4E4E7]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#52525B]">{title}</p>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-serif text-3xl text-[#18181B] tracking-tight tabular-nums">
              {value}
            </span>
            {subValue && (
              <span className="text-xs font-medium text-[#52525B]">{subValue}</span>
            )}
          </div>
        </div>

        {Icon && (
          <Icon className="w-4 h-4 text-[#52525B] mt-0.5 flex-shrink-0" strokeWidth={1.75} />
        )}
      </div>

      {(badgeText || trendLabel) && (
        <div className="mt-4 pt-3 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2 text-xs">
          {badgeText && (
            <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#E4E4E7] text-[#52525B] font-mono text-[11px]">
              {badgeText}
            </span>
          )}

          {trendLabel && (
            <div className={`inline-flex items-center gap-1 font-medium ${trendColor}`}>
              {trendDirection === 'up' && <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.75} />}
              {trendDirection === 'down' && <TrendingDown className="w-3.5 h-3.5" strokeWidth={1.75} />}
              {trendDirection === 'flat' && <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />}
              <span>{trendLabel}</span>
            </div>
          )}
        </div>
      )}

      {footerNote && (
        <p className="mt-2.5 text-xs text-[#52525B] leading-relaxed">
          {footerNote}
        </p>
      )}
    </div>
  );
}
