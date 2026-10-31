# Student Success Platform — React Frontend Application

Modern, responsive Single Page Application (SPA) built with **React 18**, **Vite**, and **Tailwind CSS** for the **AI-Powered Student Success & Career Readiness Platform**.

This frontend provides students and academic administrators with real-time academic trajectory forecasting, diagnostic skill benchmarks, feature-explainability visualizations, prescriptive weekly action checklists, and cohort early-warning intervention systems.

---

## 1. Architectural Highlights & Dual-Mode Operations

```text
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                           REACT 18 SPA ARCHITECTURE                         │
  └─────────────────────────────────────────────────────────────────────────────┘
                                  │
          ┌───────────────────────┴───────────────────────┐
          ▼                                               ▼
  ┌───────────────────────────────┐               ┌───────────────────────────────┐
  │ LIVE BACKEND MODE             │               │ INSTANT SHOWCASE DEMO MODE    │
  │ Proxies /api requests to      │               │ Built-in fallback with rich   │
  │ Spring Boot on port 8080      │               │ mock data (BLUEPRINT_MOCK_DATA│
  │ (Full CRUD & Live Inferences) │               │ Zero setup, 100% offline demo │
  └───────────────┬───────────────┘               └───────────────┬───────────────┘
                  │                                               │
                  └───────────────────────┬───────────────────────┘
                                          ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │ UNIFIED API FACADE (`src/api/api.js`) & AXIOS CLIENT (`src/api/client.js`)  │
  │ Automatic failover to mock data when backend is offline                     │
  └───────────────────────────────────────┬─────────────────────────────────────┘
                                          ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │ STATE & CONTEXT MANAGEMENT (`src/context/AuthContext.jsx`)                  │
  │ JWT session management, role detection (STUDENT / ADMIN), instant prefill   │
  └───────────────────────────────────────┬─────────────────────────────────────┘
                                          ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │ 9 BLUEPRINT USER INTERFACE SCREENS (`src/pages/`)                           │
  │ Styled with Tailwind CSS, Lucide Icons, and accessible responsive layouts   │
  └─────────────────────────────────────────────────────────────────────────────┘
```

- **Zero-Friction Evaluation**: Runs either in full live mode against the Spring Boot API (`:8080`) or in **Instant Showcase Demo Mode** with offline pre-loaded mock state, allowing examiners to test every screen without running MySQL or Java.
- **Fail-Safe API Interceptor**: The centralized `api.js` client catches network disconnects and seamlessly fulfills requests using `BLUEPRINT_MOCK_DATA`, guaranteeing an unbroken presentation experience.
- **Explainability Visualizations**: Interactive SVG CGPA trajectory plots, feature-attribution waterfall cards, and real-time "What-If" parameter knobs.
- **Role-Aware Navigation**: Separate workflows for Students (`/dashboard`, `/academics`, `/portfolio`, `/predictions`, etc.) and Faculty Deans (`/admin`).

---

## 2. The 9 Blueprint Screens & Routes

| Screen # | Module Name | Route | Key Features & Interactions |
| :---: | :--- | :--- | :--- |
| **Screen 1** | **Authentication & Role Selection** | `/login` | Secure JWT login, quick 1-click credential prefill buttons for both Student and Dean roles, demo showcase bypass. |
| **Screen 2** | **Unified Student Dashboard** | `/dashboard` | Circular Student Success Score gauge (74/100), dual ML prediction KPI cards (`academic-rf-v1.0` and `placement-rf-v1.0`), Top Strength vs. Gap pills, and quick action checklist. |
| **Screen 3** | **Academic Overview & Trend** | `/academics` | Longitudinal multi-semester progression table, dynamic SVG CGPA trend graph with slope indicators, and granular course marks manager. |
| **Screen 4** | **Portfolio & Technical Skills** | `/portfolio` | Verified technical skills proficiency matrix, capstone projects gallery with GitHub repository links, and industrial internship history. |
| **Screen 5** | **Diagnostic Assessments** | `/assessments` | Benchmark scorecards across DSA, DBMS, Aptitude, and Core CS with an interactive diagnostic score updater. |
| **Screen 6** | **AI Prediction & Explainability Lab**| `/predictions` | Real-time ML inference trigger, feature attributions waterfall cards (positive catalysts vs. gap drags), and interactive "What-If" simulation sliders. |
| **Screen 7** | **Action Plan & Recommendations** | `/action-plan` | Category and priority filters (HIGH, MEDIUM, LOW), interactive task toggles (`PENDING` ↔ `COMPLETED`), and 7 deterministic rules guide. |
| **Screen 8** | **Prediction History & Audit Trail** | `/history` | Immutable chronological audit trail of all previous machine learning inferences with model version logging. |
| **Screen 9** | **Dean & Faculty Admin Analytics** | `/admin` | Cohort-wide KPIs, branch breakdown, placement distribution, Early-Warning At-Risk table with one-click faculty intervention dispatch. |

---

## 3. Directory Structure

```text
frontend/
├── package.json                   # Dependencies: React 18, React Router 6, Lucide, Tailwind
├── vite.config.js                 # Vite configuration with /api -> :8080 reverse proxy
├── tailwind.config.js             # Tailwind CSS theme, fonts, and custom color palettes
├── postcss.config.js              # PostCSS plugins
├── index.html                     # HTML5 shell with responsive viewport meta tags
└── src/
    ├── main.jsx                   # React entry point mounting to DOM
    ├── App.jsx                    # Route hierarchy & ProtectedRoute wrappers
    ├── index.css                  # Global Tailwind directives & custom utilities
    ├── api/
    │   ├── client.js              # Axios instance configured with JWT Bearer interceptor
    │   └── api.js                 # Unified API facade with seamless fallback mock data
    ├── context/
    │   └── AuthContext.jsx        # Authentication provider, token storage & prefill helpers
    ├── components/
    │   ├── Navbar.jsx             # Top bar displaying student info, score pill, & sign out
    │   ├── Sidebar.jsx            # Collapsible navigation menu mapping all 9 screens
    │   ├── MetricCard.jsx         # KPI metric card with trends, icons, and status badges
    │   └── ScoreRing.jsx          # Circular SVG score gauge with dynamic color rings
    └── pages/
        ├── Login.jsx              # Screen 1: Auth & prefill buttons
        ├── Dashboard.jsx          # Screen 2: Student success command center
        ├── AcademicOverview.jsx   # Screen 3: Semester history & SVG trend curve
        ├── Portfolio.jsx          # Screen 4: Skills, projects & internships
        ├── Assessments.jsx        # Screen 5: Diagnostic scorecards & submission modal
        ├── PredictionLab.jsx      # Screen 6: Inference engine & What-If simulator
        ├── ActionPlan.jsx         # Screen 7: Action plan checklist & rule catalog
        ├── PredictionHistory.jsx  # Screen 8: Historical inference audit log
        ├── AdminAnalytics.jsx     # Screen 9: Dean dashboard & early-warning at-risk table
        ├── Profile.jsx            # Student account settings & contact details
        └── NotFound.jsx           # Clean 404 page with navigation reset
```

---

## 4. State Management & API Integration

### Centralized Axios Client (`src/api/client.js`)
- Configured with `baseURL: ''` so requests to `/api/*` are handled by Vite's development proxy or production reverse proxy.
- **Request Interceptor**: Reads the JWT token from `localStorage.getItem('student_success_token')` and automatically attaches `Authorization: Bearer <TOKEN>`.
- **Response Interceptor**: Transparently handles 401 Unauthorized responses by clearing expired sessions and redirecting to `/login`.

### Unified API Layer with Offline Fallback (`src/api/api.js`)
All UI components import service functions from `api.js`:
```javascript
import { fetchDashboardData, triggerAcademicPrediction, toggleRecommendationStatus } from '../api/api';
```
If the Spring Boot backend or MySQL database is not running, `api.js` catches the `ECONNREFUSED` network error and immediately returns the verified `BLUEPRINT_MOCK_DATA` representation. This ensures zero white-screens or broken buttons during live presentations.

---

## 5. UI/UX Design System

- **Styling Framework**: Tailwind CSS 3.4 with carefully balanced color tokens:
  - `Indigo` & `Sky`: Primary actions, academic metrics, and navigation highlights.
  - `Emerald`: High scores, positive trends, and `COMPLETED` action items.
  - `Amber`: Medium priority recommendations and cautionary thresholds.
  - `Rose`: Low attendance warnings, failing assessments, and early-warning at-risk flags.
- **Typography & Layout**: Modern sans-serif stack (`Inter`, system UI), responsive grid systems (1-column on mobile, 2/3-column on desktop), and sticky sidebar navigation.
- **Iconography**: Clean, consistent vector icons provided by `lucide-react`.

---

## 6. Quick Start & Development Guide

### Prerequisites
- **Node.js**: Version 18.x or 20.x LTS
- **npm**: Version 9.x or higher

### Installation
From the `frontend/` directory:
```bash
npm install
```

### Running the Development Server
```bash
npm run dev
```
- Local server will start at: `http://localhost:3000`
- Any change to JSX or CSS files updates instantly via Vite Hot Module Replacement (HMR).

### Building for Production
```bash
npm run build
```
- Transpiles, bundles, and optimizes all 1,671+ modules into the `dist/` directory.
- Assets are minified and fingerprinted for cache busting (`dist/assets/index.js` ~400 kB gzipped to ~100 kB).

### Previewing the Production Build
```bash
npm run preview
```
Runs a local web server serving the compiled `dist/` bundle on port 4173.

---

## 7. Step-by-Step Demonstration Walkthrough (For Evaluators)

Follow this 2-minute script to demonstrate the complete platform workflow:

1. **Launch App**: Open `http://localhost:3000`. You will see the Login screen.
2. **Student Login**: Click the green button **"Quick Prefill: Aarav Sharma (Student)"**, then click **"Log In (Live Backend)"** (or "Explore Demo Showcase").
3. **Inspect Command Center**: On `/dashboard`, view:
   - Student Success Score ring (**74/100**).
   - Predicted Next CGPA card (**8.20** via `academic-rf-v1.0`).
   - Placement Readiness card (**74%**).
   - Top Strength: `Java` / Top Gap: `DSA`.
4. **Interactive Prediction Lab**: Navigate to `/predictions`:
   - Click **"Run Live AI Inference"** to trigger backend machine learning scoring.
   - Adjust the **"What-If Diagnostic Simulator"** sliders (e.g. increase DSA Score to 90%) to witness real-time projected CGPA and placement readiness increases.
5. **Action Plan Interaction**: Navigate to `/action-plan`:
   - Click on the checkbox next to *"Complete arrays, strings and graph practice plan"*.
   - Watch the badge instantly update from `PENDING` to `COMPLETED` with timestamp logging.
6. **Dean / Faculty Admin View**:
   - Click **"Sign Out"** in the top navbar.
   - Click **"Quick Prefill: Dean (Admin)"** and log in.
   - Open `/admin` to review the cohort-level placement analytics, average CGPA, and the **Early-Warning At-Risk Student Directory** (identifying students with low attendance and failing scores for immediate faculty intervention).
