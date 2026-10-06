import React from 'react';
import { Award, AlertTriangle, ArrowRight, Zap, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * StrengthGapPills
 * Renders the Blueprint Page 9 focal insights:
 * - "Top Strength: Java"
 * - "Top Gap: DSA"
 */
export default function StrengthGapPills({
  topStrength = 'Java',
  strengthDetails = 'Verified across multiple projects and OOP assessments with 90%+ percentile',
  topGap = 'DSA',
  gapDetails = 'Identified lower score in array & dynamic programming diagnostic module',
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      
      {/* Top Strength Pill Card */}
      <div className="flex flex-col justify-between p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-800/60 to-slate-900/60 border border-emerald-500/30 shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Core Competency</span>
              <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                Top Strength: <span className="text-emerald-400">{topStrength}</span>
              </h3>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            Validated
          </span>
        </div>

        <p className="mt-3 text-xs text-slate-300 leading-relaxed">
          {strengthDetails}
        </p>

        <div className="mt-4 pt-3 border-t border-emerald-500/10 flex items-center justify-between text-xs text-emerald-400 font-medium">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" /> High Placement Advantage
          </span>
          <Link to="/profile" className="hover:underline flex items-center gap-1 text-slate-400 hover:text-white">
            View Skills <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Top Gap Pill Card */}
      <div className="flex flex-col justify-between p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-800/60 to-slate-900/60 border border-amber-500/30 shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Critical Growth Area</span>
              <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                Top Gap: <span className="text-amber-400">{topGap}</span>
              </h3>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
            Priority High
          </span>
        </div>

        <p className="mt-3 text-xs text-slate-300 leading-relaxed">
          {gapDetails}
        </p>

        <div className="mt-4 pt-3 border-t border-amber-500/10 flex items-center justify-between text-xs text-amber-400 font-medium">
          <span className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" /> Remediation Plan Assigned
          </span>
          <a href="#action-plan" className="hover:underline flex items-center gap-1 text-slate-400 hover:text-white">
            See Action Checklist <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </div>

    </div>
  );
}
