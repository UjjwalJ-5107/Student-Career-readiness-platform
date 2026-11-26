import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { skillAPI, projectAPI, internshipAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import { Plus, Trash2, Loader2 } from 'lucide-react';

export default function Portfolio() {
  const { studentId, isDemoMode } = useAuth();
  const { success, error } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingSkill, setSavingSkill] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [savingInternship, setSavingInternship] = useState(false);

  const [skills, setSkills] = useState(BLUEPRINT_MOCK_DATA.skills);
  const [projects, setProjects] = useState(BLUEPRINT_MOCK_DATA.projects);
  const [internships, setInternships] = useState(BLUEPRINT_MOCK_DATA.internships);

  const [newSkill, setNewSkill] = useState({ skillName: '', level: 'Intermediate', evidenceCount: 2 });
  const [newProject, setNewProject] = useState({
    title: '',
    domain: 'Full-Stack Web & AI',
    techStack: 'Spring Boot, React, MySQL',
    complexity: 'Intermediate',
  });
  const [newInternship, setNewInternship] = useState({
    companyType: 'Product Engineering Firm',
    duration: 12,
    domain: 'Backend Software Development',
  });

  const loadData = useCallback(async () => {
    if (isDemoMode) {
      setSkills(BLUEPRINT_MOCK_DATA.skills);
      setProjects(BLUEPRINT_MOCK_DATA.projects);
      setInternships(BLUEPRINT_MOCK_DATA.internships);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [skillsRes, projsRes, intsRes] = await Promise.allSettled([
        skillAPI.getMySkills(),
        projectAPI.getMyProjects(),
        internshipAPI.getMyInternships(),
      ]);

      if (skillsRes.status === 'fulfilled' && skillsRes.value?.length > 0) {
        setSkills(skillsRes.value);
      }
      if (projsRes.status === 'fulfilled' && projsRes.value?.length > 0) {
        setProjects(projsRes.value);
      }
      if (intsRes.status === 'fulfilled' && intsRes.value?.length > 0) {
        setInternships(intsRes.value);
      }
    } catch (err) {
      console.warn('Portfolio load failed, using fallback:', err);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.skillName) return;

    setSavingSkill(true);
    try {
      const payload = {
        studentId: studentId || 1,
        skillName: newSkill.skillName.trim(),
        level: newSkill.level,
        evidenceCount: Number(newSkill.evidenceCount) || 1,
      };

      if (!isDemoMode) {
        const saved = await skillAPI.addSkill(payload);
        setSkills((prev) => [...prev, saved]);
      } else {
        setSkills((prev) => [...prev, { id: Date.now(), ...payload }]);
      }

      setNewSkill({ skillName: '', level: 'Intermediate', evidenceCount: 2 });
      success(`Skill "${payload.skillName}" added.`);
    } catch (err) {
      console.error('Failed to save skill:', err);
      error('Failed to add skill.');
    } finally {
      setSavingSkill(false);
    }
  };

  const handleDeleteSkill = async (id, index) => {
    try {
      if (!isDemoMode && id) {
        await skillAPI.deleteSkill(id);
      }
      setSkills((prev) => prev.filter((_, idx) => idx !== index));
      success('Skill removed.');
    } catch (err) {
      error('Failed to delete skill.');
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!newProject.title) return;

    setSavingProject(true);
    try {
      const payload = {
        studentId: studentId || 1,
        title: newProject.title.trim(),
        domain: newProject.domain,
        techStack: newProject.techStack,
        complexity: newProject.complexity,
      };

      if (!isDemoMode) {
        const saved = await projectAPI.addProject(payload);
        setProjects((prev) => [saved, ...prev]);
      } else {
        setProjects((prev) => [{ id: Date.now(), ...payload }, ...prev]);
      }

      setNewProject({
        title: '',
        domain: 'Full-Stack Web & AI',
        techStack: 'Spring Boot, React, MySQL',
        complexity: 'Intermediate',
      });
      success(`Project "${payload.title}" added.`);
    } catch (err) {
      console.error('Failed to save project:', err);
      error('Failed to add project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id, index) => {
    try {
      if (!isDemoMode && id) {
        await projectAPI.deleteProject(id);
      }
      setProjects((prev) => prev.filter((_, idx) => idx !== index));
      success('Project removed.');
    } catch (err) {
      error('Failed to delete project.');
    }
  };

  const handleAddInternship = async (e) => {
    e.preventDefault();
    if (!newInternship.companyType) return;

    setSavingInternship(true);
    try {
      const payload = {
        studentId: studentId || 1,
        companyType: newInternship.companyType.trim(),
        duration: Number(newInternship.duration) || 8,
        domain: newInternship.domain.trim(),
      };

      if (!isDemoMode) {
        const saved = await internshipAPI.addInternship(payload);
        setInternships((prev) => [saved, ...prev]);
      } else {
        setInternships((prev) => [{ id: Date.now(), ...payload }, ...prev]);
      }

      setNewInternship({
        companyType: 'Product Engineering Firm',
        duration: 12,
        domain: 'Backend Software Development',
      });
      success('Internship experience saved.');
    } catch (err) {
      console.error('Failed to save internship:', err);
      error('Failed to add internship.');
    } finally {
      setSavingInternship(false);
    }
  };

  const handleDeleteInternship = async (id, index) => {
    try {
      if (!isDemoMode && id) {
        await internshipAPI.deleteInternship(id);
      }
      setInternships((prev) => prev.filter((_, idx) => idx !== index));
      success('Internship removed.');
    } catch (err) {
      error('Failed to delete internship.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-7 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="pb-5 border-b border-[#E4E4E7]">
          <h1 className="font-serif text-2xl sm:text-3xl text-[#18181B] tracking-tight">
            Portfolio & Skills
          </h1>
          <p className="text-sm text-[#52525B] mt-1 max-w-2xl">
            Technical skills, software projects, and internship experience used to evaluate placement readiness.
          </p>
        </div>

        {/* 1. Technical Skills */}
        <section className="rounded-lg bg-white border border-[#E4E4E7]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E4E7]">
            <div>
              <h2 className="font-serif text-lg text-[#18181B]">Verified Technical Skills</h2>
              <p className="text-xs text-[#52525B]">
                Evidence counts track completed projects or assessments per skill.
              </p>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
              {skills.length} skills
            </span>
          </div>

          <div className="p-5 border-b border-[#E4E4E7] bg-[#F8F9FA]/50">
            <form onSubmit={handleAddSkill} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Skill (e.g. Docker, Python, Spring Cloud)"
                value={newSkill.skillName}
                onChange={(e) => setNewSkill({ ...newSkill, skillName: e.target.value })}
                className="sm:col-span-2 input-control"
              />
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                className="select-control"
              >
                <option value="Beginner">Beginner</option>
                <option value="Developing">Developing</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  placeholder="Count"
                  value={newSkill.evidenceCount}
                  onChange={(e) => setNewSkill({ ...newSkill, evidenceCount: e.target.value })}
                  className="w-20 input-control font-mono text-center"
                />
                <button type="submit" disabled={savingSkill} className="btn-navy flex-1">
                  {savingSkill ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  )}
                  <span>Add</span>
                </button>
              </div>
            </form>
          </div>

          <div className="divide-y divide-[#E4E4E7]">
            {skills.map((s, idx) => (
              <div
                key={s.id || idx}
                className="flex items-center justify-between px-5 py-3 text-sm hover:bg-[#F8F9FA]"
              >
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-medium text-[#18181B]">{s.skillName}</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
                    {s.level}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono text-[#15803D] font-medium">
                    {s.evidenceCount} {s.evidenceCount === 1 ? 'evidence' : 'evidences'}
                  </span>
                  <button
                    onClick={() => handleDeleteSkill(s.id, idx)}
                    className="p-1 text-zinc-400 hover:text-[#B91C1C] transition-colors"
                    title="Remove skill"
                    aria-label={`Remove ${s.skillName}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Projects */}
        <section className="rounded-lg bg-white border border-[#E4E4E7]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E4E7]">
            <div>
              <h2 className="font-serif text-lg text-[#18181B]">Projects</h2>
              <p className="text-xs text-[#52525B]">
                Capstone and engineering work demonstrating applied skills.
              </p>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
              {projects.length} projects
            </span>
          </div>

          <div className="p-5 border-b border-[#E4E4E7] bg-[#F8F9FA]/50">
            <form onSubmit={handleAddProject} className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Consensus Engine"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  className="input-control"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">Domain</label>
                <select
                  value={newProject.domain}
                  onChange={(e) => setNewProject({ ...newProject, domain: e.target.value })}
                  className="select-control"
                >
                  <option value="Full-Stack Web & AI">Full-Stack Web & AI</option>
                  <option value="Systems & Networking">Systems & Networking</option>
                  <option value="Cloud Application">Cloud Application</option>
                  <option value="Mobile Development">Mobile Development</option>
                  <option value="Machine Learning / Data">Machine Learning / Data</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">Complexity</label>
                <select
                  value={newProject.complexity}
                  onChange={(e) => setNewProject({ ...newProject, complexity: e.target.value })}
                  className="select-control"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Technology Stack
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Java, Spring Boot, React, MySQL"
                  value={newProject.techStack}
                  onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                  className="input-control"
                />
              </div>

              <div className="flex items-end">
                <button type="submit" disabled={savingProject} className="btn-navy w-full">
                  {savingProject ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  )}
                  <span>Add Project</span>
                </button>
              </div>
            </form>
          </div>

          <div className="divide-y divide-[#E4E4E7]">
            {projects.map((p, idx) => (
              <div
                key={p.id || idx}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FA]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h4 className="font-semibold text-sm text-[#18181B]">{p.title}</h4>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F8F9FA] text-[#1E3A8A] border border-[#E4E4E7]">
                      {p.complexity}
                    </span>
                    <span className="text-xs text-[#52525B]">{p.domain}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {p.techStack.split(',').map((t, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F8F9FA] border border-[#E4E4E7] text-[#52525B]"
                      >
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteProject(p.id, idx)}
                  className="self-end sm:self-center text-zinc-400 hover:text-[#B91C1C] p-1.5 transition-colors"
                  title="Remove project"
                  aria-label={`Remove ${p.title}`}
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Internships */}
        <section className="rounded-lg bg-white border border-[#E4E4E7]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E4E7]">
            <div>
              <h2 className="font-serif text-lg text-[#18181B]">Internships & Training</h2>
              <p className="text-xs text-[#52525B]">
                Industry internships and practical software engineering experience.
              </p>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#F8F9FA] text-[#52525B] border border-[#E4E4E7]">
              {internships.length} recorded
            </span>
          </div>

          <div className="p-5 border-b border-[#E4E4E7] bg-[#F8F9FA]/50">
            <form onSubmit={handleAddInternship} className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Organization Type
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fintech Startup, Product Firm"
                  value={newInternship.companyType}
                  onChange={(e) => setNewInternship({ ...newInternship, companyType: e.target.value })}
                  className="input-control"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Duration (weeks)
                </label>
                <input
                  type="number"
                  min="1"
                  max="52"
                  required
                  value={newInternship.duration}
                  onChange={(e) => setNewInternship({ ...newInternship, duration: e.target.value })}
                  className="input-control font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">Domain</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Backend Development"
                  value={newInternship.domain}
                  onChange={(e) => setNewInternship({ ...newInternship, domain: e.target.value })}
                  className="input-control"
                />
              </div>

              <div className="flex items-end">
                <button type="submit" disabled={savingInternship} className="btn-navy w-full">
                  {savingInternship ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  )}
                  <span>Add Experience</span>
                </button>
              </div>
            </form>
          </div>

          <div className="divide-y divide-[#E4E4E7]">
            {internships.map((int, idx) => (
              <div
                key={int.id || idx}
                className="flex items-center justify-between px-5 py-4 text-sm hover:bg-[#F8F9FA]"
              >
                <div className="flex items-center gap-4">
                  <div className="px-2.5 py-1 rounded bg-[#F8F9FA] border border-[#E4E4E7] text-xs font-mono font-semibold text-[#18181B]">
                    {Math.round(int.duration / 4)}m
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#18181B]">{int.companyType}</h4>
                    <p className="text-xs text-[#52525B] mt-0.5">
                      {int.domain} · {int.duration} weeks
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteInternship(int.id, idx)}
                  className="text-zinc-400 hover:text-[#B91C1C] p-1.5 transition-colors"
                  title="Remove internship"
                  aria-label={`Remove ${int.companyType}`}
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
