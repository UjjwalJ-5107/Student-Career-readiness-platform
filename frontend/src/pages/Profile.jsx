import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { studentAPI, academicAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { Plus, Save, Loader2, Trash2 } from 'lucide-react';

export default function Profile() {
  const { user, studentId, isDemoMode } = useAuth();
  const { success, error } = useToast();

  const [savingRecord, setSavingRecord] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || 'Aarav Sharma',
    email: user?.email || 'aarav.sharma@college.edu',
    branch: user?.branch || 'Computer Science & Engineering',
    batch: user?.batch || '2022-2026',
    semester: user?.semester || 6,
  });

  const [newRecord, setNewRecord] = useState({
    semester: 6,
    cgpa: '8.20',
    credits: 24,
    attendance: '87.50',
  });

  const [history, setHistory] = useState(BLUEPRINT_MOCK_DATA.academicHistory);

  const [subjects, setSubjects] = useState([
    { name: 'Advanced Algorithms', marks: 84, grade: 'A' },
    { name: 'Database Management Systems', marks: 76, grade: 'B+' },
    { name: 'Object Oriented Software Design', marks: 92, grade: 'A+' },
    { name: 'Computer Networks', marks: 80, grade: 'A' },
  ]);
  const [newSubject, setNewSubject] = useState({ name: '', marks: '', grade: 'A' });

  const [skills, setSkills] = useState(BLUEPRINT_MOCK_DATA.skills);
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Intermediate', evidenceCount: 1 });

  const [projectStats, setProjectStats] = useState({
    projectsCount: 3,
    internshipMonths: 2,
    dsaScore: 68,
    dbmsScore: 78,
    aptitudeScore: 82,
  });

  useEffect(() => {
    const fetchData = async () => {
      if (isDemoMode) return;

      try {
        const [profileRes, recordsRes] = await Promise.allSettled([
          studentAPI.getMyProfile(),
          academicAPI.getMyRecords(),
        ]);

        if (profileRes.status === 'fulfilled' && profileRes.value) {
          setProfileData((prev) => ({
            ...prev,
            ...profileRes.value,
          }));
        }

        if (recordsRes.status === 'fulfilled' && recordsRes.value?.length > 0) {
          setHistory(recordsRes.value);
        }
      } catch (err) {
        console.warn('Profile fetch error:', err);
      }
    };

    fetchData();
  }, [isDemoMode]);

  const handleAddAcademicRecord = async (e) => {
    e.preventDefault();
    setSavingRecord(true);

    try {
      const payload = {
        studentId: studentId || user?.studentId || 1,
        semester: Number(newRecord.semester),
        cgpa: parseFloat(newRecord.cgpa),
        credits: Number(newRecord.credits),
        attendance: parseFloat(newRecord.attendance),
      };

      if (!isDemoMode) {
        await academicAPI.addRecord(payload);
      }

      setHistory((prev) => [
        ...prev.filter((r) => r.semester !== payload.semester),
        { id: Date.now(), ...payload },
      ]);

      success(`Semester ${payload.semester} academic record saved.`);
    } catch (err) {
      console.error('Failed to add academic record:', err);
      error(err.response?.data?.message || 'Failed to submit academic record.');
    } finally {
      setSavingRecord(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);

    try {
      if (!isDemoMode) {
        await studentAPI.updateMyProfile({
          ...profileData,
          semester: Number(profileData.semester),
        });
      }
      success('Student profile updated.');
    } catch (err) {
      console.error('Failed to update profile:', err);
      error('Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubject.name || !newSubject.marks) return;

    setSubjects((prev) => [
      ...prev,
      { name: newSubject.name, marks: Number(newSubject.marks), grade: newSubject.grade },
    ]);
    setNewSubject({ name: '', marks: '', grade: 'A' });
    success('Subject score added.');
  };

  const handleRemoveSubject = (idx) => {
    setSubjects((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.name) return;

    setSkills((prev) => [
      ...prev,
      {
        skillName: newSkill.name,
        name: newSkill.name,
        level: newSkill.level,
        evidenceCount: Number(newSkill.evidenceCount) || 1,
      },
    ]);
    setNewSkill({ name: '', level: 'Intermediate', evidenceCount: 1 });
    success('Skill added to profile.');
  };

  const handleRemoveSkill = (skillLabel) => {
    setSkills((prev) => prev.filter((s) => (s.skillName || s.name) !== skillLabel));
  };

  const handleSavePortfolio = (e) => {
    e.preventDefault();
    success('Diagnostic and experience values updated.');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-7 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="pb-5 border-b border-[#E4E4E7]">
          <h1 className="font-serif text-2xl sm:text-3xl text-[#18181B] tracking-tight">
            Profile & Academic Records
          </h1>
          <p className="text-sm text-[#52525B] mt-1 max-w-2xl">
            Manage personal details, semester grades, attendance records, and technical skills.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* 1. Semester Academic Record */}
            <section className="rounded-lg bg-white border border-[#E4E4E7]">
              <div className="px-5 py-4 border-b border-[#E4E4E7]">
                <h2 className="font-serif text-lg text-[#18181B]">Semester Academic Record</h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Log semester CGPA, attendance percentage, and completed credits.
                </p>
              </div>

              <div className="p-5">
                <form onSubmit={handleAddAcademicRecord} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#52525B] mb-1">
                        Semester
                      </label>
                      <select
                        value={newRecord.semester}
                        onChange={(e) =>
                          setNewRecord({ ...newRecord, semester: Number(e.target.value) })
                        }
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
                        Semester CGPA (0.00 – 10.00)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.00"
                        max="10.00"
                        required
                        value={newRecord.cgpa}
                        onChange={(e) => setNewRecord({ ...newRecord, cgpa: e.target.value })}
                        placeholder="8.20"
                        className="input-control font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#52525B] mb-1">
                        Attendance Rate (0.0 – 100.0%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.0"
                        max="100.0"
                        required
                        value={newRecord.attendance}
                        onChange={(e) =>
                          setNewRecord({ ...newRecord, attendance: e.target.value })
                        }
                        placeholder="87.5"
                        className="input-control font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#52525B] mb-1">
                        Credits Completed
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="40"
                        required
                        value={newRecord.credits}
                        onChange={(e) =>
                          setNewRecord({ ...newRecord, credits: Number(e.target.value) })
                        }
                        placeholder="24"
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
                    <span>Save Academic Record</span>
                  </button>
                </form>
              </div>

              <div className="border-t border-[#E4E4E7]">
                <div className="px-5 py-3 bg-[#F8F9FA] border-b border-[#E4E4E7]">
                  <h3 className="text-xs font-semibold text-[#52525B]">Recorded Semesters</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F8F9FA] text-[#52525B] uppercase tracking-wider text-[11px] border-b border-[#E4E4E7]">
                      <tr>
                        <th className="py-2.5 px-5 font-semibold">Semester</th>
                        <th className="py-2.5 px-5 font-semibold">CGPA</th>
                        <th className="py-2.5 px-5 font-semibold">Attendance</th>
                        <th className="py-2.5 px-5 font-semibold">Credits</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] font-mono">
                      {history.map((rec) => (
                        <tr key={rec.semester} className="hover:bg-[#F8F9FA]">
                          <td className="py-2.5 px-5 font-sans font-medium text-[#18181B]">
                            Sem {rec.semester}
                          </td>
                          <td className="py-2.5 px-5 text-[#1E3A8A] font-semibold tabular-nums">
                            {rec.cgpa}
                          </td>
                          <td className="py-2.5 px-5 text-[#15803D] tabular-nums">
                            {rec.attendance}%
                          </td>
                          <td className="py-2.5 px-5 text-[#52525B] tabular-nums">{rec.credits}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* 2. Coursework Marks */}
            <section className="rounded-lg bg-white border border-[#E4E4E7]">
              <div className="px-5 py-4 border-b border-[#E4E4E7]">
                <h2 className="font-serif text-lg text-[#18181B]">Subject Marks & Grades</h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Course-level scores across current coursework.
                </p>
              </div>

              <div className="p-5 border-b border-[#E4E4E7] bg-[#F8F9FA]/50">
                <form onSubmit={handleAddSubject} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Subject name (e.g. Distributed Systems)"
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    className="sm:col-span-2 input-control"
                  />
                  <input
                    type="number"
                    placeholder="Marks (0–100)"
                    min="0"
                    max="100"
                    value={newSubject.marks}
                    onChange={(e) => setNewSubject({ ...newSubject, marks: e.target.value })}
                    className="input-control font-mono"
                  />
                  <button type="submit" className="btn-navy">
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Add Subject</span>
                  </button>
                </form>
              </div>

              <div className="divide-y divide-[#E4E4E7]">
                {subjects.map((sub, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-5 py-3 text-xs hover:bg-[#F8F9FA]"
                  >
                    <span className="font-medium text-[#18181B]">{sub.name || sub.subject}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-medium text-[#18181B] tabular-nums">
                        {sub.marks}/100
                      </span>
                      <span className="px-2 py-0.5 rounded font-mono font-semibold bg-[#F8F9FA] text-[#1E3A8A] border border-[#E4E4E7]">
                        {sub.grade}
                      </span>
                      <button
                        onClick={() => handleRemoveSubject(idx)}
                        className="text-zinc-400 hover:text-[#B91C1C] p-1 transition-colors"
                        aria-label="Remove subject"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Technical Skills */}
            <section className="rounded-lg bg-white border border-[#E4E4E7]">
              <div className="px-5 py-4 border-b border-[#E4E4E7]">
                <h2 className="font-serif text-lg text-[#18181B]">Technical Skills</h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Verified skills and supporting project or coursework evidence.
                </p>
              </div>

              <div className="p-5 border-b border-[#E4E4E7] bg-[#F8F9FA]/50">
                <form onSubmit={handleAddSkill} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Skill name (e.g. React, Python)"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    className="sm:col-span-2 input-control"
                  />
                  <input
                    type="number"
                    placeholder="Evidence count"
                    min="1"
                    max="20"
                    value={newSkill.evidenceCount}
                    onChange={(e) => setNewSkill({ ...newSkill, evidenceCount: e.target.value })}
                    className="input-control font-mono"
                  />
                  <button type="submit" className="btn-navy">
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Add Skill</span>
                  </button>
                </form>
              </div>

              <div className="p-5 flex flex-wrap gap-2">
                {skills.map((s, idx) => {
                  const label = s.skillName || s.name;
                  return (
                    <div
                      key={s.id || label || idx}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F8F9FA] border border-[#E4E4E7] text-xs"
                    >
                      <span className="font-medium text-[#18181B]">{label}</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-[#15803D] border border-emerald-200 text-[11px] font-mono">
                        {s.evidenceCount} {s.evidenceCount === 1 ? 'evidence' : 'evidences'}
                      </span>
                      <button
                        onClick={() => handleRemoveSkill(label)}
                        className="text-zinc-400 hover:text-[#B91C1C] transition-colors"
                        aria-label={`Remove skill ${label}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Student Info */}
            <section className="rounded-lg bg-white border border-[#E4E4E7]">
              <div className="px-5 py-4 border-b border-[#E4E4E7]">
                <h2 className="font-serif text-base text-[#18181B]">Student Information</h2>
                <p className="text-xs text-[#52525B] mt-0.5">Enrollment and contact details</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-5 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="input-control"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">
                    College Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={profileData.email}
                    className="w-full bg-[#F8F9FA] border border-[#E4E4E7] rounded-lg px-3 py-2 text-sm text-[#52525B] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">
                    Department / Branch
                  </label>
                  <input
                    type="text"
                    value={profileData.branch}
                    onChange={(e) => setProfileData({ ...profileData, branch: e.target.value })}
                    className="input-control"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      Batch
                    </label>
                    <input
                      type="text"
                      value={profileData.batch}
                      onChange={(e) => setProfileData({ ...profileData, batch: e.target.value })}
                      className="input-control"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      Semester
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={profileData.semester}
                      onChange={(e) =>
                        setProfileData({ ...profileData, semester: Number(e.target.value) })
                      }
                      className="input-control font-mono"
                    />
                  </div>
                </div>

                <button type="submit" disabled={savingProfile} className="btn-navy w-full mt-1">
                  {savingProfile ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
                  )}
                  <span>Save Profile</span>
                </button>
              </form>
            </section>

            {/* Diagnostics & Experience */}
            <section className="rounded-lg bg-white border border-[#E4E4E7]">
              <div className="px-5 py-4 border-b border-[#E4E4E7]">
                <h2 className="font-serif text-base text-[#18181B]">Diagnostics & Experience</h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Benchmark values used for readiness scoring
                </p>
              </div>

              <form onSubmit={handleSavePortfolio} className="p-5 space-y-4 text-xs">
                <div>
                  <div className="flex justify-between font-medium text-[#18181B] mb-1">
                    <span>DSA Diagnostic Score</span>
                    <span className="font-mono text-[#1E3A8A]">{projectStats.dsaScore}/100</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={projectStats.dsaScore}
                    onChange={(e) =>
                      setProjectStats({ ...projectStats, dsaScore: Number(e.target.value) })
                    }
                    className="w-full accent-[#1E3A8A] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-medium text-[#18181B] mb-1">
                    <span>DBMS Diagnostic Score</span>
                    <span className="font-mono text-[#1E3A8A]">{projectStats.dbmsScore}/100</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={projectStats.dbmsScore}
                    onChange={(e) =>
                      setProjectStats({ ...projectStats, dbmsScore: Number(e.target.value) })
                    }
                    className="w-full accent-[#1E3A8A] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-medium text-[#18181B] mb-1">
                    <span>Aptitude Diagnostic Score</span>
                    <span className="font-mono text-[#1E3A8A]">
                      {projectStats.aptitudeScore}/100
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={projectStats.aptitudeScore}
                    onChange={(e) =>
                      setProjectStats({ ...projectStats, aptitudeScore: Number(e.target.value) })
                    }
                    className="w-full accent-[#1E3A8A] cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E4E4E7]">
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      Projects Count
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={projectStats.projectsCount}
                      onChange={(e) =>
                        setProjectStats({
                          ...projectStats,
                          projectsCount: Number(e.target.value),
                        })
                      }
                      className="input-control font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">
                      Internship (months)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={projectStats.internshipMonths}
                      onChange={(e) =>
                        setProjectStats({
                          ...projectStats,
                          internshipMonths: Number(e.target.value),
                        })
                      }
                      className="input-control font-mono"
                    />
                  </div>
                </div>

                <button type="submit" className="btn-secondary w-full">
                  <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Update Diagnostics</span>
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
