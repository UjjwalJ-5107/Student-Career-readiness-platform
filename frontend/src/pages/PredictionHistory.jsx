import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { predictionAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { RefreshCw, CheckCircle } from 'lucide-react';

export default function PredictionHistory() {
  const { studentId, isDemoMode } = useAuth();
  const { success } = useToast();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    if (isDemoMode) {
      setHistory(BLUEPRINT_MOCK_DATA.predictions || []);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const targetId = studentId || 1;
      const data = await predictionAPI.getHistory(targetId);
      if (data && data.length > 0) {
        setHistory(data);
      } else {
        setHistory(BLUEPRINT_MOCK_DATA.predictions || []);
      }
    } catch (err) {
      console.warn('Prediction history fetch error, using fallback:', err);
      setHistory(BLUEPRINT_MOCK_DATA.predictions || []);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, studentId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleRefresh = async () => {
    await loadHistory();
    success('Forecast history refreshed.');
  };

  const academicCount = history.filter(
    (p) =>
      (p.predictionType || '').includes('ACADEMIC') ||
      (p.predictionType || '').includes('CGPA')
  ).length;
  const placementCount = history.filter((p) =>
    (p.predictionType || '').includes('PLACEMENT')
  ).length;

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-7 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#18181B] tracking-tight">
              Forecast History
            </h1>
            <p className="text-sm text-[#52525B] mt-1 max-w-2xl">
              Chronological log of academic CGPA and career readiness evaluations.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="btn-secondary self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <p className="text-xs font-medium text-[#52525B]">Total Evaluations Logged</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[#18181B] tabular-nums">
                {history.length}
              </span>
              <span className="text-xs text-[#52525B]">runs</span>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <p className="text-xs font-medium text-[#52525B]">Academic CGPA Forecasts</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[#1E3A8A] tabular-nums">
                {academicCount}
              </span>
              <span className="text-xs font-mono text-[#52525B]">academic-rf-v1.0</span>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <p className="text-xs font-medium text-[#52525B]">Placement Readiness Runs</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[#15803D] tabular-nums">
                {placementCount}
              </span>
              <span className="text-xs font-mono text-[#52525B]">placement-rf-v1.0</span>
            </div>
          </div>
        </div>

        {/* Forecast History Table */}
        <div className="rounded-lg bg-white border border-[#E4E4E7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
            <h2 className="font-serif text-lg text-[#18181B]">Evaluation Records</h2>
            <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
              {history.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  <th className="py-2.5 px-5">Run ID</th>
                  <th className="py-2.5 px-5">Evaluation Type</th>
                  <th className="py-2.5 px-5">Outcome</th>
                  <th className="py-2.5 px-5">Model Version</th>
                  <th className="py-2.5 px-5">Timestamp</th>
                  <th className="py-2.5 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-[#52525B] text-sm">
                      No forecast logs found. Run an evaluation from Forecasts & Drivers to create a record.
                    </td>
                  </tr>
                ) : (
                  history.map((item, idx) => {
                    const isPlacement = (item.predictionType || '').includes('PLACEMENT');
                    const val = Number(item.predictionValue || item.value || 0);
                    const formattedValue = isPlacement
                      ? `${val > 1 ? Math.round(val) : Math.round(val * 100)}% Readiness`
                      : `${val.toFixed(2)} CGPA`;

                    return (
                      <tr key={item.id || idx} className="hover:bg-[#F8F9FA]">
                        <td className="py-3 px-5 font-mono text-xs text-[#52525B]">
                          #{item.id || idx + 1}
                        </td>
                        <td className="py-3 px-5 font-medium text-[#18181B]">
                          {item.predictionType ||
                            (isPlacement ? 'PLACEMENT_READINESS' : 'ACADEMIC_CGPA')}
                        </td>
                        <td className="py-3 px-5 font-mono font-semibold tabular-nums">
                          <span className={isPlacement ? 'text-[#15803D]' : 'text-[#1E3A8A]'}>
                            {formattedValue}
                          </span>
                        </td>
                        <td className="py-3 px-5">
                          <span className="px-2 py-0.5 rounded text-xs font-mono bg-[#F8F9FA] border border-[#E4E4E7] text-[#52525B]">
                            {item.modelVersion || 'rf-v1.0'}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-xs font-mono text-[#52525B]">
                          {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recent'}
                        </td>
                        <td className="py-3 px-5">
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-[#15803D] border border-emerald-200 inline-flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" strokeWidth={1.75} />
                            <span>Logged</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
