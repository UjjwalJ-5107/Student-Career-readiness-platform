import client from './client';

// Blueprint Page 9 Showcase Baseline Mock Data (Fallback when backend offline)
export const BLUEPRINT_MOCK_DATA = {
  studentProfile: {
    id: 1,
    userId: 2,
    name: 'Aarav Sharma',
    email: 'aarav.sharma@college.edu',
    branch: 'Computer Science & Engineering',
    batch: '2022-2026',
    semester: 6,
    rollingStats: {
      studentId: 1,
      cumulativeCgpa: 7.95,
      averageAttendance: 84.5,
      totalCredits: 124,
      totalSemestersCompleted: 5,
    },
  },
  metrics: {
    studentSuccessScore: 74,
    successScoreMax: 100,
    academicTrend: 'Improving',
    academicTrendSymbol: '↑',
    predictedCgpa: 8.2,
    cgpaModelVersion: 'academic-rf-v1.0',
    cgpaConfidenceNote: 'High confidence — verified against 5 semesters and internal assessments',
    placementReadinessPct: 74,
    placementCategory: 'High Placement Readiness',
    placementModelVersion: 'placement-rf-v1.0',
    topStrength: 'Java',
    topGap: 'DSA',
  },
  recommendations: [
    {
      id: 101,
      studentId: 1,
      category: 'DSA',
      action: 'Complete arrays, strings and graph practice plan',
      priority: 'HIGH',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    },
    {
      id: 102,
      studentId: 1,
      category: 'DBMS',
      action: 'Revise normalization, SQL joins and transactions',
      priority: 'HIGH',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    },
    {
      id: 103,
      studentId: 1,
      category: 'PORTFOLIO',
      action: 'Finish project milestone 2 and publish repository',
      priority: 'MEDIUM',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    },
    {
      id: 104,
      studentId: 1,
      category: 'ATTENDANCE',
      action: 'Attend all scheduled classes',
      priority: 'MEDIUM',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    },
  ],
  academicHistory: [
    { id: 1, semester: 1, cgpa: 7.4, credits: 24, attendance: 88.0 },
    { id: 2, semester: 2, cgpa: 7.6, credits: 25, attendance: 85.5 },
    { id: 3, semester: 3, cgpa: 7.8, credits: 25, attendance: 81.0 },
    { id: 4, semester: 4, cgpa: 7.9, credits: 25, attendance: 83.0 },
    { id: 5, semester: 5, cgpa: 8.1, credits: 25, attendance: 86.0 },
  ],
  subjects: [
    { id: 1, semester: 5, subject: 'Advanced Algorithms', marks: 84.0, grade: 'A' },
    { id: 2, semester: 5, subject: 'Database Management Systems', marks: 76.0, grade: 'B+' },
    { id: 3, semester: 5, subject: 'Object Oriented Software Design', marks: 92.0, grade: 'A+' },
    { id: 4, semester: 5, subject: 'Computer Networks', marks: 80.0, grade: 'A' },
    { id: 5, semester: 4, subject: 'Data Structures & Algorithms', marks: 74.0, grade: 'B+' },
  ],
  skills: [
    { id: 1, skillName: 'Java', level: 'Advanced', evidenceCount: 4 },
    { id: 2, skillName: 'Spring Boot', level: 'Intermediate', evidenceCount: 2 },
    { id: 3, skillName: 'SQL / MySQL', level: 'Intermediate', evidenceCount: 3 },
    { id: 4, skillName: 'Data Structures & Algorithms', level: 'Developing', evidenceCount: 1 },
    { id: 5, skillName: 'Docker & DevOps', level: 'Beginner', evidenceCount: 1 },
  ],
  projects: [
    { id: 1, title: 'AI-Powered Student Success Platform', domain: 'Full-Stack Web & AI', techStack: 'Java, Spring Boot, React, FastAPI, MySQL', complexity: 'Advanced' },
    { id: 2, title: 'Distributed Key-Value Store', domain: 'Systems & Networking', techStack: 'Java, Sockets, Raft Consensus', complexity: 'Intermediate' },
    { id: 3, title: 'E-Commerce Microservices Architecture', domain: 'Cloud Application', techStack: 'Spring Cloud, Docker, Kafka, PostgreSQL', complexity: 'Intermediate' },
  ],
  internships: [
    { id: 1, companyType: 'Product Engineering Firm', duration: 12, domain: 'Backend Software Development' },
  ],
  assessments: [
    { id: 1, category: 'DSA', score: 58.0, date: '2026-02-15' },
    { id: 2, category: 'DBMS', score: 54.0, date: '2026-02-20' },
    { id: 3, category: 'Aptitude', score: 82.0, date: '2026-03-01' },
  ],
  predictions: [
    { id: 1, predictionType: 'ACADEMIC_CGPA', value: 8.20, modelVersion: 'academic-rf-v1.0', createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
    { id: 2, predictionType: 'PLACEMENT_READINESS', value: 74.00, modelVersion: 'placement-rf-v1.0', createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
    { id: 3, predictionType: 'ACADEMIC_CGPA', value: 8.05, modelVersion: 'academic-rf-v1.0', createdAt: new Date(Date.now() - 30 * 86400000).toISOString() },
    { id: 4, predictionType: 'PLACEMENT_READINESS', value: 68.00, modelVersion: 'placement-rf-v1.0', createdAt: new Date(Date.now() - 30 * 86400000).toISOString() },
  ],
};

// ==========================================
// 1. Auth API
// ==========================================
export const authAPI = {
  login: async (credentials) => {
    const response = await client.post('/api/auth/login', credentials);
    return response.data;
  },
  register: async (payload) => {
    const response = await client.post('/api/auth/register', payload);
    return response.data;
  },
};

// ==========================================
// 2. Dashboard API (Unified Blueprint Page 5 & 9)
// ==========================================
export const dashboardAPI = {
  getSummary: async (studentId = null) => {
    const url = studentId ? `/api/dashboard/${studentId}` : '/api/dashboard';
    const response = await client.get(url);
    return response.data;
  },
};

// ==========================================
// 3. Student Profile API
// ==========================================
export const studentAPI = {
  getMyProfile: async () => {
    const response = await client.get('/api/students/me');
    return response.data;
  },
  updateMyProfile: async (profileDto) => {
    const response = await client.put('/api/students/me', profileDto);
    return response.data;
  },
  getProfileById: async (studentId) => {
    const response = await client.get(`/api/students/${studentId}`);
    return response.data;
  },
};

// ==========================================
// 4. Academic Records API
// ==========================================
export const academicAPI = {
  getMyRecords: async () => {
    const response = await client.get('/api/academic/me');
    return response.data;
  },
  addRecord: async (recordDto) => {
    const response = await client.post('/api/academic', recordDto);
    return response.data;
  },
  getMyRollingStats: async () => {
    const response = await client.get('/api/academic/stats/me');
    return response.data;
  },
};

// ==========================================
// 5. Subject Results API
// ==========================================
export const subjectAPI = {
  getMySubjects: async () => {
    const response = await client.get('/api/subjects/me');
    return response.data;
  },
  addSubject: async (dto) => {
    const response = await client.post('/api/subjects', dto);
    return response.data;
  },
  deleteSubject: async (id) => {
    const response = await client.delete(`/api/subjects/${id}`);
    return response.data;
  },
};

// ==========================================
// 6. Skills API
// ==========================================
export const skillAPI = {
  getMySkills: async () => {
    const response = await client.get('/api/skills/me');
    return response.data;
  },
  addSkill: async (dto) => {
    const response = await client.post('/api/skills', dto);
    return response.data;
  },
  deleteSkill: async (id) => {
    const response = await client.delete(`/api/skills/${id}`);
    return response.data;
  },
};

// ==========================================
// 7. Projects API
// ==========================================
export const projectAPI = {
  getMyProjects: async () => {
    const response = await client.get('/api/projects/me');
    return response.data;
  },
  addProject: async (dto) => {
    const response = await client.post('/api/projects', dto);
    return response.data;
  },
  deleteProject: async (id) => {
    const response = await client.delete(`/api/projects/${id}`);
    return response.data;
  },
};

// ==========================================
// 8. Internships API
// ==========================================
export const internshipAPI = {
  getMyInternships: async () => {
    const response = await client.get('/api/internships/me');
    return response.data;
  },
  addInternship: async (dto) => {
    const response = await client.post('/api/internships', dto);
    return response.data;
  },
  deleteInternship: async (id) => {
    const response = await client.delete(`/api/internships/${id}`);
    return response.data;
  },
};

// ==========================================
// 9. Diagnostic Assessments API
// ==========================================
export const assessmentAPI = {
  getMyAssessments: async () => {
    const response = await client.get('/api/students/assessments');
    return response.data;
  },
  addAssessment: async (dto) => {
    const response = await client.post('/api/students/assessments', dto);
    return response.data;
  },
};

// ==========================================
// 10. ML Predictions API
// ==========================================
export const predictionAPI = {
  predictAcademic: async (studentId = null, payload = null) => {
    const url = studentId ? `/api/predictions/academic/${studentId}` : '/api/predictions/academic';
    const response = await client.post(url, payload || {});
    return response.data;
  },
  predictPlacement: async (studentId = null, payload = null) => {
    const url = studentId ? `/api/predictions/placement/${studentId}` : '/api/predictions/placement';
    const response = await client.post(url, payload || {});
    return response.data;
  },
  getHistory: async (studentId = null) => {
    const url = studentId ? `/api/predictions/${studentId}/history` : '/api/predictions/history';
    const response = await client.get(url);
    return response.data;
  },
  getFeatures: async (studentId) => {
    const response = await client.get(`/api/predictions/${studentId}/features`);
    return response.data;
  },
};

// ==========================================
// 11. Recommendations (Decision Engine) API
// ==========================================
export const recommendationAPI = {
  getRecommendations: async (studentId = null) => {
    const url = studentId ? `/api/recommendations?studentId=${studentId}` : '/api/recommendations';
    const response = await client.get(url);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await client.patch(`/api/recommendations/${id}?status=${status}`, { status });
    return response.data;
  },
};

// ==========================================
// 12. Admin & Faculty Analytics API
// ==========================================
export const adminAPI = {
  getMetrics: async () => {
    const response = await client.get('/api/admin/metrics');
    return response.data;
  },
  getCohortAnalytics: async () => {
    const response = await client.get('/api/admin/cohort-analytics');
    return response.data;
  },
  getAtRiskStudents: async () => {
    const response = await client.get('/api/admin/at-risk');
    return response.data;
  },
  getAllStudents: async () => {
    const response = await client.get('/api/admin/students');
    return response.data;
  },
};

// ==========================================
// 13. Full Evaluation Flow Orchestrator
// ("Analyze My Progress" action button)
// ==========================================
export const runFullEvaluation = async (studentId = null) => {
  try {
    const [academicResult, placementResult] = await Promise.allSettled([
      predictionAPI.predictAcademic(studentId),
      predictionAPI.predictPlacement(studentId),
    ]);

    const updatedRecommendations = await recommendationAPI.getRecommendations(studentId).catch(() => []);

    return {
      academic: academicResult.status === 'fulfilled' ? academicResult.value : null,
      placement: placementResult.status === 'fulfilled' ? placementResult.value : null,
      recommendations: updatedRecommendations,
    };
  } catch (error) {
    console.error('Full evaluation error:', error);
    throw error;
  }
};
