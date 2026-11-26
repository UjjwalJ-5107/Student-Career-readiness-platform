import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { recommendationAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { Check, CheckCircle2, PlayCircle, RotateCcw } from 'lucide-react';

const RULE_DESCRIPTIONS = [
  {
    rule: 'Low Attendance',
    condition: 'Attendance < 75%',
    action: 'Triggers faculty check-in and attendance recovery schedule.',
  },
  {
    rule: 'Academic Decline',
    condition: 'CGPA drop > 0.5',
    action: 'Flags coursework review and academic mentoring.',
  },
  {
    rule: 'DSA Skill Gap',
    condition: 'DSA < 60%',
    action: 'Assigns arrays, trees, and dynamic programming practice plan.',
  },
  {
    rule: 'DBMS Skill Gap',
    condition: 'DBMS < 60%',
    action: 'Assigns SQL joins, indexing, and normalization review.',
  },
  {
    rule: 'Portfolio Gap',
    condition: '0 verified projects',
    action: 'Schedules milestone deliverables for a capstone project.',
  },
  {
    rule: 'Aptitude Gap',
    condition: 'Aptitude < 60%',
    action: 'Recommends timed quantitative reasoning practice.',
  },
  {
    rule: 'Interview Fast-Track',
    condition: 'Readiness ≥ 80%',
    action: 'Unlocks mock technical interviews for upcoming placement drives.',
  },
];

export default function ActionPlan() {
  const { studentId, isDemoMode } = useAuth();
  const { success, error } = useToast();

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
      console.warn('Failed to fetch recommendations from API, using defaults:', err);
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
      success(`Task marked as ${newStatus.toLowerCase().replace('_', ' ')}.`);
    } catch (err) {
      error('Failed to update recommendation status.');
    }
  };

  const filteredRecs = recommendations.filter((rec) => {
    const matchCategory =
      filterCategory === 'ALL' || (rec.category || '').toUpperCase() === filterCategory;
    const matchPriority =
      filterPriority === 'ALL' || (rec.priority || '').toUpperCase() === filterPriority;
    return matchCategory && matchPriority;
  });

  const completedCount = recommendations.filter((r) => r.status === 'COMPLETED').length;
  const highPriorityCount = recommendations.filter(
    (r) => (r.priority || '').toUpperCase() === 'HIGH'
  ).length;

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-7 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#18181B] tracking-tight">
              Action Plan
            </h1>
            <p className="text-sm text-[#52525B] mt-1 max-w-2xl">
              Prioritized tasks derived from attendance thresholds, diagnostic assessments, and portfolio coverage.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-lg bg-white border border-[#E4E4E7] text-right">
              <span className="text-[11px] text-[#52525B] block">Completed</span>
              <span className="font-serif text-xl text-[#15803D] tabular-nums">
                {completedCount}/{recommendations.length}
              </span>
            </div>
            <div className="px-4 py-2 rounded-lg bg-white border border-[#E4E4E7] text-right">
              <span className="text-[11px] text-[#52525B] block">High priority</span>
              <span className="font-serif text-xl text-[#B91C1C] tabular-nums">
                {highPriorityCount}
              </span>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg bg-white border border-[#E4E4E7]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-[#52525B] mr-1">Category:</span>
            {['ALL', 'DSA', 'DBMS', 'PORTFOLIO', 'ATTENDANCE'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  filterCategory === cat
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-[#F8F9FA] text-[#52525B] hover:text-[#18181B] border border-[#E4E4E7]'
                }`}
              >
                {cat === 'ALL' ? 'All' : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-[#52525B] mr-1">Priority:</span>
            {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((prio) => (
              <button
                key={prio}
                onClick={() => setFilterPriority(prio)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  filterPriority === prio
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-[#F8F9FA] text-[#52525B] hover:text-[#18181B] border border-[#E4E4E7]'
                }`}
              >
                {prio === 'ALL' ? 'All' : prio.charAt(0) + prio.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Action Items List */}
        <div className="rounded-lg bg-white border border-[#E4E4E7] divide-y divide-[#E4E4E7]">
          {filteredRecs.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#52525B]">
              No action items match the selected filters.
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
                  className={`px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
                    isCompleted ? 'bg-[#F8F9FA]/60' : 'hover:bg-[#F8F9FA]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    <button
                      onClick={() =>
                        handleUpdateStatus(rec.id, isCompleted ? 'PENDING' : 'COMPLETED')
                      }
                      className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${
                        isCompleted
                          ? 'bg-[#15803D] border-[#15803D] text-white'
                          : 'border-zinc-300 bg-white hover:border-[#1E3A8A] text-transparent hover:text-[#1E3A8A]'
                      }`}
                      title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
                      aria-label={`Toggle ${rec.action}`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>

                    <div className="space-y-1.5">
                      <p
                        className={`text-sm font-medium ${
                          isCompleted ? 'line-through text-zinc-400' : 'text-[#18181B]'
                        }`}
                      >
                        {rec.action}
                      </p>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                            isHigh
                              ? 'bg-red-50 text-[#B91C1C] border-red-200'
                              : isMedium
                              ? 'bg-amber-50 text-[#B45309] border-amber-200'
                              : 'bg-[#F8F9FA] text-[#52525B] border-[#E4E4E7]'
                          }`}
                        >
                          {rec.priority
                            ? rec.priority.charAt(0) + rec.priority.slice(1).toLowerCase()
                            : 'Medium'}
                        </span>

                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
                          {rec.category || 'General'}
                        </span>

                        <span className="text-[11px] text-[#52525B]">
                          Status:{' '}
                          <span className="font-medium text-[#18181B]">
                            {(rec.status || 'PENDING').replace('_', ' ')}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {!isCompleted && !isInProgress && (
                      <button
                        onClick={() => handleUpdateStatus(rec.id, 'IN_PROGRESS')}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <PlayCircle className="w-3.5 h-3.5 text-[#1E3A8A]" strokeWidth={1.75} />
                        <span>Start</span>
                      </button>
                    )}

                    {!isCompleted ? (
                      <button
                        onClick={() => handleUpdateStatus(rec.id, 'COMPLETED')}
                        className="btn-navy text-xs py-1.5 px-3"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Complete</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(rec.id, 'PENDING')}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Reopen</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Rule Criteria Table */}
        <div className="rounded-lg bg-white border border-[#E4E4E7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4E4E7]">
            <h2 className="font-serif text-lg text-[#18181B]">Recommendation Rules</h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              Deterministic rules evaluated against student records to generate action items.
            </p>
          </div>

          <div className="divide-y divide-[#E4E4E7]">
            {RULE_DESCRIPTIONS.map((r, i) => (
              <div
                key={i}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#F8F9FA]"
              >
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-[#18181B] w-36 flex-shrink-0">{r.rule}</span>
                  <span className="font-mono text-[11px] text-[#B45309] bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex-shrink-0">
                    {r.condition}
                  </span>
                </div>
                <p className="text-[#52525B]">{r.action}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
