# AI-Powered Student Success & Career Readiness Platform
### Complete Three-in-One Educational Intelligence Solution
**Java Spring Boot 3.3.3 + Python FastAPI / scikit-learn + React 18 / Tailwind CSS + Software Engineering Rigor**

---

## 1. Project Overview & Blueprint Alignment

The **AI-Powered Student Success & Career Readiness Platform** is a full-stack, enterprise-grade educational technology system that bridges academic monitoring and campus career preparation. Built directly to fulfill the vision of the 19-page institutional blueprint:

- **Dual Prediction Intelligence**: Next-semester CGPA regression (`academic-rf-v1.0`) and Campus Placement Readiness classification (`placement-rf-v1.0`) powered by Random Forest models.
- **Explainability Waterfall**: Feature attributions isolating key positive catalysts (prior CGPA, projects) and primary remediation gaps (DSA, DBMS diagnostics).
- **Prescriptive Decision Engine**: Deterministic 7-rule engine generating tailored, auditable weekly action items.
- **Dual Operations**: Runs either in full live-stack mode (MySQL + Spring Boot + FastAPI) or in **Instant 1-Click Showcase Demo Mode** for offline presentation and grading.

---

## 2. Seeded Showcase Credentials

The database and frontend come pre-seeded with verified test accounts:

| Role | Username / Email | Password | Quick-Login Shortcut |
| :--- | :--- | :--- | :--- |
| **Showcase Student** | `aarav.sharma@college.edu` | `Student@123` | **"Quick Prefill: Aarav Sharma"** button on `/login` |
| **Faculty Dean / Admin** | `admin@college.edu` | `Admin@123` | **"Quick Prefill: Dean (Admin)"** button on `/login` |

---

## 3. The 9 Blueprint Screens

| Screen # | Module / Title | Route | Core Functionality |
| :---: | :--- | :--- | :--- |
| **Screen 1** | **Authentication & Role Selection** | `/login` | Secure JWT login with 1-click credential prefill buttons and demo bypass. |
| **Screen 2** | **Unified Student Dashboard** | `/dashboard` | Student Success Score ring (74/100), dual prediction KPI cards, weakness/strength pills, action checklist, and 6-tile feature suite grid. |
| **Screen 3** | **Academic Overview & Trend** | `/academics` | Longitudinal semester progression table, interactive SVG CGPA trend line, and course marks entry form. |
| **Screen 4** | **Portfolio & Technical Skills** | `/portfolio` | Verified skills proficiency list, capstone projects portfolio with repo links, and industry internships manager. |
| **Screen 5** | **Diagnostic Assessments** | `/assessments` | Benchmark scorecards for DSA, DBMS, Aptitude, Core CS with interactive score submission modal. |
| **Screen 6** | **AI Prediction & Explainability Lab** | `/predictions` | Real-time ML inference trigger, feature attributions waterfall cards, and interactive "What-If" simulator knobs. |
| **Screen 7** | **Action Plan & Recommendations** | `/action-plan` | Category and priority filters, interactive task checklist (`PENDING` ↔ `COMPLETED`), and 7 deterministic rules guide. |
| **Screen 8** | **Prediction History & Audit Log** | `/history` | Immutable audit trail of machine learning predictions with model version tracking. |
| **Screen 9** | **Dean & Faculty Admin Analytics** | `/admin` | Cohort KPIs, branch breakdown, placement distribution, Early-Warning At-Risk table with one-click faculty intervention dispatch, and student directory. |

---

## 4. Software Engineering Deliverables (`docs/`)

Comprehensive software engineering documentation is provided in the [`docs/`](docs/) directory:

- 📋 [**SRS.md**](docs/SRS.md): Functional Requirements (FR-01 to FR-10), Non-Functional Requirements, user roles, and constraints.
- 🏛️ [**ARCHITECTURE.md**](docs/ARCHITECTURE.md): Microservice topology, Mermaid architecture diagram, API contracts, and resilience engineering.
- 🗄️ [**ERD.md**](docs/ERD.md): 10-table 3NF relational data model, Mermaid entity-relationship diagram, and complete data dictionary.
- 📐 [**UML_DIAGRAMS.md**](docs/UML_DIAGRAMS.md): Mermaid sequence diagrams for ML inference and recommendation generation, class diagram, and state machine.
- 🧪 [**TEST_PLAN.md**](docs/TEST_PLAN.md): Complete testing matrix covering Spring Boot (42 tests), FastAPI (11 tests), Vite build, and failure degradation tests.

---

## 5. Verification & Automated Test Suites

All tests have been executed and verified at 100% pass rate:

### 1. Spring Boot Backend Suite (42 Tests Passing)
```bash
cd backend
.\mvnw test
```
*Output: `Tests run: 42, Failures: 0, Errors: 0, Skipped: 0`*

### 2. Python FastAPI ML Microservice Suite (11 Tests Passing)
```bash
cd ml-service
python -m pytest tests/
```
*Output: `11 passed in 1.48s`*

### 3. Frontend Production Build (1,671 Modules Compiled)
```bash
cd frontend
npm run build
```
*Output: `✓ 1671 modules transformed. dist/index.html 1.16 kB, dist/assets/index.js 407.03 kB`*

---

## 6. Running the Platform Locally

### Option A: Instant Showcase Mode (Zero Setup Required)
You can evaluate the complete 9-screen application immediately without running MySQL or Docker:
```bash
cd frontend
npm run dev
```
1. Open `http://localhost:3000` in your browser.
2. Click **"Quick Prefill: Aarav Sharma (Student)"** or **"Quick Prefill: Dean (Admin)"**.
3. Click **"Log In (Live Backend)"** or **"Explore Demo Showcase"** to interact with all screens, charts, and simulations.

---

### Option B: Full-Stack Live Execution (MySQL + Spring Boot + FastAPI + React)

#### 1. Start MySQL Database
```bash
docker compose up -d mysql-db
```
*Or use any existing MySQL 8.0 instance with database `student_success_db` and user `student_user`.*

#### 2. Start Python FastAPI ML Microservice
```bash
cd ml-service
python -m pip install -r requirements.txt
python app.py
```
*Service starts on `http://localhost:8000`.*

#### 3. Start Spring Boot Backend
```bash
cd backend
.\mvnw spring-boot:run
```
*Service starts on `http://localhost:8080` (Flyway automatically executes database migrations).*

#### 4. Start React Frontend
```bash
cd frontend
npm run dev
```
*Frontend runs on `http://localhost:3000` with automated reverse-proxying of `/api` requests to Spring Boot.*

---

## 7. Fault Tolerance & Graceful Degradation

If the Python ML microservice is stopped or unreachable, the Spring Boot `MLClient` automatically catches the failure and switches to an in-memory empirical heuristic engine (`academic-heuristic-v1.0`). Students and evaluators experience **zero 500 errors, zero downtime, and unbroken UI workflows**.
