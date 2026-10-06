import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { assessmentAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  PlusCircle, 
  ClipboardCheck, 
  TrendingUp, 
  Calendar, 
  BarChart3,
  HelpCircle,
  FileCheck
} from 'lucide-react';

const CATEGORY_BENCHMARKS = {
  DSA: { target: 75, desc: 'Arrays, Trees, Graphs, Dynamic Programming & Complexity Analysis' },
  DBMS: { target: 70, desc: 'SQL Joins, Normalization, ACID Transactions & Indexing' },
  Aptitude: { target: 80, desc: 'Quantitative, Logical Reasoning, Pattern Recognition & Verbal' },
  'Core CS': { target: 70, desc: 'Operating Systems, Computer Networks & Object Oriented Design' },
};

export default function Assessments() {
  const { isDemoMode } = useAuth();
  const { success, error, info } = useToast();

  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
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
      console.warn('Failed to fetch assessments from API, using blueprint defaults:', err);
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
        success(`Diagnostic assessment for ${formCategory} (${scoreVal}%) submitted successfully.`);
        await loadAssessments();
      } else {
        // Mock mode local state append
        const newEntry = {
          id: Date.now(),
          category: formCategory,
          score: scoreVal,
          date: formDate,
        };
        setAssessments((prev) => [newEntry, ...prev]);
        success(`[Demo Mode] Recorded ${formCategory} diagnostic assessment with score ${scoreVal}%.`);
      }
      setShowAddModal(false);
    } catch (err) {
      error(err.response?.data?.message || 'Failed to submit assessment record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group latest score per category
  const latestScores = assessments.reduce((acc, curr) => {
    if (!acc[curr.category] || new Date(curr.date || curr.assessmentDate || 0) > new Date(acc[curr.category].date || acc[curr.category].assessmentDate || 0)) {
      acc[curr.category] = curr;
    }
    return acc;
  }, {});

  const allCategories = ['DSA', 'DBMS', 'Aptitude', 'Core CS'];

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-slate-800/70 border border-slate-700/60 shadow-xl backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">
                Diagnostic Evaluations & Skill Testing
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              <span className="text-xs text-slate-400">Feature Inputs for Placement ML</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Technical Diagnostic Assessments
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Scores directly calibrate the Placement Readiness Random Forest model and trigger automated remedial recommendations.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Record Assessment Score</span>
          </button>
        </div>

        {/* Category Benchmark Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {allCategories.map((catKey) => {
            const assessment = latestScores[catKey];
            const score = assessment ? assessment.score : null;
            const benchmark = CATEGORY_BENCHMARKS[catKey] || { target: 70, desc: 'General Category' };
            const isProficient = score !== null && score >= benchmark.target;
            const isCritical = score !== null && score < 60;

            return (
              <div 
                key={catKey}
                className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 flex flex-col justify-between shadow-lg relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/5 rounded-bl-full pointer-events-none" />
                
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-sm font-bold text-white uppercase tracking-wider">{catKey}</span>
                    {score !== null ? (
                      isProficient ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Proficient
                        </span>
                      ) : isCritical ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Critical Gap
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                          Developing
                        </span>
                      )
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-700/50 text-slate-400">
                        Not Attempted
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-extrabold text-white">
                      {score !== null ? `${score}%` : '—'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      Target: {benchmark.target}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-700/50 rounded-full h-2 mb-4 overflow-hidden">
                    <div 
                      className={`h-2 rounded-full transition-all duration-700 ${
                        score === null ? 'w-0' : isProficient ? 'bg-emerald-500' : isCritical ? 'bg-rose-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, score || 0)}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed min-h-[3rem]">
                    {benchmark.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Last Attempted:</span>
                  <span className="font-mono text-slate-300">
                    {assessment ? (assessment.date || assessment.assessmentDate?.split('T')[0] || 'Recent') : 'Never'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Historical Assessment Log Table */}
        <div className="rounded-3xl bg-slate-800/80 border border-slate-700/60 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-indigo-400" />
                Assessment History Log
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Full chronological record of verified benchmark assessments and quiz evaluations.
              </p>
            </div>
            <span className="text-xs font-mono bg-slate-700/50 px-2.5 py-1 rounded-lg text-slate-300">
              Total Attempts: {assessments.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/80 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Evaluation Domain</th>
                  <th className="py-3 px-4">Score Achieved</th>
                  <th className="py-3 px-4">Benchmark Target</th>
                  <th className="py-3 px-4">Proficiency Status</th>
                  <th className="py-3 px-4">Date Verified</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-sm">
                {assessments.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-500">
                      No assessment records available yet. Click "Record Assessment Score" above to log your first diagnostic score.
                    </td>
                  </tr>
                ) : (
                  assessments.map((item, idx) => {
                    const bench = CATEGORY_BENCHMARKS[item.category]?.target || 70;
                    const passed = item.score >= bench;
                    return (
                      <tr key={item.id || idx} className="hover:bg-slate-750/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-indigo-400" />
                          {item.category}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-indigo-300">
                          {item.score}%
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {bench}%
                        </td>
                        <td className="py-3 px-4">
                          {passed ? (
                            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              Target Met
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                              Remedial Recommended
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-xs font-mono">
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

        {/* Assessment Guidance & Blueprint Note */}
        <div className="p-6 rounded-2xl bg-indigo-950/30 border border-indigo-800/40 text-xs text-indigo-300/90 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
            <p>
              <strong>Blueprint Diagnostic Evaluation Rule:</strong> Assessment scores below 60% in DSA or DBMS automatically trigger high-priority recommendations in the <em>Action Plan</em> engine to ensure readiness before campus placement drives.
            </p>
          </div>
        </div>

      </div>

      {/* Record Assessment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-slate-850 bg-slate-800 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-indigo-400" />
                Record Diagnostic Assessment
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAssessment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Category / Subject
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-medium focus:outline-none focus:border-indigo-500"
                >
                  <option value="DSA">Data Structures & Algorithms (DSA)</option>
                  <option value="DBMS">Database Management Systems (DBMS)</option>
                  <option value="Aptitude">General Aptitude & Reasoning</option>
                  <option value="Core CS">Core Computer Science (OS & Networks)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Score Achieved (% 0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={formScore}
                  onChange={(e) => setFormScore(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Assessment Date
                </label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-650 text-slate-200 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                >
                  {isSubmitting ? 'Recording...' : 'Save Assessment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
