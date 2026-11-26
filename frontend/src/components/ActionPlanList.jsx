import React, { useState } from 'react';
import { CheckSquare, Square, Clock, Loader2 } from 'lucide-react';
import { recommendationAPI } from '../api/api';
import { useToast } from '../context/ToastContext';

/**
 * ActionPlanList
 * Weekly checklist with interactive checkboxes calling PATCH /api/recommendations/{id}?status=COMPLETED.
 */
export default function ActionPlanList({ recommendations = [], onRefresh, isDemoMode = false }) {
  const { success, error } = useToast();
  const [localItems, setLocalItems] = useState(recommendations);
  const [updatingId, setUpdatingId] = useState(null);

  React.useEffect(() => {
    setLocalItems(recommendations);
  }, [recommendations]);

  const completedCount = localItems.filter((i) => i.status === 'COMPLETED').length;
  const progressPct = localItems.length > 0 ? Math.round((completedCount / localItems.length) * 100) : 0;

  const handleToggle = async (item) => {
    const isCompleted = item.status === 'COMPLETED';
    const nextStatus = isCompleted ? 'PENDING' : 'COMPLETED';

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
          ? `Marked "${item.action}" as complete.`
          : `Reopened "${item.action}".`
      );
      if (onRefresh && !isDemoMode) {
        onRefresh();
      }
    } catch (err) {
      console.error('Failed to update recommendation status:', err);
      setLocalItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: item.status } : i))
      );
      error(`Failed to update status for "${item.action}".`);
    } finally {
      setUpdatingId(null);
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'HIGH':
        return 'bg-red-50 text-[#B91C1C] border-red-200';
      case 'MEDIUM':
        return 'bg-amber-50 text-[#B45309] border-amber-200';
      case 'LOW':
        return 'bg-[#F8F9FA] text-[#52525B] border-[#E4E4E7]';
      default:
        return 'bg-[#F8F9FA] text-[#52525B] border-[#E4E4E7]';
    }
  };

  return (
    <div id="action-plan" className="rounded-lg bg-white border border-[#E4E4E7]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 border-b border-[#E4E4E7]">
        <div>
          <h3 className="font-serif text-lg text-[#18181B]">Weekly Action Plan</h3>
          <p className="text-xs text-[#52525B] mt-0.5">
            Prioritized tasks based on your diagnostic scores, coursework, and attendance.
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 min-w-[140px]">
          <div className="text-xs text-[#52525B] tabular-nums">
            <span className="font-semibold text-[#18181B]">{completedCount}</span>/{localItems.length} completed ({progressPct}%)
          </div>
          <div className="w-32 bg-[#E4E4E7] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#1E3A8A] h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Checklist rows separated by subtle dividers */}
      <div className="divide-y divide-[#E4E4E7]">
        {localItems.length === 0 ? (
          <div className="text-center py-10 px-5 text-[#52525B] text-sm">
            No pending action items right now. Click "Recalculate Readiness" to refresh recommendations.
          </div>
        ) : (
          localItems.map((item, index) => {
            const isCompleted = item.status === 'COMPLETED';
            const isBusy = updatingId === item.id;

            return (
              <div
                key={item.id || index}
                onClick={() => !isBusy && handleToggle(item)}
                className={`group flex items-start justify-between gap-4 px-5 py-3.5 transition-colors cursor-pointer select-none ${
                  isCompleted ? 'bg-[#F8F9FA]/60' : 'hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    aria-label={isCompleted ? `Mark ${item.action} incomplete` : `Mark ${item.action} complete`}
                    className="mt-0.5 text-[#52525B] group-hover:text-[#1E3A8A] focus:outline-none flex-shrink-0"
                  >
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 text-[#1E3A8A] animate-spin" />
                    ) : isCompleted ? (
                      <CheckSquare className="w-4 h-4 text-[#15803D]" strokeWidth={1.75} />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-400 group-hover:text-[#1E3A8A]" strokeWidth={1.75} />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm leading-snug ${
                        isCompleted
                          ? 'line-through text-zinc-400'
                          : 'font-medium text-[#18181B]'
                      }`}
                    >
                      {item.action}
                    </p>

                    {item.category && (
                      <div className="flex items-center gap-2.5 mt-1.5">
                        <span className="text-[11px] font-medium text-[#52525B] bg-[#F8F9FA] px-2 py-0.5 rounded border border-[#E4E4E7]">
                          {item.category}
                        </span>
                        {item.createdAt && (
                          <span className="text-[11px] text-[#52525B] inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" strokeWidth={1.75} />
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

                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded border flex-shrink-0 ${getPriorityBadge(
                    item.priority
                  )}`}
                >
                  {item.priority ? item.priority.charAt(0) + item.priority.slice(1).toLowerCase() : 'Normal'}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
