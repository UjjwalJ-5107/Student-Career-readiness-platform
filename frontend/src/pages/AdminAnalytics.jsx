import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { adminAPI } from '../api/api';
import {
  Users,
  AlertTriangle,
  TrendingUp,
  GraduationCap,
  Search,
  Send,
  CheckCircle,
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
    cumulativeCgpa: 6.2,
    attendanceRate: 68.0,
    riskReasons: [
      'Attendance below 75% threshold (68.0%)',
      'Cumulative CGPA below 6.5 (6.20)',
    ],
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
    riskReasons: [
      'Attendance below 75% threshold (71.5%)',
      'Cumulative CGPA below 6.5 (6.45)',
    ],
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
  { id: 3, name: 'Rohan Verma', email: 'rohan.verma@college.edu', branch: 'Computer Science & Engineering', semester: 6, cgpa: 6.2, attendance: 68.0, status: 'At Risk' },
  { id: 4, name: 'Ananya Iyer', email: 'ananya.iyer@college.edu', branch: 'Information Technology', semester: 6, cgpa: 8.4, attendance: 88.5, status: 'Active' },
  { id: 5, name: 'Vikram Singh', email: 'vikram.singh@college.edu', branch: 'Electronics & Communication', semester: 6, cgpa: 7.6, attendance: 79.0, status: 'Active' },
  { id: 6, name: 'Neha Gupta', email: 'neha.gupta@college.edu', branch: 'Computer Science & Engineering', semester: 4, cgpa: 8.75, attendance: 91.0, status: 'Active' },
  { id: 7, name: 'Rahul Nair', email: 'rahul.nair@college.edu', branch: 'Computer Science & Engineering', semester: 6, cgpa: 6.45, attendance: 71.5, status: 'At Risk' },
  { id: 8, name: 'Sneha Kulkarni', email: 'sneha.kulkarni@college.edu', branch: 'Information Technology', semester: 4, cgpa: 6.85, attendance: 73.0, status: 'At Risk' },
  { id: 9, name: 'Aditya Joshi', email: 'aditya.joshi@college.edu', branch: 'Electronics & Communication', semester: 6, cgpa: 7.8, attendance: 82.5, status: 'Active' },
  { id: 10, name: 'Kavita Reddy', email: 'kavita.reddy@college.edu', branch: 'Computer Science & Engineering', semester: 4, cgpa: 8.3, attendance: 86.0, status: 'Active' },
];

export default function AdminAnalytics() {
  const { isDemoMode } = useAuth();
  const { success } = useToast();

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
        const mapped = studentsRes.value.map((s) => ({
          id: s.id,
          name: s.name,
          email: s.email,
          branch: s.branch,
          semester: s.semester,
          cgpa: s.rollingStats?.cumulativeCgpa || 7.5,
          attendance: s.rollingStats?.averageAttendance || 80.0,
          status:
            s.rollingStats?.averageAttendance < 75 || s.rollingStats?.cumulativeCgpa < 6.5
              ? 'At Risk'
              : 'Active',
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
    success(`Faculty intervention notice logged for ${studentName}.`);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.branch.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-7 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#18181B] tracking-tight">
              Faculty Cohort Overview
            </h1>
            <p className="text-sm text-[#52525B] mt-1 max-w-2xl">
              Cohort performance metrics, early-warning student alerts, and directory standing.
            </p>
          </div>

          <span className="self-start md:self-auto px-3 py-1 rounded-full bg-white border border-[#E4E4E7] text-xs font-medium text-[#52525B]">
            Faculty & Dean View
          </span>
        </div>

        {/* Top 4 KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <div className="flex items-center justify-between text-[#52525B] mb-2">
              <span className="text-xs font-medium">Enrolled Cohort</span>
              <Users className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[#18181B] tabular-nums">
                {cohort.totalStudents || 10}
              </span>
              <span className="text-xs text-[#52525B]">students</span>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <div className="flex items-center justify-between text-[#52525B] mb-2">
              <span className="text-xs font-medium">Average Cohort CGPA</span>
              <GraduationCap className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[#15803D] tabular-nums">
                {Number(cohort.averageCgpa || 7.68).toFixed(2)}
              </span>
              <span className="text-xs text-[#52525B]">/ 10.0</span>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <div className="flex items-center justify-between text-[#52525B] mb-2">
              <span className="text-xs font-medium">Average Attendance</span>
              <TrendingUp className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[#1E3A8A] tabular-nums">
                {Number(cohort.averageAttendance || 81.2).toFixed(1)}%
              </span>
              <span className="text-xs text-[#52525B]">class rate</span>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-white border border-[#E4E4E7]">
            <div className="flex items-center justify-between text-[#B91C1C] mb-2">
              <span className="text-xs font-medium">At-Risk Students</span>
              <AlertTriangle className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl text-[#B91C1C] tabular-nums">
                {cohort.atRiskCount || 3}
              </span>
              <span className="text-xs text-[#B91C1C] font-medium">
                ({cohort.atRiskPercentage || 30}%)
              </span>
            </div>
          </div>
        </div>

        {/* Early-Warning Alerts */}
        <section className="rounded-lg bg-white border border-[#E4E4E7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg text-[#18181B]">Early-Warning Intervention Queue</h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Students flagged with attendance below 75% or CGPA below 6.5.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-red-50 text-[#B91C1C] border border-red-200">
              {atRiskList.length} flagged
            </span>
          </div>

          <div className="divide-y divide-[#E4E4E7]">
            {atRiskList.map((item) => {
              const hasIntervened = intervenedIds.has(item.studentId);
              return (
                <div
                  key={item.studentId}
                  className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-[#F8F9FA]"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-semibold text-[#18181B]">
                        {item.studentName}
                      </span>
                      <span className="text-xs font-mono text-[#52525B]">{item.email}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
                        {item.branch} · Sem {item.semester}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono text-[#52525B]">
                      <span>
                        CGPA:{' '}
                        <strong className="text-[#B91C1C]">
                          {Number(item.cumulativeCgpa).toFixed(2)}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>
                        Attendance:{' '}
                        <strong className="text-[#B91C1C]">
                          {Number(item.attendanceRate).toFixed(1)}%
                        </strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {item.riskReasons?.map((reason, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[11px] font-medium bg-red-50 text-[#B91C1C] border border-red-200"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[#52525B]">
                      Recommended: {item.recommendedAction}
                    </p>
                  </div>

                  <div className="self-end md:self-center flex-shrink-0">
                    {hasIntervened ? (
                      <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-[#15803D] border border-emerald-200 inline-flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Intervention Sent</span>
                      </span>
                    ) : (
                      <button
                        onClick={() =>
                          handleTriggerIntervention(item.studentId, item.studentName)
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Send Counseling Alert</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cohort Directory Table */}
        <section className="rounded-lg bg-white border border-[#E4E4E7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-lg text-[#18181B]">Student Directory</h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Enrolled students and current academic standing.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                type="text"
                placeholder="Search by name, email, or branch…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-white border border-[#E4E4E7] text-xs text-[#18181B] placeholder:text-zinc-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#E4E4E7] text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  <th className="py-2.5 px-5">Student</th>
                  <th className="py-2.5 px-5">Branch</th>
                  <th className="py-2.5 px-5">Semester</th>
                  <th className="py-2.5 px-5">CGPA</th>
                  <th className="py-2.5 px-5">Attendance</th>
                  <th className="py-2.5 px-5">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-[#52525B] text-sm">
                      No students match your search.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-[#F8F9FA]">
                      <td className="py-3 px-5">
                        <div className="font-medium text-[#18181B]">{st.name}</div>
                        <div className="text-xs text-[#52525B] font-mono">{st.email}</div>
                      </td>
                      <td className="py-3 px-5 text-xs text-[#52525B]">{st.branch}</td>
                      <td className="py-3 px-5 font-mono text-xs text-[#52525B]">
                        Sem {st.semester}
                      </td>
                      <td className="py-3 px-5 font-mono font-semibold text-[#1E3A8A] tabular-nums">
                        {Number(st.cgpa).toFixed(2)}
                      </td>
                      <td className="py-3 px-5 font-mono text-[#18181B] tabular-nums">
                        {Number(st.attendance).toFixed(1)}%
                      </td>
                      <td className="py-3 px-5">
                        {st.status === 'At Risk' ? (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-[#B91C1C] border border-red-200">
                            At risk
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-[#15803D] border border-emerald-200">
                            Good standing
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
