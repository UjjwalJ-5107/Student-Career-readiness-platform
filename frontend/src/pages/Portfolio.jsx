import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { skillAPI, projectAPI, internshipAPI, BLUEPRINT_MOCK_DATA } from '../api/api';
import {
  FolderGit2,
  Award,
  Briefcase,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  ExternalLink,
  Layers,
  Code2,
  Loader2,
  Sparkles
} from 'lucide-react';

export default function Portfolio() {
  const { user, studentId, isDemoMode } = useAuth();
  const { success, error, info } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingSkill, setSavingSkill] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [savingInternship, setSavingInternship] = useState(false);

  // Lists
  const [skills, setSkills] = useState(BLUEPRINT_MOCK_DATA.skills);
  const [projects, setProjects] = useState(BLUEPRINT_MOCK_DATA.projects);
  const [internships, setInternships] = useState(BLUEPRINT_MOCK_DATA.internships);

  // Form states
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

  // Add Skill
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
      success(`Technical skill "${payload.skillName}" saved!`);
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

  // Add Project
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
      success(`Portfolio project "${payload.title}" registered!`);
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

  // Add Internship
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
      success('Internship experience saved!');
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
    <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="p-6 rounded-3xl bg-slate-850/80 bg-slate-800/70 border border-slate-700/60 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-400">
              Blueprint Section 10 & 16 — Skills & Portfolio
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Technical Competencies & Project Portfolio
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Verified skills, software projects, and industrial internship history directly driving the machine learning placement readiness score.
          </p>
        </div>

        {/* 1. Technical Competencies Section */}
        <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Verified Technical Skills</h3>
                <p className="text-xs text-slate-400">Evidence counts quantify practical problem solving and repositories</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              {skills.length} Competencies
            </span>
          </div>

          {/* Add Skill Form */}
          <form onSubmit={handleAddSkill} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Skill (e.g. Docker, Python, Spring Cloud)"
              value={newSkill.skillName}
              onChange={(e) => setNewSkill({ ...newSkill, skillName: e.target.value })}
              className="sm:col-span-2 bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
            <select
              value={newSkill.level}
              onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
              className="bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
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
                placeholder="Evidences"
                value={newSkill.evidenceCount}
                onChange={(e) => setNewSkill({ ...newSkill, evidenceCount: e.target.value })}
                className="w-20 bg-slate-950/80 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-slate-100 font-mono text-center"
              />
              <button
                type="submit"
                disabled={savingSkill}
                className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-600/20 disabled:opacity-50"
              >
                {savingSkill ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>Add</span>
              </button>
            </div>
          </form>

          {/* Skill Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-2">
            {skills.map((s, idx) => (
              <div
                key={s.id || idx}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 text-xs shadow-sm hover:border-slate-700 transition-colors"
              >
                <div>
                  <h4 className="font-bold text-slate-100">{s.skillName}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {s.level}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-400">
                      {s.evidenceCount} {s.evidenceCount === 1 ? 'evidence' : 'evidences'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteSkill(s.id, idx)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="Remove skill"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Capstone & Portfolio Projects Section */}
        <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400">
                <FolderGit2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Capstone & Portfolio Projects</h3>
                <p className="text-xs text-slate-400">Practical software engineering artifacts evidencing full-stack proficiency</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              {projects.length} Projects
            </span>
          </div>

          {/* Add Project Form */}
          <form onSubmit={handleAddProject} className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 p-4 rounded-xl bg-slate-950/40 border border-slate-800 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-slate-400 font-semibold mb-1">Project Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Distributed Consensus Engine"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Domain</label>
              <select
                value={newProject.domain}
                onChange={(e) => setNewProject({ ...newProject, domain: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
              >
                <option value="Full-Stack Web & AI">Full-Stack Web & AI</option>
                <option value="Systems & Networking">Systems & Networking</option>
                <option value="Cloud Application">Cloud Application</option>
                <option value="Mobile Development">Mobile Development</option>
                <option value="Machine Learning / Data">Machine Learning / Data</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Complexity</label>
              <select
                value={newProject.complexity}
                onChange={(e) => setNewProject({ ...newProject, complexity: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-slate-400 font-semibold mb-1">Technology Stack</label>
              <input
                type="text"
                required
                placeholder="e.g. Java, Spring Boot, React, FastAPI, MySQL"
                value={newProject.techStack}
                onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={savingProject}
                className="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50"
              >
                {savingProject ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>Register Project</span>
              </button>
            </div>
          </form>

          {/* Projects Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p, idx) => (
              <div
                key={p.id || idx}
                className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-750 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-extrabold text-white text-sm">{p.title}</h4>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      p.complexity === 'Advanced'
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                        : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                    }`}>
                      {p.complexity}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-400 font-medium mt-1">{p.domain}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.techStack.split(',').map((t, i) => (
                      <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-750 text-slate-300">
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">Verified capstone portfolio item</span>
                  <button
                    onClick={() => handleDeleteProject(p.id, idx)}
                    className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                    title="Remove project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Industry Experience & Internships */}
        <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Industrial Internships & Training</h3>
                <p className="text-xs text-slate-400">Commercial work experience in software engineering and development</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20">
              {internships.length} Recorded
            </span>
          </div>

          {/* Add Internship Form */}
          <form onSubmit={handleAddInternship} className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Company / Organization Type</label>
              <input
                type="text"
                required
                placeholder="e.g. Fintech Startup, Product Firm"
                value={newInternship.companyType}
                onChange={(e) => setNewInternship({ ...newInternship, companyType: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Duration (weeks)</label>
              <input
                type="number"
                min="1"
                max="52"
                required
                value={newInternship.duration}
                onChange={(e) => setNewInternship({ ...newInternship, duration: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Technical Domain</label>
              <input
                type="text"
                required
                placeholder="e.g. Backend Development, DevOps"
                value={newInternship.domain}
                onChange={(e) => setNewInternship({ ...newInternship, domain: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={savingInternship}
                className="w-full py-2 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-600/20 disabled:opacity-50"
              >
                {savingInternship ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>Log Experience</span>
              </button>
            </div>
          </form>

          {/* Internships List */}
          <div className="space-y-3">
            {internships.map((int, idx) => (
              <div
                key={int.id || idx}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 border border-slate-800 text-xs"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold font-mono">
                    {Math.round(int.duration / 4)}m
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{int.companyType}</h4>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Domain: <strong className="text-slate-200">{int.domain}</strong> • Duration: <strong className="text-slate-200">{int.duration} weeks</strong> ({Math.round(int.duration / 4)} months)
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteInternship(int.id, idx)}
                  className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
                  title="Remove internship"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
}
