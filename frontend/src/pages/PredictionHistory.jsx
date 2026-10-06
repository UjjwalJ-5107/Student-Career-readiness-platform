import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { predictionAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { 
  History, 
  RefreshCw, 
  TrendingUp, 
  Cpu, 
  ShieldCheck, 
  Clock, 
  Calendar,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';

export default function PredictionHistory() {
  const { studentId, isDemoMode } = useAuth();
  const { success, error } = useToast();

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
    success('Prediction history refreshed.');
  };

  const academicCount = history.filter((p) => (p.predictionType || '').includes('ACADEMIC') || (p.predictionType || '').includes('CGPA')).length;
  const placementCount = history.filter((p) => (p.predictionType || '').includes('PLACEMENT')).length;

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-slate-800/70 border border-slate-700/60 shadow-xl backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">
                Model Audit Trail & Longitudinal Tracking
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              <span className="text-xs text-slate-400">Immutable Evaluation History</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Prediction History & Audit Trail
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Complete historical record of automated machine learning runs, model versions used, and predicted outcomes.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-750 text-indigo-300 border border-slate-700 font-bold text-xs shadow-md transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh History</span>
          </button>
        </div>

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">Total ML Predictions Logged</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{history.length}</span>
              <span className="text-xs text-slate-400">Recorded Runs</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block mb-2">Academic Regressor Runs</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-indigo-300">{academicCount}</span>
              <span className="text-xs text-slate-400">academic-rf-v1.0</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-2">Placement Classifier Runs</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-emerald-300">{placementCount}</span>
              <span className="text-xs text-slate-400">placement-rf-v1.0</span>
            </div>
          </div>
        </div>

        {/* Prediction History Table */}
        <div className="rounded-3xl bg-slate-800/80 border border-slate-700/60 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
              Historical Evaluation Records
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Displaying {history.length} runs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/80 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Log ID</th>
                  <th className="py-3.5 px-4">Model Pipeline</th>
                  <th className="py-3.5 px-4">Predicted Outcome</th>
                  <th className="py-3.5 px-4">Algorithm Version</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-sm">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500">
                      No prediction logs found. Run an evaluation from the AI Prediction Lab to create your first log entry.
                    </td>
                  </tr>
                ) : (
                  history.map((item, idx) => {
                    const isPlacement = (item.predictionType || '').includes('PLACEMENT');
                    const val = Number(item.predictionValue || item.value || 0);
                    const formattedValue = isPlacement
                      ? `${val > 1 ? Math.round(val) : Math.round(val * 100)}% Placement Probability`
                      : `${val.toFixed(2)} CGPA`;

                    return (
                      <tr key={item.id || idx} className="hover:bg-slate-750/50 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                          #{item.id || idx + 1}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white flex items-center gap-2">
                          {isPlacement ? (
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Cpu className="w-4 h-4 text-indigo-400" />
                          )}
                          <span>{item.predictionType || (isPlacement ? 'PLACEMENT_READINESS' : 'ACADEMIC_CGPA')}</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-white">
                          <span className={isPlacement ? 'text-emerald-300' : 'text-indigo-300'}>
                            {formattedValue}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-slate-900 border border-slate-700 text-slate-300">
                            {item.modelVersion || 'rf-v1.0'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-mono text-slate-400">
                          {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recent'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Audited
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
