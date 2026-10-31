# Student Success Platform — Spring Boot Backend Service

Enterprise-grade Spring Boot 3.3.3 REST API and business logic orchestration service for the **AI-Powered Student Success & Career Readiness Platform**.

This service owns product orchestration, domain business rules, user security, relational data persistence, resilient external ML microservice communication, and deterministic prescriptive recommendations.

---

## 1. Architectural Highlights

```text
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                         SPRING BOOT ARCHITECTURE                            │
  └─────────────────────────────────────────────────────────────────────────────┘
                                  │
                       [ HTTP / REST / JSON ]
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │ 1. CONTROLLER LAYER (@RestController)                                       │
  │    AuthController, StudentController, AcademicController, PredictionController,│
  │    RecommendationController, AdminController, DashboardController, etc.     │
  └───────────────────────────────────┬─────────────────────────────────────────┘
                                      │ DTO Validation (@Valid)
                                      ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │ 2. SERVICE LAYER (@Service)                                                 │
  │    Business rules, rolling academic calculation, audit tracking,            │
  │    and student-success metric synthesis.                                    │
  └─────────────┬─────────────────────────────────────────┬─────────────────────┘
                │                                         │
                ▼                                         ▼
  ┌───────────────────────────┐             ┌───────────────────────────────────┐
  │ 3. ML INTEGRATION LAYER   │             │ 4. PRESCRIPTIVE RECOMMENDATION    │
  │    MLClient (Interface)   │             │    RuleBasedRecommendationEngine  │
  │    FastApiMLClient (Impl) │             │    Evaluates diagnostic gaps and  │
  │    Resilient WebClient    │             │    synthesizes action plan items  │
  │    with Heuristic Fallback│             └───────────────────────────────────┘
  └─────────────┬─────────────┘
                │ (HTTP :8000)
                ▼
  ┌───────────────────────────┐
  │ Python FastAPI Service    │
  │ (scikit-learn Pipelines)  │
  └───────────────────────────┘
                │
                ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │ 5. REPOSITORY & PERSISTENCE LAYER (Spring Data JPA / Hibernate)             │
  │    UserRepository, StudentRepository, AcademicRecordRepository,             │
  │    PredictionRepository, RecommendationRepository (10 3NF Entities)         │
  └───────────────────────────────────┬─────────────────────────────────────────┘
                                      │ JDBC / Connection Pool (HikariCP)
                                      ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │ 6. RELATIONAL DATABASE (MySQL 8.0 / Flyway Migrations V1 & V2)              │
  └─────────────────────────────────────────────────────────────────────────────┘
```

- **Clean Layered Architecture**: Strict separation of Controller, Service, Repository, Entity, and DTO layers.
- **Fail-Safe ML Integration**: The `MLClient` integrates with the Python FastAPI microservice over HTTP with strict 3-second timeouts. If the ML service is down or unreachable, it automatically activates an in-memory empirical heuristic fallback (`academic-heuristic-v1.0`), preventing 500 errors and ensuring zero UI downtime.
- **Explainable Rule-Based Recommendation Engine**: Dispatches actionable study and career interventions based on a deterministic 7-rule engine rather than opaque black-box recommendations.
- **Stateless JWT Security**: Role-Based Access Control (`ROLE_STUDENT`, `ROLE_ADMIN`) using signed JJWT tokens (HMAC-SHA256).
- **Automated Database Migrations**: Flyway-managed schema versioning (`V1__init_schema.sql` and `V2__seed_demo_data.sql`).

---

## 2. Directory & Package Structure

```text
backend/
├── pom.xml                                      # Maven dependencies & build configuration
├── mvnw / mvnw.cmd                              # Maven wrapper scripts
└── src/
    ├── main/
    │   ├── java/com/student_success/
    │   │   ├── StudentSuccessApplication.java   # Application entry point
    │   │   ├── config/                          # AppConfig, WebClient, CORS & beans
    │   │   ├── controller/                      # 11 REST controllers exposing all endpoints
    │   │   │   ├── AuthController.java
    │   │   │   ├── StudentController.java
    │   │   │   ├── AcademicController.java
    │   │   │   ├── SubjectResultController.java
    │   │   │   ├── SkillController.java
    │   │   │   ├── ProjectController.java
    │   │   │   ├── InternshipController.java
    │   │   │   ├── PredictionController.java
    │   │   │   ├── RecommendationController.java
    │   │   │   ├── DashboardController.java
    │   │   │   └── AdminController.java
    │   │   ├── dto/                             # Request and Response transfer objects
    │   │   ├── entity/                          # 10 JPA entities (User, Student, Record, etc.)
    │   │   ├── exception/                       # GlobalExceptionHandler & custom exceptions
    │   │   ├── ml/                              # MLClient interface & FastApiMLClient implementation
    │   │   ├── recommendation/                  # RuleBasedRecommendationEngine
    │   │   ├── repository/                      # 10 Spring Data JPA repositories
    │   │   ├── security/                        # JwtTokenProvider, Filter, & SecurityConfig
    │   │   └── service/                         # 11 transactional domain services
    │   └── resources/
    │       ├── application.yml                  # Database, JWT, ML client & logging profiles
    │       └── db/migration/
    │           ├── V1__init_schema.sql          # 10-table 3NF relational DDL schema
    │           └── V2__seed_demo_data.sql       # Seed data (Admin, Showcase Student, Cohort)
    └── test/
        └── java/com/student_success/            # 42 unit & integration test suites
```

---

## 3. Complete REST API Catalog

All protected endpoints require the HTTP Header: `Authorization: Bearer <JWT_TOKEN>`.

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `RegisterRequest` | Registers a new student user and returns JWT token |
| `POST` | `/api/auth/login` | Public | `LoginRequest` | Authenticates user credentials and returns JWT token + roles |

### Student Profile & Rolling Statistics (`/api/students`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/students/me` | Student | — | Fetches profile, contact details, and rolling stats for logged-in student |
| `PUT` | `/api/students/me` | Student | `StudentProfileDto` | Updates student profile information |
| `GET` | `/api/students/{id}` | Admin | — | Admin retrieval of any student's complete record |

### Academic Records & Progression (`/api/academic`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/academic` | Student | — | Retrieves all semester academic records with CGPA and attendance |
| `POST` | `/api/academic` | Student | `AcademicRecordRequest` | Appends or updates a semester record (triggers rolling stats update) |
| `GET` | `/api/academic/{semester}` | Student | — | Retrieves granular performance for a specific semester |

### Course Marks & Diagnostics (`/api/subjects`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/subjects` | Student | — | Retrieves all individual subject marks across semesters |
| `POST` | `/api/subjects` | Student | `SubjectResultDto` | Records course marks and grade |
| `DELETE`| `/api/subjects/{id}` | Student | — | Deletes a course result record |

### Technical Skills, Projects & Internships (`/api/skills`, `/api/projects`, `/api/internships`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/skills` | Student | — | Retrieves verified technical skills with proficiency levels |
| `POST` | `/api/skills` | Student | `SkillDto` | Registers a verified technical skill |
| `GET` | `/api/projects` | Student | — | Retrieves portfolio capstone projects |
| `POST` | `/api/projects` | Student | `ProjectDto` | Records capstone project with tech stack and repo URL |
| `GET` | `/api/internships` | Student | — | Retrieves industrial internships and duration |
| `POST` | `/api/internships` | Student | `InternshipDto` | Records completed or ongoing industrial internship |

### AI Predictions & Inference Lab (`/api/predictions`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/predictions/academic` | Student | `PredictionRequestDto` (Optional) | Triggers academic CGPA prediction via FastAPI or heuristic |
| `POST` | `/api/predictions/placement` | Student | `PredictionRequestDto` (Optional) | Computes placement readiness probability & risk classification |
| `GET` | `/api/predictions/history` | Student | — | Returns immutable audit log of prior ML predictions |
| `GET` | `/api/predictions/{studentId}/features` | Student/Admin | — | Inspects synthesized feature vector dispatched to ML service |

### Prescriptive Recommendations (`/api/recommendations`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/recommendations` | Student | — | Evaluates rules and returns prioritized action items |
| `PATCH`| `/api/recommendations/{id}` | Student | `Map<String, String>` | Toggles recommendation status (`PENDING` ↔ `COMPLETED`) |

### Dashboard & Dean Analytics (`/api/dashboard`, `/api/admin`)
| Method | Endpoint | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Student | — | Returns synthesized Student Success Score (0-100), KPIs & actions |
| `GET` | `/api/admin/metrics` | Admin | — | Returns platform KPIs: active students, average CGPA, at-risk count |
| `GET` | `/api/admin/cohort-analytics` | Admin | — | Returns branch distribution and placement readiness stats |
| `GET` | `/api/admin/at-risk` | Admin | — | Identifies students needing immediate academic intervention |
| `POST` | `/api/admin/interventions` | Admin | `Map<String, Object>` | Dispatches faculty advising alert or intervention note |

---

## 4. Database Architecture & Seed Data

The relational data model is strictly 3NF normalized across 10 tables:

```text
users (1) ──── (1) students (1) ────< (N) academic_records
                           │
                           ├────< (N) subject_results
                           ├────< (N) skills
                           ├────< (N) projects
                           ├────< (N) internships
                           ├────< (N) assessments
                           ├────< (N) predictions (Audit Log)
                           └────< (N) recommendations
```

### Pre-Seeded Demonstration Credentials
The database migration `V2__seed_demo_data.sql` automatically provisions:

| Role | Email | Password | Pre-loaded Data |
| :--- | :--- | :--- | :--- |
| **Showcase Student** | `aarav.sharma@college.edu` | `Student@123` | 5 Semesters of CGPA (7.4 to 8.1), 84.5% Attendance, DSA/DBMS Diagnostics, 3 Projects, 1 Internship |
| **Faculty Dean / Admin** | `admin@college.edu` | `Admin@123` | Access to 10 cohort students, early-warning filters, branch analytics |

---

## 5. Resilient Machine Learning Integration

The backend implements the **Strategy Pattern** for machine learning inference via the `MLClient` interface:

```java
public interface MLClient {
    PredictionResponseDto predictAcademic(PredictionRequestDto request);
    PredictionResponseDto predictPlacement(PredictionRequestDto request);
    boolean isHealthy();
}
```

### Fault-Tolerant Circuit Handling
In `FastApiMLClient.java`:
1. Dispatches JSON payload to `http://localhost:8000/predict/academic` using Spring `RestClient` / `WebClient`.
2. Bounded by a **3,000ms socket and connect timeout**.
3. If the Python process is stopped, returns HTTP 503, or times out, the call is caught:
   - A descriptive warning is logged: `[ML-WARN] FastAPI service unavailable. Executing in-memory heuristic fallback...`
   - Computes a weighted empirical estimate based on historical CGPA and internal assessments.
   - Sets `modelVersion: "academic-heuristic-v1.0"` and `confidenceNote: "Empirical heuristic fallback (ML service unreachable)"`.
   - The end user receives a seamless response with zero error banners.

---

## 6. The 7-Rule Recommendation Engine

Located in `com.student_success.recommendation.RuleBasedRecommendationEngine`:

| Rule # | Trigger Condition | Generated Action Item | Priority | Category |
| :---: | :--- | :--- | :---: | :---: |
| **R1** | `dsa_score < 60%` | *"Complete arrays, strings and graph practice plan"* | `HIGH` | `DSA` |
| **R2** | `dbms_score < 60%` | *"Revise normalization, SQL joins and transactions"* | `HIGH` | `DBMS` |
| **R3** | `attendance < 75%` | *"Flag attendance risk and prioritize upcoming classes"* | `HIGH` | `ATTENDANCE` |
| **R4** | `projects_count == 0` | *"Start a project milestone plan and commit repository"* | `MEDIUM` | `PORTFOLIO` |
| **R5** | `cgpa_trend == DECLINING` | *"Prioritize weak subjects and schedule revision blocks"* | `HIGH` | `ACADEMIC` |
| **R6** | `internships == 0 && sem >= 5` | *"Prepare resume and apply for summer internship cohort"* | `MEDIUM` | `CAREER` |
| **R7** | `readiness_score >= 80%` | *"Target tier-1 product engineering and system design roles"* | `LOW` | `CAREER` |

---

## 7. Configuration & Environment Variables

Key parameters configurable in `src/main/resources/application.yml` or via system environment variables:

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `DB_HOST` | `localhost` | MySQL Server host |
| `DB_PORT` | `3306` | MySQL Server port |
| `DB_NAME` | `student_success_db` | Relational database name |
| `DB_USER` | `student_user` | MySQL username |
| `DB_PASSWORD` | `student_password` | MySQL password |
| `ML_SERVICE_URL` | `http://localhost:8000` | Python FastAPI base endpoint |
| `JWT_SECRET` | *(256-bit Hex Key)* | Secret key for JWT signing |
| `JWT_EXPIRATION_MS`| `86400000` (24h) | Token lifespan |

---

## 8. Build, Run & Verification

### Prerequisites
- **Java Development Kit (JDK)**: Version 17 or higher
- **Maven**: 3.8+ (or use included `mvnw` wrapper)
- **MySQL Server**: 8.0+ running on port `3306`

### Running Tests
Execute the comprehensive 42-test suite covering controllers, services, repositories, security, and ML fallbacks:
```bash
# Windows
.\mvnw.cmd test

# Linux / macOS
./mvnw test
```
*Expected Result:*
```text
[INFO] Results:
[INFO] Tests run: 42, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

### Running the Application
```bash
# Windows
.\mvnw.cmd spring-boot:run

# Linux / macOS
./mvnw spring-boot:run
```
Upon startup:
1. Connects to MySQL on port 3306.
2. Flyway verifies and executes migrations `V1` and `V2`.
3. Spring Boot listens on `http://localhost:8080`.
4. Health check accessible at `http://localhost:8080/api/dashboard` (authenticated) or via login at `http://localhost:8080/api/auth/login`.
