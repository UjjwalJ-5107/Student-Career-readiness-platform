import React from 'react';

/**
 * SuccessScoreRing
 * Renders the primary Career Readiness Score inside a crisp editorial surface.
 */
export default function SuccessScoreRing({ score = 74, max = 100, size = 128, strokeWidth = 10 }) {
  const normalizedScore = Math.max(0, Math.min(score, max));
  const percentage = Math.round((normalizedScore / max) * 100);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let ringColor = 'stroke-[#1E3A8A]';
  let statusBadge = {
    text: 'Strong benchmark',
    style: 'bg-[#F8F9FA] text-[#1E3A8A] border-[#E4E4E7]',
  };

  if (percentage >= 75) {
    ringColor = 'stroke-[#15803D]';
    statusBadge = {
      text: 'High readiness',
      style: 'bg-emerald-50 text-[#15803D] border-emerald-200',
    };
  } else if (percentage >= 60) {
    ringColor = 'stroke-[#B45309]';
    statusBadge = {
      text: 'On track — gaps remain',
      style: 'bg-amber-50 text-[#B45309] border-amber-200',
    };
  } else {
    ringColor = 'stroke-[#B91C1C]';
    statusBadge = {
      text: 'Needs attention',
      style: 'bg-red-50 text-[#B91C1C] border-red-200',
    };
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-5 sm:p-6 rounded-lg bg-white border border-[#E4E4E7]">
      {/* SVG Ring */}
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-[#E4E4E7]"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className={`${ringColor} transition-all duration-700 ease-out`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
          <div className="flex items-baseline">
            <span className="font-serif text-3xl text-[#18181B] tabular-nums">
              {normalizedScore}
            </span>
            <span className="text-xs text-[#52525B] ml-0.5">/{max}</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="flex-1 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
          <h2 className="font-serif text-xl sm:text-2xl text-[#18181B] tracking-tight">
            Career Readiness Score
          </h2>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${statusBadge.style}`}>
            {statusBadge.text}
          </span>
        </div>

        <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed max-w-2xl">
          Combined readiness index calculated from semester CGPA progression, class attendance, diagnostic assessment scores, and verified project evidence.
        </p>
      </div>
    </div>
  );
}
