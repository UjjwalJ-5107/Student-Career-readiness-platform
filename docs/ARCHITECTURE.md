# System Architecture & Technical Design
## AI-Powered Student Success & Career Readiness Platform

---

### 1. Architectural Philosophy: The Three-in-One System

The platform is designed around a decoupled, three-tier microservice architecture that strictly enforces separation of concerns:
1. **Frontend Presentation Layer**: Modern React 18 single-page application built with Vite and Tailwind CSS.
2. **Core Enterprise Services Layer**: High-throughput Java 21 / Spring Boot 3.3.3 service managing transactional persistence, security, business logic, and recommendation heuristics.
3. **Machine Learning Intelligence Microservice**: Lightweight Python 3.11 / FastAPI service hosting scikit-learn random forest models with explainability computation.
4. **Relational Persistence Layer**: MySQL 8.0 relational database with normalized 3NF schema, managed via Flyway migrations.

```mermaid
flowchart TD
    subgraph Client["Presentation Tier (Vite / React 18)"]
        UI["9-Screen Web Application\n(Tailwind CSS, Lucide Icons)"]
        API_LAYER["Axios HTTP Client\n(JWT Interceptor & Mock Fallback)"]
    end

    subgraph Backend["Core Services Tier (Spring Boot 3.3.3 / Java 21)"]
        SEC["Spring Security Filter\n(JWT Token & BCrypt)"]
        CTRL["REST Controllers\n(Dashboard, Academics, Admin)"]
        SVC["Domain Services &\nTransaction Layer"]
        RULES["Deterministic Rule Engine\n(7 Explainable Rules)"]
        ML_CLI["Resilient MLClient\n(HTTP REST + Circuit Breaker)"]
        JPA["Spring Data JPA &\nHibernate ORM"]
    end

    subgraph MLService["AI Microservice (FastAPI / scikit-learn)"]
        FASTAPI["FastAPI REST Interface\n(Uvicorn ASGI)"]
        RF_ACAD["Academic Regressor\n(Random Forest - CGPA)"]
        RF_PLACE["Placement Classifier\n(Random Forest - Probability)"]
        EXPLAIN["Explainability Engine\n(Feature Attributions & Drivers)"]
    end

    subgraph Persistence["Database Tier (MySQL 8.0)"]
        DB[("MySQL Database\n10 Relational Tables\nFlyway V1 & V2 Migrations")]
    end

    UI --> API_LAYER
    API_LAYER -->|REST API :8080| SEC
    SEC --> CTRL
    CTRL --> SVC
    SVC --> RULES
    SVC --> JPA
    JPA --> DB
    SVC --> ML_CLI
    ML_CLI -->|HTTP POST :8000| FASTAPI
    ML_CLI -.->|Heuristic Degradation on Failure| RULES
    FASTAPI --> RF_ACAD
    FASTAPI --> RF_PLACE
    FASTAPI --> EXPLAIN
```

---

### 2. Microservice Interaction & API Contracts

#### 2.1 Backend to ML Service Contract
When a student triggers an AI evaluation (`POST /api/predictions/academic` or `POST /api/predictions/placement`), the Spring Boot `MLClient` extracts normalized student features from the MySQL database and dispatches JSON payloads to the Python service.

##### Academic Prediction Endpoint
- **URL**: `POST http://localhost:8000/predict/academic`
- **Request Payload**:
```json
{
  "cgpa": 7.95,
  "attendanceRate": 84.5,
  "creditsCompleted": 124,
  "internalMarksAvg": 82.0
}
```
- **Response Payload**:
```json
{
  "prediction": 8.20,
  "modelVersion": "academic-rf-v1.0",
  "confidenceNote": "High confidence — verified against 5 semesters and internal marks",
  "featureAttributions": {
    "Prior Cumulative CGPA (7.95)": 0.45,
    "Classroom Attendance (84.5%)": 0.18,
    "Course Credits Completed (124)": 0.12,
    "Internal Assessment Average (82%)": -0.05
  },
  "topPositiveDriver": "Prior Cumulative CGPA (7.95)",
  "topNegativeDriver": "Internal Assessment Average (82%)"
}
```

##### Placement Readiness Endpoint
- **URL**: `POST http://localhost:8000/predict/placement`
- **Request Payload**:
```json
{
  "cgpa": 7.95,
  "dsaScore": 58.0,
  "dbmsScore": 54.0,
  "aptitudeScore": 82.0,
  "projectCount": 3,
  "internshipDuration": 12
}
```
- **Response Payload**:
```json
{
  "placementProbability": 0.74,
  "placementCategory": "High Placement Readiness",
  "modelVersion": "placement-rf-v1.0",
  "featureAttributions": {
    "Capstone Projects Portfolio (3)": 0.32,
    "Product Internship Experience (12 wks)": 0.25,
    "Aptitude Assessment (82%)": 0.15,
    "DBMS Benchmark (54%)": -0.16,
    "DSA Benchmark (58%)": -0.22
  },
  "topPositiveDriver": "Capstone Projects Portfolio (3)",
  "topNegativeDriver": "DSA Benchmark (58%)"
}
```

---

### 3. Resilience Engineering & Failure Modes

A core requirement from the Blueprint PDF is robust resilience during live college presentations, offline grading, and network disruptions.

#### 3.1 Level 1: Spring Boot Heuristic Degradation
If the Python FastAPI service is stopped or unreachable:
1. `MLClient.predictAcademic()` catches connection timeout/refusal.
2. The client logs a warning and invokes `fallbackAcademicPrediction()`.
3. The fallback calculates the regression using an empirical formula:
   $$\text{Predicted CGPA} = \min(10.0, 0.7 \times \text{CGPA} + 0.02 \times \text{Attendance} + 0.1)$$
4. The fallback flags `modelVersion = "academic-heuristic-v1.0"` with generated feature drivers.
5. The calling controller saves the record and returns HTTP 200 without throwing exceptions to the frontend.

#### 3.2 Level 2: Frontend Showcase Demo Mode
If the entire backend infrastructure is offline (e.g., student evaluating the UI without launching Maven or MySQL):
1. `api.js` catches network connection errors.
2. The client seamlessly hydrates with `BLUEPRINT_MOCK_DATA`.
3. Actions (such as marking a recommendation complete, logging a diagnostic score, or running What-If simulation) update state optimistically in browser memory with visual Toast feedback.

---

### 4. Security Architecture

1. **Authentication Mechanism**: Stateless JWT Bearer tokens signed with a 256-bit secret key.
2. **Password Hashing**: BCrypt algorithm with 10 salt rounds. Plaintext passwords never enter the persistence layer.
3. **CORS Policy**: Configured in `SecurityConfig.java` to explicitly allow origins `http://localhost:3000` and `http://localhost:5173` with credentials support.
4. **SQL Injection Defense**: Spring Data JPA repositories with parameterized JPQL and prepared statements across all entity operations.

---

### 5. Deployment Topology & Containerization

The repository includes a ready-to-use `docker-compose.yml` specifying:
- **`mysql-db`**: MySQL 8.0 container on port 3306 with health check.
- **`ml-service`**: Python FastAPI container on port 8000 with Uvicorn worker.
- **`backend`**: Spring Boot container on port 8080 dependent on `mysql-db` and `ml-service`.
- **`frontend`**: Vite Nginx static container on port 3000.
