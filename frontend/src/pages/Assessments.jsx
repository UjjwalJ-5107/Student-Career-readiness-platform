import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { assessmentAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { Plus, Info, X } from 'lucide-react';

const CATEGORY_BENCHMARKS = {
  DSA: { target: 75, desc: 'Arrays, trees, graphs, dynamic programming, and complexity analysis.' },
  DBMS: { target: 70, desc: 'SQL joins, normalization, ACID transactions, and indexing.' },
  Aptitude: { target: 80, desc: 'Quantitative, logical reasoning, and verbal comprehension.' },
  'Core CS': { target: 70, desc: 'Operating systems, computer networks, and object-oriented design.' },
};

export default function Assessments() {
  const { isDemoMode } = useAuth();
  const { success, error } = useToast();

  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formCategory, setFormCategory] = useState('DSA');
  const [formScore, setFormScore] = useState(65);
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);

  const loadAssessments = useCallback(async () => {
    if (isDemoMode) {
      setAssessments(BLUEPRINT_MOCK_DATA.assessments || []);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await assessmentAPI.getMyAssessments();
      if (data && data.length > 0) {
        setAssessments(data);
      } else {
        setAssessments(BLUEPRINT_MOCK_DATA.assessments || []);
      }
    } catch (err) {
      console.warn('Failed to fetch assessments from API, using defaults:', err);
      setAssessments(BLUEPRINT_MOCK_DATA.assessments || []);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    loadAssessments();
  }, [loadAssessments]);

  const handleAddAssessment = async (e) => {
    e.preventDefault();
    const scoreVal = parseFloat(formScore);
    if (isNaN(scoreVal) || scoreVal < 0 || scoreVal > 100) {
      error('Score must be a valid percentage between 0 and 100.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        category: formCategory,
        score: scoreVal,
        assessmentDate: formDate ? `${formDate}T10:00:00` : new Date().toISOString(),
      };

      if (!isDemoMode) {
        await assessmentAPI.addAssessment(payload);
        success(`${formCategory} assessment (${scoreVal}%) recorded.`);
        await loadAssessments();
      } else {
        const newEntry = {
          id: Date.now(),
          category: formCategory,
          score: scoreVal,
          date: formDate,
        };
        setAssessments((prev) => [newEntry, ...prev]);
        success(`Recorded ${formCategory} assessment (${scoreVal}%).`);
      }
      setShowAddModal(false);
    } catch (err) {
      error(err.response?.data?.message || 'Failed to submit assessment record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const latestScores = assessments.reduce((acc, curr) => {
    if (
      !acc[curr.category] ||
      new Date(curr.date || curr.assessmentDate || 0) >
        new Date(acc[curr.category].date || acc[curr.category].assessmentDate || 0)
    ) {
      acc[curr.category] = curr;
    }
    return acc;
  }, {});

  const allCategories = ['DSA', 'DBMS', 'Aptitude', 'Core CS'];

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-7 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#18181B] tracking-tight">
              Diagnostic Assessments
            </h1>
            <p className="text-sm text-[#52525B] mt-1 max-w-2xl">
              Subject benchmarks used to calibrate career readiness and identify skill gaps.
            </p>
          </div>

          <button onClick={() => setShowAddModal(true)} className="btn-navy self-start md:self-auto">
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            <span>Record Score</span>
          </button>
        </div>

        {/* Category Benchmark Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {allCategories.map((catKey) => {
            const assessment = latestScores[catKey];
            const score = assessment ? assessment.score : null;
            const benchmark = CATEGORY_BENCHMARKS[catKey] || { target: 70, desc: 'General category' };
            const isProficient = score !== null && score >= benchmark.target;
            const isCritical = score !== null && score < 60;

            return (
              <div
                key={catKey}
                className="p-5 rounded-lg bg-white border border-[#E4E4E7] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-sm font-semibold text-[#18181B]">{catKey}</span>
                    {score !== null ? (
                      isProficient ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-[#15803D] border border-emerald-200">
                          Proficient
                        </span>
                      ) : isCritical ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-red-50 text-[#B91C1C] border border-red-200">
                          Needs focus
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-[#B45309] border border-amber-200">
                          Developing
                        </span>
                      )
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
                        Not attempted
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mb-2.5">
                    <span className="font-serif text-3xl text-[#18181B] tabular-nums">
                      {score !== null ? `${score}%` : '—'}
                    </span>
                    <span className="text-xs text-[#52525B]">Target {benchmark.target}%</span>
                  </div>

                  <div className="w-full bg-[#F8F9FA] border border-[#E4E4E7] rounded-full h-1.5 mb-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        score === null
                          ? 'w-0'
                          : isProficient
                          ? 'bg-[#15803D]'
                          : isCritical
                          ? 'bg-[#B91C1C]'
                          : 'bg-[#B45309]'
                      }`}
                      style={{ width: `${Math.min(100, score || 0)}%` }}
                    />
                  </div>

                  <p className="text-xs text-[#52525B] leading-relaxed min-h-[2.75rem]">
                    {benchmark.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E4E4E7] flex items-center justify-between text-xs text-[#52525B]">
                  <span>Last attempt</span>
                  <span className="font-mono text-[#18181B]">
                    {assessment
                      ? assessment.date || assessment.assessmentDate?.split('T')[0] || 'Recent'
                      : 'Never'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Assessment History Table */}
        <div className="rounded-lg bg-white border border-[#E4E4E7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg text-[#18181B]">Assessment History</h2>
              <p className="text-xs text-[#52525B]">Chronological record of recorded scores.</p>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
              {assessments.length} attempts
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  <th className="py-2.5 px-5">Subject</th>
                  <th className="py-2.5 px-5">Score</th>
                  <th className="py-2.5 px-5">Target</th>
                  <th className="py-2.5 px-5">Status</th>
                  <th className="py-2.5 px-5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {assessments.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-[#52525B] text-sm">
                      No assessment records available yet.
                    </td>
                  </tr>
                ) : (
                  assessments.map((item, idx) => {
                    const bench = CATEGORY_BENCHMARKS[item.category]?.target || 70;
                    const passed = item.score >= bench;
                    return (
                      <tr key={item.id || idx} className="hover:bg-[#F8F9FA]">
                        <td className="py-3 px-5 font-medium text-[#18181B]">{item.category}</td>
                        <td className="py-3 px-5 font-mono font-semibold text-[#1E3A8A] tabular-nums">
                          {item.score}%
                        </td>
                        <td className="py-3 px-5 font-mono text-[#52525B] tabular-nums">
                          {bench}%
                        </td>
                        <td className="py-3 px-5">
                          {passed ? (
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-[#15803D] border border-emerald-200">
                              Target met
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-[#B91C1C] border border-red-200">
                              Below target
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-5 text-[#52525B] text-xs font-mono">
                          {item.date || item.assessmentDate?.split('T')[0] || '2026-02-15'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rule Note */}
        <div className="p-4 rounded-lg bg-white border border-[#E4E4E7] text-xs text-[#52525B] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1E3A8A] mt-0.5 flex-shrink-0" strokeWidth={1.75} />
          <p className="leading-relaxed">
            Scores below 60% in DSA, DBMS, or Aptitude automatically add a remediation item to your Action Plan.
          </p>
        </div>
      </div>

      {/* Record Assessment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/40">
          <div className="w-full max-w-md bg-white border border-[#E4E4E7] rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
              <h3 className="font-serif text-lg text-[#18181B]">Record Assessment Score</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-md text-[#52525B] hover:text-[#18181B] hover:bg-zinc-100 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddAssessment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1.5">
                  Subject
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="select-control"
                >
                  <option value="DSA">Data Structures & Algorithms (DSA)</option>
                  <option value="DBMS">Database Management Systems (DBMS)</option>
                  <option value="Aptitude">General Aptitude & Reasoning</option>
                  <option value="Core CS">Core Computer Science (OS & Networks)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1.5">
                  Score Achieved (% 0–100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={formScore}
                  onChange={(e) => setFormScore(e.target.value)}
                  required
                  className="input-control font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1.5">
                  Assessment Date
                </label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="input-control"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E4E4E7]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-navy">
                  {isSubmitting ? 'Saving…' : 'Save Score'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
