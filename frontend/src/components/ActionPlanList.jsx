import React, { useState } from 'react';
import { 
  CheckSquare, 
  Square, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  ListTodo,
  Sparkles,
  Loader2
} from 'lucide-react';
import { recommendationAPI } from '../api/api';
import { useToast } from '../context/ToastContext';

/**
 * ActionPlanList
 * Implements the Blueprint Page 9 "THIS WEEK" weekly to-do checklist
 * with interactive checkboxes that call PATCH /api/recommendations/{id}?status=COMPLETED
 */
export default function ActionPlanList({ recommendations = [], onRefresh, isDemoMode = false }) {
  const { success, error } = useToast();
  const [localItems, setLocalItems] = useState(recommendations);
  const [updatingId, setUpdatingId] = useState(null);

  // Sync when props change
  React.useEffect(() => {
    setLocalItems(recommendations);
  }, [recommendations]);

  const completedCount = localItems.filter((i) => i.status === 'COMPLETED').length;
  const progressPct = localItems.length > 0 ? Math.round((completedCount / localItems.length) * 100) : 0;

  const handleToggle = async (item) => {
    const isCompleted = item.status === 'COMPLETED';
    const nextStatus = isCompleted ? 'PENDING' : 'COMPLETED';

    // Optimistic UI update
    setLocalItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i))
    );
    setUpdatingId(item.id);

    try {
      if (!isDemoMode) {
        await recommendationAPI.updateStatus(item.id, nextStatus);
      }
      success(
        nextStatus === 'COMPLETED'
          ? `Marked "${item.action}" as complete!`
          : `Reopened "${item.action}"`
      );
      if (onRefresh && !isDemoMode) {
        onRefresh();
      }
    } catch (err) {
      console.error('Failed to update recommendation status:', err);
      // Revert optimistic update
      setLocalItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: item.status } : i))
      );
      error(`Failed to update status for item: ${item.action}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'HIGH':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'MEDIUM':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'LOW':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      default:
        return 'bg-slate-700/50 text-slate-300 border-slate-600';
    }
  };

  return (
    <div id="action-plan" className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-xl backdrop-blur-md">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-700/50">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <ListTodo className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">Prescriptive Action Engine</span>
          </div>
          <h3 className="text-xl font-bold text-white mt-1">
            THIS WEEK: Action Plan & Recommendations
          </h3>
          <p className="text-xs text-slate-400">
            Rules-driven and ML prioritized tasks to target your current skill gaps and drive predicted CGPA higher.
          </p>
        </div>

        {/* Progress Bar & Counter */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 min-w-[140px]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-300 font-mono">
              {completedCount}/{localItems.length} Completed
            </span>
            <span className="text-xs font-bold text-indigo-400 font-mono">({progressPct}%)</span>
          </div>
          <div className="w-32 bg-slate-700 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Checklist items */}
      <div className="mt-5 space-y-3">
        {localItems.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            No pending action items right now. Click "Analyze My Progress" to evaluate new recommendations!
          </div>
        ) : (
          localItems.map((item, index) => {
            const isCompleted = item.status === 'COMPLETED';
            const isBusy = updatingId === item.id;

            return (
              <div
                key={item.id || index}
                onClick={() => !isBusy && handleToggle(item)}
                className={`group flex items-start justify-between gap-4 p-4 rounded-xl border transition-all cursor-pointer select-none ${
                  isCompleted
                    ? 'bg-slate-900/40 border-slate-800/80 text-slate-500'
                    : 'bg-slate-900/80 hover:bg-slate-750 border-slate-700/70 hover:border-indigo-500/40 text-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1">
                  {/* Checkbox Icon */}
                  <button
                    type="button"
                    disabled={isBusy}
                    aria-label={isCompleted ? `Mark ${item.action} incomplete` : `Mark ${item.action} complete`}
                    className="mt-0.5 text-indigo-400 group-hover:text-indigo-300 focus:outline-none transition-transform active:scale-90"
                  >
                    {isBusy ? (
                      <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                    ) : isCompleted ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400 fill-emerald-500/20" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 group-hover:text-slate-200" />
                    )}
                  </button>

                  {/* Task details */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {index + 1}.
                      </span>
                      <p
                        className={`text-sm font-medium leading-tight transition-colors ${
                          isCompleted
                            ? 'line-through text-slate-500'
                            : 'text-slate-100 group-hover:text-white'
                        }`}
                      >
                        {item.action}
                      </p>
                    </div>

                    {item.category && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[11px] font-medium text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-750">
                          {item.category}
                        </span>
                        {item.createdAt && (
                          <span className="text-[10px] text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(item.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Priority Badge */}
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getPriorityBadge(
                      item.priority
                    )}`}
                  >
                    {item.priority || 'NORMAL'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer hint */}
      <div className="mt-5 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
        <span>Click any task to toggle status via backend <code className="text-indigo-300 font-mono">PATCH /api/recommendations/{'{id}'}</code></span>
        <span className="text-[11px] text-slate-500">Auto-saved to database</span>
      </div>

    </div>
  );
}
