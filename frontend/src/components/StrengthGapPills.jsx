import React from 'react';
import { Award, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * StrengthGapPills
 * Displays the student's top verified strength and top priority skill gap.
 */
export default function StrengthGapPills({
  topStrength = 'Java',
  strengthDetails = 'Verified across multiple projects and object-oriented assessments.',
  topGap = 'DSA',
  gapDetails = 'Lower score recorded in arrays and dynamic programming diagnostic module.',
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Top Strength */}
      <div className="flex flex-col justify-between p-5 rounded-lg bg-white border border-[#E4E4E7]">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#15803D]">
              <Award className="w-4 h-4" strokeWidth={1.75} />
              <span>Primary Strength</span>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-[#15803D] border border-emerald-200">
              Validated
            </span>
          </div>

          <h3 className="font-serif text-xl text-[#18181B] mt-2">{topStrength}</h3>
          <p className="mt-1.5 text-xs text-[#52525B] leading-relaxed">{strengthDetails}</p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E4E4E7] flex items-center justify-between text-xs">
          <span className="text-[#52525B]">Portfolio & coursework evidence</span>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline"
          >
            <span>View skills</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Top Gap */}
      <div className="flex flex-col justify-between p-5 rounded-lg bg-white border border-[#E4E4E7]">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B45309]">
              <AlertTriangle className="w-4 h-4" strokeWidth={1.75} />
              <span>Skill Gap</span>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-[#B45309] border border-amber-200">
              Priority focus
            </span>
          </div>

          <h3 className="font-serif text-xl text-[#18181B] mt-2">{topGap}</h3>
          <p className="mt-1.5 text-xs text-[#52525B] leading-relaxed">{gapDetails}</p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E4E4E7] flex items-center justify-between text-xs">
          <span className="text-[#52525B]">Included in weekly checklist</span>
          <a
            href="#action-plan"
            className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline"
          >
            <span>View checklist</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
