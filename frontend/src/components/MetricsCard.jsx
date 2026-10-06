import React from 'react';
import { TrendingUp, TrendingDown, Minus, Cpu, ShieldCheck } from 'lucide-react';

/**
 * MetricsCard
 * Reusable card supporting:
 * 1. Prediction Card: "Predicted Next CGPA: 8.2" + Model Version badge (e.g. academic-rf-v1.0)
 * 2. Readiness Card: "Placement Readiness: 74%" + Trend indicator (↑ Improving)
 */
export default function MetricsCard({
  title,
  value,
  subValue,
  badgeText,
  badgeIcon = 'cpu',
  trend,
  trendLabel,
  trendDirection = 'up',
  footerNote,
  icon: Icon,
  accentColor = 'indigo',
}) {
  const accentClasses = {
    indigo: 'border-indigo-500/20 bg-indigo-500/5 text-indigo-400',
    emerald: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400',
    amber: 'border-amber-500/20 bg-amber-500/5 text-amber-400',
    purple: 'border-purple-500/20 bg-purple-500/5 text-purple-400',
  };

  return (
    <div className="flex flex-col justify-between p-6 rounded-2xl bg-slate-850/80 bg-slate-800/60 border border-slate-700/60 shadow-lg backdrop-blur-md hover:border-slate-650 transition-all group">
      
      {/* Top Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold tracking-tight text-white font-mono">{value}</span>
            {subValue && <span className="text-sm font-semibold text-slate-400">{subValue}</span>}
          </div>
        </div>

        {Icon && (
          <div className={`p-3 rounded-xl border ${accentClasses[accentColor] || accentClasses.indigo}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {/* Badges / Meta Info */}
      <div className="mt-4 pt-4 border-t border-slate-700/50 flex flex-wrap items-center justify-between gap-2 text-xs">
        
        {/* Model Version Badge */}
        {badgeText && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-300 font-mono">
            {badgeIcon === 'cpu' ? <Cpu className="w-3.5 h-3.5 text-indigo-400" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
            <span>Model: {badgeText}</span>
          </div>
        )}

        {/* Trend Indicator */}
        {trendLabel && (
          <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
            {trendDirection === 'up' && <TrendingUp className="w-4 h-4 animate-bounce" />}
            {trendDirection === 'down' && <TrendingDown className="w-4 h-4 text-rose-400" />}
            {trendDirection === 'flat' && <Minus className="w-4 h-4 text-slate-400" />}
            <span>{trend || '↑'} {trendLabel}</span>
          </div>
        )}
      </div>

      {/* Footer Note */}
      {footerNote && (
        <p className="mt-3 text-[11px] text-slate-400 leading-relaxed italic">
          {footerNote}
        </p>
      )}

    </div>
  );
}
