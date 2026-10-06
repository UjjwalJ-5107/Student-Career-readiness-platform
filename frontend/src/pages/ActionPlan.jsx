import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { recommendationAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ListFilter, 
  Sparkles, 
  ArrowUpRight, 
  RotateCcw,
  BookOpen,
  Check,
  PlayCircle,
  HelpCircle
} from 'lucide-react';

const RULE_DESCRIPTIONS = [
  { rule: 'Rule 1: Low Attendance Alert', condition: 'Attendance < 75%', action: 'Triggers mandatory faculty mentorship & attendance recovery plan' },
  { rule: 'Rule 2: Academic Decline Alert', condition: 'Current CGPA drops > 0.5 below prior semester', action: 'Triggers academic remediation counseling' },
  { rule: 'Rule 3: Diagnostic DSA Deficit', condition: 'DSA Assessment < 60%', action: 'Generates targeted algorithmic practice plan (Arrays, Trees, DP)' },
  { rule: 'Rule 4: Diagnostic DBMS Deficit', condition: 'DBMS Assessment < 60%', action: 'Generates SQL joins & normalization practice plan' },
  { rule: 'Rule 5: Capstone Portfolio Gap', condition: 'Zero verified projects in portfolio', action: 'Generates capstone project milestone schedule' },
  { rule: 'Rule 6: Quantitative Aptitude Gap', condition: 'Aptitude Diagnostic < 60%', action: 'Recommends campus quantitative reasoning drills' },
  { rule: 'Rule 7: Placement Fast-Track', condition: 'Placement Readiness ≥ 80%', action: 'Fast-tracks student to Tier-1 company mock technical interviews' },
];

export default function ActionPlan() {
  const { studentId, isDemoMode } = useAuth();
  const { success, error, info } = useToast();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');

  const loadRecommendations = useCallback(async () => {
    if (isDemoMode) {
      setRecommendations(BLUEPRINT_MOCK_DATA.recommendations || []);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await recommendationAPI.getRecommendations(studentId);
      if (data && data.length > 0) {
        setRecommendations(data);
      } else {
        setRecommendations(BLUEPRINT_MOCK_DATA.recommendations || []);
      }
    } catch (err) {
      console.warn('Failed to fetch recommendations from API, using blueprint defaults:', err);
      setRecommendations(BLUEPRINT_MOCK_DATA.recommendations || []);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, studentId]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      if (!isDemoMode) {
        await recommendationAPI.updateStatus(id, newStatus);
      }
      setRecommendations((prev) =>
        prev.map((rec) => (rec.id === id ? { ...rec, status: newStatus } : rec))
      );
      success(`Action item status updated to ${newStatus}.`);
    } catch (err) {
      error('Failed to update recommendation status.');
    }
  };

  const filteredRecs = recommendations.filter((rec) => {
    const matchCategory = filterCategory === 'ALL' || (rec.category || '').toUpperCase() === filterCategory;
    const matchPriority = filterPriority === 'ALL' || (rec.priority || '').toUpperCase() === filterPriority;
    return matchCategory && matchPriority;
  });

  const completedCount = recommendations.filter((r) => r.status === 'COMPLETED').length;
  const highPriorityCount = recommendations.filter((r) => (r.priority || '').toUpperCase() === 'HIGH').length;

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-slate-800/70 border border-slate-700/60 shadow-xl backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">
                Decision Engine & Prescriptive Intervention
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              <span className="text-xs text-slate-400">Blueprint Section 9 To-Do Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Action Plan & Recommendations Hub
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Deterministic, explainable rule engine that inspects attendance, diagnostic tests, and portfolio gaps to generate personalized next steps.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 px-4 rounded-2xl bg-slate-900/80 border border-slate-700 text-center">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Completed</span>
              <span className="text-xl font-black font-mono text-emerald-400">{completedCount} / {recommendations.length}</span>
            </div>
            <div className="p-3 px-4 rounded-2xl bg-slate-900/80 border border-slate-700 text-center">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">High Priority</span>
              <span className="text-xl font-black font-mono text-rose-400">{highPriorityCount}</span>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50">
          {/* Category Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-400 uppercase mr-1">Category:</span>
            {['ALL', 'DSA', 'DBMS', 'PORTFOLIO', 'ATTENDANCE'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  filterCategory === cat
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-400 uppercase mr-1">Priority:</span>
            {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((prio) => (
              <button
                key={prio}
                onClick={() => setFilterPriority(prio)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  filterPriority === prio
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {prio}
              </button>
            ))}
          </div>
        </div>

        {/* Action Items List */}
        <div className="space-y-3.5">
          {filteredRecs.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-slate-800/60 border border-slate-700 text-slate-400">
              No recommendations match the selected filters.
            </div>
          ) : (
            filteredRecs.map((rec) => {
              const isCompleted = rec.status === 'COMPLETED';
              const isInProgress = rec.status === 'IN_PROGRESS';
              const isHigh = (rec.priority || '').toUpperCase() === 'HIGH';
              const isMedium = (rec.priority || '').toUpperCase() === 'MEDIUM';

              return (
                <div
                  key={rec.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isCompleted
                      ? 'bg-slate-850/40 border-slate-800 opacity-60'
                      : 'bg-slate-800/80 border-slate-700/60 hover:border-slate-600 shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-4 flex-1">
                    <button
                      onClick={() => handleUpdateStatus(rec.id, isCompleted ? 'PENDING' : 'COMPLETED')}
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center transition-colors ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'border-slate-600 hover:border-indigo-500 text-transparent hover:text-indigo-400'
                      }`}
                      title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {/* Priority Badge */}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isHigh
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                              : isMedium
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                              : 'bg-slate-700/50 text-slate-300'
                          }`}
                        >
                          {rec.priority || 'MEDIUM'}
                        </span>

                        {/* Category Badge */}
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                          {rec.category || 'GENERAL'}
                        </span>

                        {/* Status Badge */}
                        <span className="text-[11px] text-slate-400">
                          Status: <strong className="text-slate-200">{rec.status || 'PENDING'}</strong>
                        </span>
                      </div>

                      <p
                        className={`text-sm font-semibold ${
                          isCompleted ? 'line-through text-slate-500' : 'text-white'
                        }`}
                      >
                        {rec.action}
                      </p>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {!isCompleted && !isInProgress && (
                      <button
                        onClick={() => handleUpdateStatus(rec.id, 'IN_PROGRESS')}
                        className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-650 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors"
                      >
                        <PlayCircle className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Start</span>
                      </button>
                    )}

                    {!isCompleted ? (
                      <button
                        onClick={() => handleUpdateStatus(rec.id, 'COMPLETED')}
                        className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white flex items-center gap-1.5 shadow-md shadow-indigo-600/25 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(rec.id, 'PENDING')}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-400 flex items-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reopen</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 7 Rule Deterministic Engine Overview Box */}
        <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">
              7 Explainable Heuristic Rules in Decision Engine
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Unlike "black box" recommendations, our rule engine is fully deterministic, auditable by faculty, and tied to documented academic benchmarks.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
            {RULE_DESCRIPTIONS.map((r, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-750 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="font-bold text-indigo-300">{r.rule}</span>
                  <span className="font-mono text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    {r.condition}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">{r.action}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
