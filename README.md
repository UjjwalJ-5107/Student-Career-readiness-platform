# AI-Powered Student Success & Career Readiness Platform
### Complete Three-in-One Educational Decision-Support Solution
**Java Spring Boot 3.3.3 • Python FastAPI / scikit-learn • React 18 / Tailwind CSS • MySQL 8.0 • Software Engineering Rigor**

---

## 1. Project Overview & Institutional Vision

The **AI-Powered Student Success & Career Readiness Platform** is a full-stack educational intelligence solution designed directly from an institutional college blueprint. It bridges academic progression tracking and campus placement preparation into a unified, actionable platform.

Unlike typical academic projects that merely wrap a Jupyter notebook in a basic script, this system implements **disciplined software engineering architecture**:

```text
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                            FULL-STACK ARCHITECTURE                          │
  └─────────────────────────────────────────────────────────────────────────────┘

   [ CLIENT TIER ]                 React 18 + Vite + Tailwind CSS SPA
                                   Port :3000 (9 Blueprint Screens & What-If Simulator)
                                           │
                                           │ HTTP / REST / JSON (Reverse Proxy)
                                           ▼
   [ APPLICATION TIER ]            Spring Boot 3.3.3 Enterprise REST Backend
                                   Port :8080 (Auth, Validation, Business Rules, Auditing)
                                           │
                        ┌──────────────────┴──────────────────┐
                        │ HTTP / JSON                         │ JDBC / HikariCP
                        ▼ (3s Timeout + Failover)             ▼
   [ INTELLIGENCE TIER ]                    [ PERSISTENCE TIER ]
   Python FastAPI Microservice              MySQL 8.0 Relational DB
   Port :8000 (scikit-learn Pipelines)       Port :3306 (10 Tables in 3NF)
   • Academic Trajectory (Poly Ridge)       • Users & Students
   • Placement Qualification (Random Forest)• Academic Records & Course Marks
   • Cohort Clustering (Hierarchical/DBSCAN)• Skills, Projects & Internships
                                            • Predictions & Recommendations
```

### The Three-in-One Academic Triad
1. **Java & Enterprise Architecture**: Owns the product, authentication (JWT), 3NF persistence, API orchestration, and deterministic decision engines.
2. **Machine Learning Intelligence**: Owns predictive forecasting, comparative algorithm evaluation, feature attributions, and anomaly detection.
3. **Software Engineering Process**: Enforces SRS functional requirements, UML modeling, 100% automated test coverage, and clean-machine reproducibility.

---

## 2. Sub-Project Documentation Portals

Each tier of the platform includes its own dedicated documentation:

| Sub-Project | Primary Technologies | Documentation Portal |
| :--- | :--- | :--- |
| **Backend API Service** | Java 17, Spring Boot 3.3.3, JPA, Security, Flyway | 📖 [**`backend/README.md`**](backend/README.md) |
| **Frontend Application** | React 18, Vite, Tailwind CSS, Lucide Icons | 📖 [**`frontend/README.md`**](frontend/README.md) |
| **Machine Learning Service**| Python 3.10+, FastAPI, scikit-learn, Jupyter | 📖 [**`ml-service/README.md`**](ml-service/README.md) |
| **Software Engineering Docs** | SRS, Architecture, ERD, UML Diagrams, Test Plan | 📁 [**`docs/`**](docs/) |

---

## 3. Pre-Seeded Demonstration Credentials

The application includes pre-configured demo accounts for instant evaluation:

| Role | Username / Email | Password | Quick-Login Action |
| :--- | :--- | :--- | :--- |
| **Showcase Student** | `aarav.sharma@college.edu` | `Student@123` | **"Quick Prefill: Aarav Sharma"** on `/login` |
| **Faculty Dean / Admin** | `admin@college.edu` | `Admin@123` | **"Quick Prefill: Dean (Admin)"** on `/login` |

*The database also includes 9 pre-seeded cohort students with diverse academic trajectories, including students flagged as **Early-Warning At-Risk** for faculty intervention demonstration.*

---

## 4. The 9 Blueprint Screens Tour

The frontend implements the complete 9-screen user journey:

```text
  ┌───────────────┐     ┌───────────────┐     ┌───────────────┐
  │  1. AUTH &    │ ──> │  2. UNIFIED   │ ──> │  3. ACADEMIC  │
  │  ROLE PREFILL │     │   DASHBOARD   │     │   OVERVIEW    │
  └───────────────┘     └───────┬───────┘     └───────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
  ┌───────────────┐     ┌───────────────┐     ┌───────────────┐
  │ 4. PORTFOLIO  │     │ 5. DIAGNOSTIC │     │ 6. PREDICTION │
  │  & PROJECTS   │     │  ASSESSMENTS  │     │  & WHAT-IF    │
  └───────────────┘     └───────────────┘     └───────┬───────┘
                                                      │
        ┌─────────────────────────────────────────────┘
        ▼
  ┌───────────────┐     ┌───────────────┐     ┌───────────────┐
  │ 7. ACTION     │ ──> │ 8. PREDICTION │ ──> │ 9. DEAN &     │
  │  CHECKLIST    │     │  AUDIT LOG    │     │  ADMIN PORTAL │
  └───────────────┘     └───────────────┘     └───────────────┘
```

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

## 5. Machine Learning Benchmarking & Models

The intelligence layer conducts rigorous **2-model comparative benchmarking** across three machine learning paradigms on held-out test data (20% split) with zero data leakage:

### 1. Academic Trajectory Regression (`next_cgpa`)
- **Baseline**: Linear Ridge Regression ($R^2 = 0.9726$, $\text{MAE} = 0.1579$)
- **Winner Deployed**: **Polynomial Ridge Regression with Degree-2 Synergy** ($R^2 = \mathbf{0.9762}$, $\text{MAE} = \mathbf{0.1508}$)
- Model Tag: `academic-ridge-poly-v1.0`

### 2. Career Placement Readiness Classification (`placement_cleared`)
- **Candidate A**: Support Vector Machine with RBF Kernel ($\text{F1} = 0.8054$, $\text{Specificity} = 0.3793$)
- **Winner Deployed**: **Random Forest Ensemble** ($\text{Precision} = \mathbf{0.8308}$, $\text{Specificity} = \mathbf{0.6207}$, $\text{ROC-AUC} = \mathbf{0.7436}$)
- Model Tag: `placement-rf-v1.0`

### 3. Cohort Discovery & Anomaly Detection
- **Hierarchical Clustering (Agglomerative)**: 4 intuitive progression tiers (High-Performers, Solid Core, Practical-Heavy, Priority Intervention).
- **DBSCAN Density Clustering**: Identifies dense cohorts and automatically flags **16.3% anomalous student trajectories** for faculty advising.

---

## 6. Software Engineering Deliverables (`docs/`)

The repository includes a complete software engineering portfolio in the [`docs/`](docs/) directory:

- 📋 [**SRS.md**](docs/SRS.md): IEEE-style Software Requirements Specification covering Functional Requirements (FR-01 to FR-10), Non-Functional Requirements, security, performance, and boundary constraints.
- 🏛️ [**ARCHITECTURE.md**](docs/ARCHITECTURE.md): Microservice topology, service boundaries, resilience patterns, and API contracts.
- 🗄️ [**ERD.md**](docs/ERD.md): 10-table 3NF relational data model, Mermaid entity-relationship diagram, and data dictionary.
- 📐 [**UML_DIAGRAMS.md**](docs/UML_DIAGRAMS.md): Mermaid sequence diagrams for ML inference, class diagrams, and student onboarding state machines.
- 🧪 [**TEST_PLAN.md**](docs/TEST_PLAN.md): Complete testing matrix covering unit, integration, API, security, failure, and ML evaluation tests.

---

## 7. Verification & Automated Test Suites

All tests across all tiers pass at **100% success rate**:

### 1. Spring Boot Backend Suite (42 Tests Passing)
```bash
cd backend
.\mvnw test
```
```text
[INFO] Results:
[INFO] Tests run: 42, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

### 2. Python FastAPI ML Microservice Suite (11 Tests Passing)
```bash
cd ml-service
python -m pytest tests/
```
```text
======================== 11 passed in 1.48s =========================
```

### 3. Frontend Production Build (1,671 Modules Compiled)
```bash
cd frontend
npm run build
```
```text
✓ 1671 modules transformed.
dist/index.html                   1.16 kB │ gzip:  0.49 kB
dist/assets/index-D_nKx_8V.css   33.21 kB │ gzip:  6.41 kB
dist/assets/index-B-k7_zX-.js   407.03 kB │ gzip: 98.62 kB
✓ built in 536ms
```

---

## 8. How to Run the Platform

### Option A: Instant Showcase Mode (Zero Setup — 15 Seconds)
Evaluate the complete 9-screen application immediately without running MySQL, Java, or Docker:
```bash
cd frontend
npm install
npm run dev
```
1. Open `http://localhost:3000` in your browser.
2. Click **"Quick Prefill: Aarav Sharma (Student)"** or **"Quick Prefill: Dean (Admin)"**.
3. Click **"Log In"** (or "Explore Demo Showcase") to interact with all screens, charts, and simulations.

---

### Option B: Full-Stack Live Execution (Native Multi-Terminal)

#### Step 1: Start MySQL Database
```bash
# Using Docker
docker compose up -d mysql-db

# Or use local MySQL 8.0 on port 3306 with schema.sql
```

#### Step 2: Start Python FastAPI ML Microservice
```bash
cd ml-service
python -m pip install -r requirements.txt
python app.py
```
*Service starts on `http://localhost:8000` (Swagger UI at `http://localhost:8000/docs`).*

#### Step 3: Start Spring Boot Backend
```bash
cd backend
.\mvnw spring-boot:run
```
*Service starts on `http://localhost:8080` (Flyway automatically executes database migrations).*

#### Step 4: Start React Frontend
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000` with automated reverse-proxying of `/api` requests to Spring Boot.*

---

## 9. Fault Tolerance & Graceful Degradation

If the Python ML microservice is stopped or unreachable, the Spring Boot `MLClient` automatically catches the failure and switches to an in-memory empirical heuristic engine (`academic-heuristic-v1.0`). Students and evaluators experience **zero 500 errors, zero downtime, and unbroken UI workflows**.

---

## 10. Evaluator FAQs & Defense Cheat-Sheet

| Evaluator Question | Project Defense & Engineering Answer |
| :--- | :--- |
| **Why is Java/Spring Boot needed if ML is in Python?** | Real-world applications require separation of concerns. Java owns authentication, authorization, transactional integrity, 3NF persistence, and audit logging. The ML model is treated as a swappable microservice behind a clean HTTP contract. |
| **Why not build the entire system in Python?** | Monolithic Python apps mix data science experiments with web server infrastructure. Decoupling allows data scientists to retrain models without touching core business logic or risking regression bugs in the application. |
| **How did you prevent data leakage during ML training?** | All feature scaling and imputation pipelines were strictly fitted *only* on the 80% training split. Future-semester CGPA and post-graduation placement outcomes were strictly excluded from feature vectors. |
| **Why rule-based recommendations instead of an ML recommender?** | Academic guidance must be **explainable, deterministic, and auditable**. Recommending a student study DSA because their DSA score is 54% is directly actionable and defensible to faculty, unlike an opaque neural recommendation. |
| **What happens if the ML microservice crashes?** | The Spring Boot backend features a timeout-guarded circuit breaker that falls back to an in-memory heuristic calculation. The UI stays 100% operational with an informative provenance badge. |
| **Can your model guarantee campus placement?** | **No.** The platform explicitly labels all scores as probabilistic decision-support estimates to promote responsible and ethical AI adoption. |
