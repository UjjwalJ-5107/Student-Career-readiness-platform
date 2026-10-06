import React from 'react';

/**
 * SuccessScoreRing
 * Renders the Header Metric: "Student Success Score" (e.g. 74/100)
 * featuring an animated dynamic SVG circular progress ring and state indicator.
 */
export default function SuccessScoreRing({ score = 74, max = 100, size = 160, strokeWidth = 14 }) {
  // Clamping score between 0 and max
  const normalizedScore = Math.max(0, Math.min(score, max));
  const percentage = Math.round((normalizedScore / max) * 100);

  // SVG Geometry
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine dynamic ring color and status label
  let ringColor = 'stroke-indigo-500';
  let glowColor = 'rgba(99, 102, 241, 0.25)';
  let statusBadge = { text: 'Strong Benchmark', bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' };

  if (percentage >= 75) {
    ringColor = 'stroke-emerald-500';
    glowColor = 'rgba(16, 185, 129, 0.25)';
    statusBadge = { text: 'High Readiness', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
  } else if (percentage >= 60) {
    ringColor = 'stroke-amber-400';
    glowColor = 'rgba(245, 158, 11, 0.25)';
    statusBadge = { text: 'On Track — Action Required', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
  } else {
    ringColor = 'stroke-rose-500';
    glowColor = 'rgba(239, 68, 68, 0.25)';
    statusBadge = { text: 'Attention Critical', bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20' };
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-gradient-to-br from-slate-800/90 via-slate-850/80 to-slate-900/90 border border-slate-700/60 shadow-xl backdrop-blur-xl relative overflow-hidden group">
      
      {/* Background ambient glow */}
      <div 
        className="absolute -top-12 -left-12 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-700"
        style={{ backgroundColor: glowColor }}
      />

      {/* SVG Radial Ring */}
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          {/* Background track circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-800"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress colored circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className={`${ringColor} transition-all duration-1000 ease-out`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
          <div className="flex items-baseline">
            <span className="text-4xl font-extrabold tracking-tight text-white font-mono">{normalizedScore}</span>
            <span className="text-slate-400 text-sm font-semibold ml-0.5">/{max}</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mt-0.5">Score</span>
        </div>
      </div>

      {/* Content description */}
      <div className="flex-1 text-center sm:text-left space-y-2">
        <div className="inline-flex items-center gap-2">
          <span className="text-xs uppercase font-bold tracking-widest text-indigo-400">Blueprint Primary Metric</span>
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${statusBadge.bg}`}>
            {statusBadge.text}
          </span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-white">
          STUDENT SUCCESS SCORE: <span className="text-indigo-400">{score}/{max}</span>
        </h2>

        <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
          Aggregated multi-dimensional readiness index evaluated across your historical academic progression, internal assessments, technical skill evidence, and attendance compliance.
        </p>
      </div>

    </div>
  );
}
