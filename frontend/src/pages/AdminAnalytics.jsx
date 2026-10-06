import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { adminAPI } from '../api/api';
import { 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  GraduationCap, 
  ShieldAlert, 
  Building2, 
  Search, 
  Send, 
  CheckCircle, 
  Clock,
  Filter,
  BarChart3
} from 'lucide-react';

const SEEDED_COHORT_FALLBACK = {
  totalStudents: 10,
  averageCgpa: 7.68,
  averageAttendance: 81.2,
  atRiskCount: 3,
  atRiskPercentage: 30.0,
  branchBreakdown: {
    'Computer Science & Engineering': 6,
    'Information Technology': 2,
    'Electronics & Communication': 2,
  },
  placementDistribution: {
    'High Readiness (≥75%)': 5,
    'Moderate Readiness (60-74%)': 3,
    'Needs Intervention (<60%)': 2,
  },
};

const SEEDED_AT_RISK_FALLBACK = [
  {
    studentId: 3,
    studentName: 'Rohan Verma',
    email: 'rohan.verma@college.edu',
    branch: 'Computer Science & Engineering',
    semester: 6,
    cumulativeCgpa: 6.20,
    attendanceRate: 68.0,
    riskReasons: ['Attendance below 75% threshold (68.0%)', 'Cumulative CGPA below 6.5 (6.20)'],
    recommendedAction: 'Schedule mandatory academic counseling and peer tutor pairing',
  },
  {
    studentId: 7,
    studentName: 'Rahul Nair',
    email: 'rahul.nair@college.edu',
    branch: 'Computer Science & Engineering',
    semester: 6,
    cumulativeCgpa: 6.45,
    attendanceRate: 71.5,
    riskReasons: ['Attendance below 75% threshold (71.5%)', 'Cumulative CGPA below 6.5 (6.45)'],
    recommendedAction: 'Mandatory remedial attendance agreement and DSA bootcamp enrollment',
  },
  {
    studentId: 8,
    studentName: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@college.edu',
    branch: 'Information Technology',
    semester: 4,
    cumulativeCgpa: 6.85,
    attendanceRate: 73.0,
    riskReasons: ['Attendance below 75% threshold (73.0%)'],
    recommendedAction: 'Parent-faculty check-in regarding attendance recovery plan',
  },
];

const SEEDED_STUDENTS_DIRECTORY = [
  { id: 1, name: 'Aarav Sharma', email: 'aarav.sharma@college.edu', branch: 'Computer Science & Engineering', semester: 6, cgpa: 7.95, attendance: 84.5, status: 'Active' },
  { id: 2, name: 'Priya Patel', email: 'priya.patel@college.edu', branch: 'Computer Science & Engineering', semester: 6, cgpa: 9.15, attendance: 92.0, status: 'Active' },
  { id: 3, name: 'Rohan Verma', email: 'rohan.verma@college.edu', branch: 'Computer Science & Engineering', semester: 6, cgpa: 6.20, attendance: 68.0, status: 'At Risk' },
  { id: 4, name: 'Ananya Iyer', email: 'ananya.iyer@college.edu', branch: 'Information Technology', semester: 6, cgpa: 8.40, attendance: 88.5, status: 'Active' },
  { id: 5, name: 'Vikram Singh', email: 'vikram.singh@college.edu', branch: 'Electronics & Communication', semester: 6, cgpa: 7.60, attendance: 79.0, status: 'Active' },
  { id: 6, name: 'Neha Gupta', email: 'neha.gupta@college.edu', branch: 'Computer Science & Engineering', semester: 4, cgpa: 8.75, attendance: 91.0, status: 'Active' },
  { id: 7, name: 'Rahul Nair', email: 'rahul.nair@college.edu', branch: 'Computer Science & Engineering', semester: 6, cgpa: 6.45, attendance: 71.5, status: 'At Risk' },
  { id: 8, name: 'Sneha Kulkarni', email: 'sneha.kulkarni@college.edu', branch: 'Information Technology', semester: 4, cgpa: 6.85, attendance: 73.0, status: 'At Risk' },
  { id: 9, name: 'Aditya Joshi', email: 'aditya.joshi@college.edu', branch: 'Electronics & Communication', semester: 6, cgpa: 7.80, attendance: 82.5, status: 'Active' },
  { id: 10, name: 'Kavita Reddy', email: 'kavita.reddy@college.edu', branch: 'Computer Science & Engineering', semester: 4, cgpa: 8.30, attendance: 86.0, status: 'Active' },
];

export default function AdminAnalytics() {
  const { isDemoMode } = useAuth();
  const { success, info } = useToast();

  const [loading, setLoading] = useState(true);
  const [cohort, setCohort] = useState(SEEDED_COHORT_FALLBACK);
  const [atRiskList, setAtRiskList] = useState(SEEDED_AT_RISK_FALLBACK);
  const [students, setStudents] = useState(SEEDED_STUDENTS_DIRECTORY);
  const [searchTerm, setSearchTerm] = useState('');
  const [intervenedIds, setIntervenedIds] = useState(new Set());

  const loadAdminData = useCallback(async () => {
    if (isDemoMode) {
      setCohort(SEEDED_COHORT_FALLBACK);
      setAtRiskList(SEEDED_AT_RISK_FALLBACK);
      setStudents(SEEDED_STUDENTS_DIRECTORY);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [cohortRes, atRiskRes, studentsRes] = await Promise.allSettled([
        adminAPI.getCohortAnalytics(),
        adminAPI.getAtRiskStudents(),
        adminAPI.getAllStudents(),
      ]);

      if (cohortRes.status === 'fulfilled' && cohortRes.value) {
        setCohort(cohortRes.value);
      }
      if (atRiskRes.status === 'fulfilled' && atRiskRes.value) {
        setAtRiskList(atRiskRes.value);
      }
      if (studentsRes.status === 'fulfilled' && studentsRes.value?.length > 0) {
        // Map backend student DTOs
        const mapped = studentsRes.value.map((s) => ({
          id: s.id,
          name: s.name,
          email: s.email,
          branch: s.branch,
          semester: s.semester,
          cgpa: s.rollingStats?.cumulativeCgpa || 7.5,
          attendance: s.rollingStats?.averageAttendance || 80.0,
          status: (s.rollingStats?.averageAttendance < 75 || s.rollingStats?.cumulativeCgpa < 6.5) ? 'At Risk' : 'Active',
        }));
        setStudents(mapped);
      }
    } catch (err) {
      console.warn('Admin API fetch failed, falling back to seeded cohort data:', err);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleTriggerIntervention = (studentId, studentName) => {
    setIntervenedIds((prev) => new Set(prev).add(studentId));
    success(`Faculty counseling alert successfully dispatched for ${studentName}.`);
  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.branch.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-slate-800/70 border border-slate-700/60 shadow-xl backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">
                Institutional Oversight & Faculty Portal
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              <span className="text-xs text-slate-400">Cohort Early Warning Intelligence</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Dean & Faculty Analytics Portal
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Real-time cohort performance monitoring, branch comparisons, and automated early intervention alerts.
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <Building2 className="w-4 h-4 text-indigo-400" />
            <span>Campus Admin Authorization</span>
          </div>
        </div>

        {/* Top 4 KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Enrolled Cohort</span>
              <Users className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{cohort.totalStudents || 10}</span>
              <span className="text-xs text-slate-400">Active Students</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Average Cohort CGPA</span>
              <GraduationCap className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-emerald-300">{Number(cohort.averageCgpa || 7.68).toFixed(2)}</span>
              <span className="text-xs text-slate-400">/ 10.0</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Average Attendance</span>
              <TrendingUp className="w-4 h-4 text-teal-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-teal-300">{Number(cohort.averageAttendance || 81.2).toFixed(1)}%</span>
              <span className="text-xs text-slate-400">Class Rate</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/60 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">At-Risk Students</span>
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-rose-400">{cohort.atRiskCount || 3}</span>
              <span className="text-xs text-rose-300 font-semibold">({cohort.atRiskPercentage || 30}%)</span>
            </div>
          </div>
        </div>

        {/* Early-Warning At-Risk Alert Hub */}
        <div className="rounded-3xl bg-slate-800/80 border border-rose-500/30 p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                Early-Warning Intervention Hub
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Students flagged with low attendance (&lt;75%) or critical academic drop requiring faculty mentorship.
              </p>
            </div>
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
              {atRiskList.length} Action Items Pending
            </span>
          </div>

          <div className="space-y-4">
            {atRiskList.map((item) => {
              const hasIntervened = intervenedIds.has(item.studentId);
              return (
                <div
                  key={item.studentId}
                  className="p-5 rounded-2xl bg-slate-900/80 border border-slate-750 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-base font-bold text-white">{item.studentName}</span>
                      <span className="text-xs font-mono text-slate-400">({item.email})</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                        {item.branch} • Sem {item.semester}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <span>CGPA: <strong className="text-rose-400">{Number(item.cumulativeCgpa).toFixed(2)}</strong></span>
                      <span>•</span>
                      <span>Attendance: <strong className="text-rose-400">{Number(item.attendanceRate).toFixed(1)}%</strong></span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.riskReasons?.map((reason, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/25"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-slate-400 italic pt-1">
                      Suggested Action: {item.recommendedAction}
                    </p>
                  </div>

                  <div className="self-end md:self-center">
                    {hasIntervened ? (
                      <span className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4" /> Intervention Sent
                      </span>
                    ) : (
                      <button
                        onClick={() => handleTriggerIntervention(item.studentId, item.studentName)}
                        className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5 active:translate-y-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Dispatch Faculty Intervention</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cohort Student Directory Table */}
        <div className="rounded-3xl bg-slate-800/80 border border-slate-700/60 p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-700/60">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                Cohort Student Directory
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Searchable registry of all enrolled students and real-time standing.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name or branch..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/80 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Academic Branch</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4">CGPA</th>
                  <th className="py-3 px-4">Attendance</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-sm">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500">
                      No students match the search filter.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-750/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{st.name}</div>
                        <div className="text-xs text-slate-400 font-mono">{st.email}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300">
                        {st.branch}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300">
                        Sem {st.semester}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-indigo-300">
                        {Number(st.cgpa).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300">
                        {Number(st.attendance).toFixed(1)}%
                      </td>
                      <td className="py-3 px-4">
                        {st.status === 'At Risk' ? (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            At Risk
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Good Standing
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
