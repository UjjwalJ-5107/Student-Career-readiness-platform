import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { academicAPI, subjectAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import TrendChart from '../components/TrendChart';
import { Plus, Trash2, Save, TrendingUp, Loader2 } from 'lucide-react';

export default function AcademicOverview() {
  const { studentId, isDemoMode } = useAuth();
  const { success, error } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingRecord, setSavingRecord] = useState(false);
  const [savingSubject, setSavingSubject] = useState(false);

  const [records, setRecords] = useState(BLUEPRINT_MOCK_DATA.academicHistory);
  const [subjects, setSubjects] = useState(BLUEPRINT_MOCK_DATA.subjects);
  const [stats, setStats] = useState(BLUEPRINT_MOCK_DATA.studentProfile.rollingStats);

  const [newRecord, setNewRecord] = useState({
    semester: 6,
    cgpa: '8.25',
    credits: 24,
    attendance: '88.0',
  });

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
      success(`Semester ${payload.semester} academic record saved.`);
      loadData();
    } catch (err) {
      console.error('Failed to save academic record:', err);
      error(err.response?.data?.message || 'Failed to submit record.');
    } finally {
      setSavingRecord(false);
    }
  };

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
    <div className="min-h-screen bg-[#F8F9FA] py-7 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="pb-5 border-b border-[#E4E4E7]">
          <h1 className="font-serif text-2xl sm:text-3xl text-[#18181B] tracking-tight">
            Course Progress & Grades
          </h1>
          <p className="text-sm text-[#52525B] mt-1 max-w-2xl">
            Semester CGPA progression, attendance compliance, and course-by-course grades.
          </p>
        </div>

        {/* Summary KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <p className="text-xs font-medium text-[#52525B]">Cumulative CGPA</p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-serif text-3xl text-[#18181B] tabular-nums">
                {stats?.cumulativeCgpa || stats?.latestCgpa || '7.95'}
              </span>
              <span className="text-xs text-[#52525B]">/ 10.00</span>
            </div>
            <p className="text-xs text-[#15803D] mt-2 inline-flex items-center gap-1 font-medium">
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Steady upward trajectory</span>
            </p>
          </div>

          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <p className="text-xs font-medium text-[#52525B]">Average Attendance</p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-serif text-3xl text-[#18181B] tabular-nums">
                {stats?.averageAttendance || '84.5'}%
              </span>
              <span className="text-xs text-[#52525B]">Target: 75%+</span>
            </div>
            <p className="text-xs text-[#52525B] mt-2">Meets university exam eligibility</p>
          </div>

          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <p className="text-xs font-medium text-[#52525B]">Credits Completed</p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-serif text-3xl text-[#18181B] tabular-nums">
                {stats?.totalCredits || stats?.completedCredits || 124}
              </span>
              <span className="text-xs text-[#52525B]">of 160 required</span>
            </div>
            <p className="text-xs text-[#52525B] mt-2">On schedule for graduation</p>
          </div>
        </div>

        {/* CGPA Progression Chart */}
        <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#E4E4E7]">
            <div>
              <h2 className="font-serif text-lg text-[#18181B]">Semester CGPA Trend</h2>
              <p className="text-xs text-[#52525B]">Completed semester results</p>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
              {records.length} semesters
            </span>
          </div>

          <TrendChart data={records} height={200} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Semester Academic Records */}
          <div className="space-y-6">
            <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
              <div className="pb-3.5 mb-4 border-b border-[#E4E4E7]">
                <h3 className="font-serif text-base text-[#18181B]">Add Semester Record</h3>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Updates rolling CGPA, attendance rate, and completed credits.
                </p>
              </div>

              <form onSubmit={handleAddRecord} className="space-y-4">
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Semester</label>
                    <select
                      value={newRecord.semester}
                      onChange={(e) => setNewRecord({ ...newRecord, semester: Number(e.target.value) })}
                      className="select-control"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Semester {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      Semester CGPA (0–10)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      required
                      value={newRecord.cgpa}
                      onChange={(e) => setNewRecord({ ...newRecord, cgpa: e.target.value })}
                      className="input-control font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      Attendance (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      required
                      value={newRecord.attendance}
                      onChange={(e) => setNewRecord({ ...newRecord, attendance: e.target.value })}
                      className="input-control font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Credits</label>
                    <input
                      type="number"
                      min="1"
                      max="40"
                      required
                      value={newRecord.credits}
                      onChange={(e) => setNewRecord({ ...newRecord, credits: Number(e.target.value) })}
                      className="input-control font-mono"
                    />
                  </div>
                </div>

                <button type="submit" disabled={savingRecord} className="btn-navy w-full">
                  {savingRecord ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" strokeWidth={1.75} />
                  )}
                  <span>Save Semester Record</span>
                </button>
              </form>
            </div>

            {/* Semester History Table */}
            <div className="rounded-lg bg-white border border-[#E4E4E7] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7]">
                <h4 className="text-sm font-semibold text-[#18181B]">Semester History</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F8F9FA] text-[#52525B] uppercase tracking-wider text-[11px] border-b border-[#E4E4E7]">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">Semester</th>
                      <th className="py-2.5 px-4 font-semibold">CGPA</th>
                      <th className="py-2.5 px-4 font-semibold">Attendance</th>
                      <th className="py-2.5 px-4 font-semibold">Credits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7] font-mono">
                    {records.map((r) => (
                      <tr key={r.semester} className="hover:bg-[#F8F9FA]">
                        <td className="py-2.5 px-4 font-sans font-medium text-[#18181B]">
                          Sem {r.semester}
                        </td>
                        <td className="py-2.5 px-4 text-[#1E3A8A] font-semibold tabular-nums">
                          {parseFloat(r.cgpa).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-4 text-[#15803D] tabular-nums">
                          {parseFloat(r.attendance).toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-4 text-[#52525B] tabular-nums">{r.credits}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Coursework Marks & Grades */}
          <div className="space-y-6">
            <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
              <div className="pb-3.5 mb-4 border-b border-[#E4E4E7]">
                <h3 className="font-serif text-base text-[#18181B]">Log Coursework Marks</h3>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Record internal marks and letter grades per subject.
                </p>
              </div>

              <form onSubmit={handleAddSubject} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Distributed Systems"
                    value={newSubject.subject}
                    onChange={(e) => setNewSubject({ ...newSubject, subject: e.target.value })}
                    className="input-control"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Semester</label>
                    <select
                      value={newSubject.semester}
                      onChange={(e) => setNewSubject({ ...newSubject, semester: Number(e.target.value) })}
                      className="select-control"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Sem {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      Marks (0–100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      placeholder="85"
                      value={newSubject.marks}
                      onChange={(e) => setNewSubject({ ...newSubject, marks: e.target.value })}
                      className="input-control font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Grade</label>
                    <select
                      value={newSubject.grade}
                      onChange={(e) => setNewSubject({ ...newSubject, grade: e.target.value })}
                      className="select-control font-mono font-semibold"
                    >
                      {['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button type="submit" disabled={savingSubject} className="btn-navy w-full">
                  {savingSubject ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" strokeWidth={1.75} />
                  )}
                  <span>Add Course Marks</span>
                </button>
              </form>
            </div>

            {/* Course Marks List */}
            <div className="rounded-lg bg-white border border-[#E4E4E7] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#18181B]">Coursework Grades</h4>
                <span className="text-xs text-[#52525B]">{subjects.length} courses</span>
              </div>

              <div className="divide-y divide-[#E4E4E7]">
                {subjects.map((sub, idx) => (
                  <div
                    key={sub.id || idx}
                    className="flex items-center justify-between px-5 py-3 text-xs hover:bg-[#F8F9FA]"
                  >
                    <div>
                      <span className="font-medium text-[#18181B]">{sub.subject}</span>
                      <span className="text-[#52525B] ml-2">Sem {sub.semester}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-medium text-[#18181B] tabular-nums">
                        {sub.marks}/100
                      </span>
                      <span className="px-2 py-0.5 rounded font-mono font-semibold bg-[#F8F9FA] text-[#1E3A8A] border border-[#E4E4E7]">
                        {sub.grade}
                      </span>
                      <button
                        onClick={() => handleDeleteSubject(sub.id, idx)}
                        className="text-zinc-400 hover:text-[#B91C1C] p-1 transition-colors"
                        title="Delete course"
                        aria-label={`Delete ${sub.subject}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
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
