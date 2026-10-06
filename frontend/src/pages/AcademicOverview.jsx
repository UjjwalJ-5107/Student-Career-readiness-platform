import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { academicAPI, subjectAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import TrendChart from '../components/TrendChart';
import {
  BookOpen,
  Calendar,
  Percent,
  Award,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  TrendingUp,
  Loader2,
  ArrowRight
} from 'lucide-react';

export default function AcademicOverview() {
  const { user, studentId, isDemoMode } = useAuth();
  const { success, error, info } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingRecord, setSavingRecord] = useState(false);
  const [savingSubject, setSavingSubject] = useState(false);

  // Academic History
  const [records, setRecords] = useState(BLUEPRINT_MOCK_DATA.academicHistory);
  const [subjects, setSubjects] = useState(BLUEPRINT_MOCK_DATA.subjects);
  const [stats, setStats] = useState(BLUEPRINT_MOCK_DATA.studentProfile.rollingStats);

  // New Record Form State
  const [newRecord, setNewRecord] = useState({
    semester: 6,
    cgpa: '8.25',
    credits: 24,
    attendance: '88.0',
  });

  // New Subject Form State
  const [newSubject, setNewSubject] = useState({
    semester: 6,
    subject: '',
    marks: '',
    grade: 'A',
  });

  const loadData = useCallback(async () => {
    if (isDemoMode) {
      setRecords(BLUEPRINT_MOCK_DATA.academicHistory);
      setSubjects(BLUEPRINT_MOCK_DATA.subjects);
      setStats(BLUEPRINT_MOCK_DATA.studentProfile.rollingStats);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [recsRes, subsRes, statsRes] = await Promise.allSettled([
        academicAPI.getMyRecords(),
        subjectAPI.getMySubjects(),
        academicAPI.getMyRollingStats(),
      ]);

      if (recsRes.status === 'fulfilled' && recsRes.value?.length > 0) {
        setRecords(recsRes.value);
      }
      if (subsRes.status === 'fulfilled' && subsRes.value?.length > 0) {
        setSubjects(subsRes.value);
      }
      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats(statsRes.value);
      }
    } catch (err) {
      console.warn('Academic overview load failed, using fallback:', err);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Academic Record Submission
  const handleAddRecord = async (e) => {
    e.preventDefault();
    setSavingRecord(true);
    try {
      const payload = {
        studentId: studentId || 1,
        semester: Number(newRecord.semester),
        cgpa: parseFloat(newRecord.cgpa),
        credits: Number(newRecord.credits),
        attendance: parseFloat(newRecord.attendance),
      };

      if (!isDemoMode) {
        await academicAPI.addRecord(payload);
      }

      setRecords((prev) => [
        ...prev.filter((r) => r.semester !== payload.semester),
        { id: Date.now(), ...payload },
      ]);
      success(`Semester ${payload.semester} academic record saved!`);
      loadData();
    } catch (err) {
      console.error('Failed to save academic record:', err);
      error(err.response?.data?.message || 'Failed to submit record.');
    } finally {
      setSavingRecord(false);
    }
  };

  // Handle Subject Result Submission
  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!newSubject.subject || !newSubject.marks) return;

    setSavingSubject(true);
    try {
      const payload = {
        studentId: studentId || 1,
        semester: Number(newSubject.semester),
        subject: newSubject.subject.trim(),
        marks: parseFloat(newSubject.marks),
        grade: newSubject.grade,
      };

      if (!isDemoMode) {
        const saved = await subjectAPI.addSubject(payload);
        setSubjects((prev) => [...prev, saved]);
      } else {
        setSubjects((prev) => [...prev, { id: Date.now(), ...payload }]);
      }

      setNewSubject({ semester: 6, subject: '', marks: '', grade: 'A' });
      success(`Course marks recorded for "${payload.subject}".`);
    } catch (err) {
      console.error('Failed to save subject mark:', err);
      error('Failed to record subject mark.');
    } finally {
      setSavingSubject(false);
    }
  };

  const handleDeleteSubject = async (id, index) => {
    try {
      if (!isDemoMode && id) {
        await subjectAPI.deleteSubject(id);
      }
      setSubjects((prev) => prev.filter((_, idx) => idx !== index));
      success('Course entry removed.');
    } catch (err) {
      console.error('Delete subject error:', err);
      error('Failed to remove course.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="p-6 rounded-3xl bg-slate-850/80 bg-slate-800/70 border border-slate-700/60 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">
              Blueprint Section 10 & 16 — Academic Tracker
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Academic Trajectory & Progression
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Longitudinal semester milestone tracking, attendance compliance monitoring, and granular coursework performance analytics.
          </p>
        </div>

        {/* Rolling Stats Summary Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
            <p className="text-xs uppercase font-bold text-slate-400 tracking-wider">Cumulative CGPA</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-white">
                {stats?.cumulativeCgpa || stats?.latestCgpa || '7.95'}
              </span>
              <span className="text-xs font-mono text-slate-400">/ 10.00</span>
            </div>
            <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Trend: Positive Academic Momentum
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
            <p className="text-xs uppercase font-bold text-slate-400 tracking-wider">Average Attendance</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-white">
                {stats?.averageAttendance || '84.5'}%
              </span>
              <span className="text-xs text-slate-400">Compliance target: 75%+</span>
            </div>
            <p className="text-[11px] text-indigo-300 mt-1">Meets university exam eligibility requirement</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
            <p className="text-xs uppercase font-bold text-slate-400 tracking-wider">Total Credits Earned</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-white">
                {stats?.totalCredits || stats?.completedCredits || 124}
              </span>
              <span className="text-xs text-slate-400">of 160 required</span>
            </div>
            <p className="text-[11px] text-purple-300 mt-1">On schedule for final graduation clearance</p>
          </div>
        </div>

        {/* CGPA Progression Chart Card */}
        <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700/50">
            <div>
              <h3 className="text-base font-bold text-white">Semester CGPA Progression Trajectory</h3>
              <p className="text-xs text-slate-400">Historical performance curve across completed semester milestones</p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              {records.length} Semesters Logged
            </span>
          </div>

          <TrendChart data={records} height={200} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Semester Academic Records Table & Form */}
          <div className="space-y-6">
            
            {/* Form */}
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-700/50">
                <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Add Semester Milestone</h3>
                  <p className="text-xs text-slate-400">POST /api/academic — Updates rolling CGPA & attendance</p>
                </div>
              </div>

              <form onSubmit={handleAddRecord} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Semester</label>
                    <select
                      value={newRecord.semester}
                      onChange={(e) => setNewRecord({ ...newRecord, semester: Number(e.target.value) })}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>Semester {s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Semester CGPA (0-10)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      required
                      value={newRecord.cgpa}
                      onChange={(e) => setNewRecord({ ...newRecord, cgpa: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Attendance Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      required
                      value={newRecord.attendance}
                      onChange={(e) => setNewRecord({ ...newRecord, attendance: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Credits Completed</label>
                    <input
                      type="number"
                      min="1"
                      max="40"
                      required
                      value={newRecord.credits}
                      onChange={(e) => setNewRecord({ ...newRecord, credits: Number(e.target.value) })}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingRecord}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50"
                >
                  {savingRecord ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Save Semester Record</span>
                </button>
              </form>
            </div>

            {/* Table */}
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                Semester Milestone History
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-750">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-750">
                    <tr>
                      <th className="py-2.5 px-3">Semester</th>
                      <th className="py-2.5 px-3">CGPA</th>
                      <th className="py-2.5 px-3">Attendance</th>
                      <th className="py-2.5 px-3">Credits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-950/40 font-mono">
                    {records.map((r) => (
                      <tr key={r.semester} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-semibold text-white">Sem {r.semester}</td>
                        <td className="py-2.5 px-3 text-indigo-400 font-bold">{parseFloat(r.cgpa).toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-emerald-400">{parseFloat(r.attendance).toFixed(1)}%</td>
                        <td className="py-2.5 px-3">{r.credits}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Right Column: Course-Wise Subject Marks & Grades */}
          <div className="space-y-6">
            
            {/* Add Course Form */}
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-700/50">
                <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Log Coursework Marks</h3>
                  <p className="text-xs text-slate-400">POST /api/subjects — Feeds diagnostic internal average into ML</p>
                </div>
              </div>

              <form onSubmit={handleAddSubject} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Subject Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Distributed Systems"
                    value={newSubject.subject}
                    onChange={(e) => setNewSubject({ ...newSubject, subject: e.target.value })}
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Semester</label>
                    <select
                      value={newSubject.semester}
                      onChange={(e) => setNewSubject({ ...newSubject, semester: Number(e.target.value) })}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>Sem {s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Marks (0-100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      placeholder="85"
                      value={newSubject.marks}
                      onChange={(e) => setNewSubject({ ...newSubject, marks: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Grade</label>
                    <select
                      value={newSubject.grade}
                      onChange={(e) => setNewSubject({ ...newSubject, grade: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold"
                    >
                      {['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'].map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSubject}
                  className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-purple-600/20 disabled:opacity-50"
                >
                  {savingSubject ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  <span>Log Course Marks</span>
                </button>
              </form>
            </div>

            {/* Course Marks List */}
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                Coursework Scores & Letter Grades
              </h4>
              <div className="space-y-2">
                {subjects.map((sub, idx) => (
                  <div
                    key={sub.id || idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-800 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-200">{sub.subject}</span>
                      <span className="text-[10px] text-slate-500 ml-2 font-mono">Sem {sub.semester}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-indigo-400">{sub.marks}/100</span>
                      <span className="px-2 py-0.5 rounded font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {sub.grade}
                      </span>
                      <button
                        onClick={() => handleDeleteSubject(sub.id, idx)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                        title="Delete course"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
