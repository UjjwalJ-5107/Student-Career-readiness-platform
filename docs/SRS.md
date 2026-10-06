# Software Requirements Specification (SRS)
## AI-Powered Student Success & Career Readiness Platform

---

### 1. Introduction & Executive Summary

#### 1.1 Purpose
The **AI-Powered Student Success & Career Readiness Platform** is an enterprise-grade, three-in-one educational technology solution that unifies:
1. **Full-Stack Academic Administration & Portfolio Management** (Java 21 / Spring Boot 3.3.3)
2. **Machine Learning Predictive Analytics & Explainability** (Python 3.11 / FastAPI / scikit-learn)
3. **Interactive Student & Institutional Intelligence Portals** (React 18 / Vite / Tailwind CSS)

The primary purpose of the platform is to replace disparate spreadsheets and siloed institutional databases with a unified intelligence hub that proactively identifies academic disengagement, pinpoints career skill deficits, forecasts student performance, and issues actionable interventions before campus placement drives commence.

#### 1.2 Document Scope
This document specifies the software requirements for all 9 core functional modules, covering the 10-table 3NF relational schema, machine learning inference microservices, deterministic recommendation rule engine, and dual student/faculty user interfaces.

#### 1.3 Intended Audience
- **University Faculty & Mentors**: Real-time early-warning alerts for struggling students.
- **Campus Placement Officers**: Talent pipeline visibility, readiness benchmarks, and skill distribution analytics.
- **Undergraduate & Postgraduate Students**: Self-service career readiness tracking and actionable to-do plans.
- **Software Engineers & Evaluators**: Complete technical reference for architecture, APIs, and grading assessment.

---

### 2. Stakeholders & User Roles

| Role | Permissions & Responsibilities | Key User Goals |
| :--- | :--- | :--- |
| **Enrolled Student** (`ROLE_STUDENT`) | • View personalized Dashboard, Academic milestones, and Skills.<br>• Record subject marks, projects, internships, and diagnostics.<br>• Trigger AI evaluation and execute weekly Action Items. | • Forecast next-semester CGPA.<br>• Target campus placement eligibility (>75%).<br>• Resolve identified DSA/DBMS gaps. |
| **Faculty Advisor / Mentor** (`ROLE_ADMIN` / `ROLE_FACULTY`) | • Access institutional cohort performance.<br>• Inspect at-risk alerts (<75% attendance or CGPA drop >0.5).<br>• Dispatch counseling alerts and assign remedial tracks. | • Intervene before semester dropouts occur.<br>• Track academic progression across batches. |
| **Dean / Placement Director** (`ROLE_ADMIN`) | • View aggregate cohort KPIs, branch distributions, and placement tiers.<br>• Access full student registry and export compliance metrics. | • Maximize institutional placement conversion.<br>• Identify departmental curriculum deficiencies. |

---

### 3. Functional Requirements (FR-01 to FR-10)

#### FR-01: Authentication & Role-Based Access Control
- **FR-01.1**: The system shall support stateless JWT authentication using BCrypt password hashing (minimum 10 rounds).
- **FR-01.2**: Two predefined primary roles must be enforced: `ROLE_STUDENT` and `ROLE_ADMIN`.
- **FR-01.3**: The UI shall provide 1-click demo prefill shortcuts for baseline student *Aarav Sharma* (`aarav.sharma@college.edu`) and Dean *Admin* (`admin@college.edu`).

#### FR-02: Student Profile & Rolling Statistics Management
- **FR-02.1**: The system shall maintain core student metadata (Full Name, University Roll/Email, Academic Branch, Batch Year, Current Semester).
- **FR-02.2**: The system shall compute rolling summary statistics upon record update: Cumulative CGPA, Average Attendance %, Total Credits Completed, and Semesters Logged.

#### FR-03: Longitudinal Academic History & Course Grade Logging
- **FR-03.1**: The system shall persist semester-wise records (`academic_records`) including SGPA, semester credits, and attendance.
- **FR-03.2**: The system shall support granular course-level subject logging (`subject_results`) with marks (0–100) and letter grades (O, A+, A, B+, B, C, F).
- **FR-03.3**: The UI shall render an interactive SVG CGPA progression curve comparing student trajectory against the target benchmark (8.0).

#### FR-04: Technical Portfolio & Skills Evidence Management
- **FR-04.1**: Students shall record verified skills (`skills`) categorized by proficiency: *Beginner*, *Developing*, *Intermediate*, *Advanced*.
- **FR-04.2**: Students shall catalog capstone projects (`projects`) with title, domain, technology stack, complexity, and repository URL.
- **FR-04.3**: Students shall record industry internships (`internships`) with company type, duration in weeks, and domain.

#### FR-05: Diagnostic Assessment Benchmarking & Deficit Detection
- **FR-05.1**: The platform shall track standardized diagnostic evaluations (`assessment_scores`) across 4 domains: *DSA*, *DBMS*, *Aptitude*, and *Core CS*.
- **FR-05.2**: The system shall evaluate scores against institutional benchmarks (DSA: 75%, DBMS: 70%, Aptitude: 80%, Core CS: 70%).
- **FR-05.3**: Diagnostic scores below 60% shall automatically flag critical gaps and prioritize remedial action items.

#### FR-06: ML-Powered Next-Semester CGPA Regression
- **FR-06.1**: The ML microservice shall execute a trained Random Forest Regressor (`academic-rf-v1.0`) receiving features: prior CGPA, class attendance rate, completed credits, and internal assessment averages.
- **FR-06.2**: Spring Boot `MLClient` shall invoke Python FastAPI endpoint `POST /predict/academic` via HTTP REST.
- **FR-06.3**: If the Python microservice is offline, the backend must execute an in-memory heuristic regression fallback with zero user-facing errors.

#### FR-07: ML-Powered Placement Readiness Classification
- **FR-07.1**: The ML microservice shall execute a trained Random Forest Classifier (`placement-rf-v1.0`) predicting binary placement readiness and class probability (0.0 to 1.0).
- **FR-07.2**: The readiness score shall classify students into: *High Placement Readiness* (≥75%), *Moderate Readiness* (60%–74%), or *Needs Remediation* (<60%).
- **FR-07.3**: Spring Boot `MLClient` shall invoke Python FastAPI endpoint `POST /predict/placement` with fallback degradation.

#### FR-08: Model Feature Attribution & Explainability
- **FR-08.1**: Every ML response must return feature attribution weights quantifying positive and negative drivers.
- **FR-08.2**: The system shall identify `topPositiveDriver` (e.g., *Prior CGPA*, *Capstone Projects*) and `topNegativeDriver` (e.g., *DSA Diagnostic Deficit*).
- **FR-08.3**: The UI shall render an interactive Feature Attribution Waterfall card showing relative impact.

#### FR-09: Deterministic Rule-Based Prescriptive Decision Engine
- **FR-09.1**: The engine shall implement 7 explainable rules:
  1. *Rule 1 (Attendance Deficit)*: Attendance < 75% → Generate high-priority attendance recovery plan.
  2. *Rule 2 (Academic Decline)*: CGPA drop > 0.5 below prior semester → Generate academic counseling action.
  3. *Rule 3 (DSA Deficit)*: DSA score < 60% → Generate high-priority algorithmic practice plan.
  4. *Rule 4 (DBMS Deficit)*: DBMS score < 60% → Generate SQL joins and normalization revision plan.
  5. *Rule 5 (Empty Portfolio)*: Project count = 0 → Generate capstone project milestone schedule.
  6. *Rule 6 (Aptitude Deficit)*: Aptitude score < 60% → Recommend quantitative reasoning drills.
  7. *Rule 7 (Elite Fast-Track)*: Placement Readiness ≥ 80% → Recommend mock technical interviews.
- **FR-09.2**: Students shall interactively update recommendation status (`PENDING` → `IN_PROGRESS` → `COMPLETED`).

#### FR-10: Faculty & Dean Cohort Early-Warning Analytics
- **FR-10.1**: The admin portal shall compute cohort-wide aggregates: total students, mean CGPA, mean attendance, and at-risk percentage.
- **FR-10.2**: The system shall provide an Early Warning Intervention Table flagging students meeting at-risk criteria.
- **FR-10.3**: Faculty advisors can trigger intervention dispatches with recorded timestamps.

---

### 4. Non-Functional Requirements (NFR)

| ID | Requirement | Metric / Specification |
| :--- | :--- | :--- |
| **NFR-01** | **Inference Latency** | ML model inference response time < 200ms under standard loads. |
| **NFR-02** | **Availability & Fault Tolerance** | 99.9% uptime. Guaranteed operation via Heuristic degradation when Python microservice is offline. |
| **NFR-03** | **Security & Integrity** | Passwords salted and hashed with BCrypt. Stateless JWT with 24-hour expiration. All SQL interactions executed via parameterized JPA Hibernate queries. |
| **NFR-04** | **Test Coverage & Verification** | Backend test suite achieves 100% pass rate (42/42 tests passing). ML suite achieves 100% pass rate (11/11 tests passing). |
| **NFR-05** | **Zero-Dependency Portability** | Bundled Maven wrapper (`backend/mvnw.cmd`) and Vite production bundle. Instant offline evaluation support. |
| **NFR-06** | **Responsive Design** | Accessible across mobile (375px+), tablet (768px+), and desktop (1024px–1920px). |
