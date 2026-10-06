# Unified Modeling Language (UML) Diagrams
## AI-Powered Student Success & Career Readiness Platform

---

### 1. Sequence Diagram: Machine Learning Prediction & Explainability Flow

This sequence diagrams the end-to-end evaluation cycle when a student triggers AI analysis on the Dashboard or Prediction Lab.

```mermaid
sequenceDiagram
    autonumber
    actor Student as Student (Aarav)
    participant UI as React Frontend
    participant Filter as Security JWT Filter
    participant Ctrl as PredictionController
    participant Svc as StudentService / Repo
    participant Client as MLClient (Resilient)
    participant FastAPI as Python FastAPI ML Service
    participant DB as MySQL Database

    Student->>UI: Clicks "Analyze My Progress" / "Run ML Inference"
    UI->>Filter: POST /api/predictions/academic (Bearer JWT)
    Filter->>Ctrl: Authenticate & Pass Principal
    Ctrl->>Svc: Retrieve Student Features (CGPA, Attendance, Credits)
    Svc->>DB: SELECT * FROM student_rolling_stats WHERE student_id = ?
    DB-->>Svc: Return Stats (CGPA: 7.95, Att: 84.5%, Credits: 124)
    Svc-->>Ctrl: Features Bundle DTO

    Ctrl->>Client: predictAcademic(features)
    alt FastAPI Microservice is Healthy
        Client->>FastAPI: POST /predict/academic {cgpa, attendanceRate, ...}
        FastAPI-->>Client: 200 OK {prediction: 8.20, modelVersion, attributions}
    else FastAPI Microservice is Offline (Timeout/503)
        Client->>Client: Execute fallbackAcademicPrediction() (Heuristic)
        Note over Client: Calculates formula: 0.7*CGPA + 0.02*Att + 0.1<br/>Tags modelVersion="academic-heuristic-v1.0"
    end

    Client-->>Ctrl: MLPredictionResponse DTO
    Ctrl->>DB: INSERT INTO predictions (student_id, type, value, model_version)
    DB-->>Ctrl: Prediction Persisted (ID #102)
    Ctrl-->>UI: 200 OK JSON {prediction: 8.20, featureAttributions, drivers}
    UI->>Student: Re-render SuccessScoreRing, MetricsCard & ExplainabilityWaterfall
```

---

### 2. Sequence Diagram: Rule-Based Prescriptive Intervention Flow

This sequence diagrams how the deterministic recommendation engine inspects student records and applies the 7 explainable rules.

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Faculty
    participant UI as React Action Plan Page
    participant Ctrl as RecommendationController
    participant Engine as RuleBasedRecommendationEngine
    participant Repo as StudentRepository / AssessmentRepo
    participant DB as MySQL Database

    User->>UI: Navigates to Action Plan / Dashboard
    UI->>Ctrl: GET /api/recommendations?studentId=1
    Ctrl->>Engine: generateRecommendations(studentId)
    Engine->>Repo: Fetch Student, Rolling Stats & Diagnostic Scores
    Repo->>DB: Query Student Entities with Eager Relations
    DB-->>Repo: Return Student Aggregate Data
    Repo-->>Engine: Full Student Entity

    Note over Engine: Evaluate 7 Deterministic Rules:<br/>1. Attendance < 75% ? (No, 84.5%)<br/>2. CGPA Decline > 0.5 ? (No, Trend Up)<br/>3. DSA Score < 60% ? (Yes, 58% -> Add Rec)<br/>4. DBMS Score < 60% ? (Yes, 54% -> Add Rec)<br/>5. Projects == 0 ? (No, 3 projects)<br/>6. Aptitude < 60% ? (No, 82%)<br/>7. Placement >= 80% ? (No, 74%)

    Engine->>DB: Sync & Persist Generated Recommendations
    DB-->>Engine: Updated Recommendations List
    Engine-->>Ctrl: List of Recommendation DTOs
    Ctrl-->>UI: 200 OK JSON [Rec 101: DSA, Rec 102: DBMS, ...]

    User->>UI: Clicks "Done" on Rec #101
    UI->>Ctrl: PATCH /api/recommendations/101?status=COMPLETED
    Ctrl->>DB: UPDATE recommendations SET status='COMPLETED', updated_at=NOW()
    DB-->>Ctrl: 1 Row Updated
    Ctrl-->>UI: 200 OK Updated Rec
    UI->>User: Display Toast Notification & Cross off item
```

---

### 3. Class Diagram: Core Backend Domain Architecture

```mermaid
classDiagram
    class Student {
        +Long id
        +String name
        +String email
        +String branch
        +String batch
        +Integer semester
        +StudentRollingStats rollingStats
        +List~AcademicRecord~ academicRecords
        +List~SubjectResult~ subjects
        +List~Skill~ skills
        +List~Project~ projects
        +List~Internship~ internships
        +List~AssessmentScore~ assessments
    }

    class StudentRollingStats {
        +Long id
        +Double cumulativeCgpa
        +Double averageAttendance
        +Integer totalCredits
        +Integer completedSemesters
    }

    class Recommendation {
        +Long id
        +Long studentId
        +String category
        +String action
        +String priority
        +String status
        +LocalDateTime createdAt
    }

    class Prediction {
        +Long id
        +Long studentId
        +String predictionType
        +Double predictionValue
        +String modelVersion
        +LocalDateTime createdAt
    }

    class DashboardService {
        +getDashboardSummary(Long studentId) DashboardSummaryDto
    }

    class AdminService {
        +getCohortAnalytics() CohortAnalyticsDto
        +getAtRiskStudents() List~AtRiskStudentDto~
    }

    class RuleBasedRecommendationEngine {
        +generateRecommendations(Long studentId) List~RecommendationDto~
    }

    class MLClient {
        +predictAcademic(AcademicFeaturesDto) MLPredictionResponse
        +predictPlacement(PlacementFeaturesDto) MLPlacementResponse
        -fallbackAcademicPrediction() MLPredictionResponse
    }

    Student "1" *-- "1" StudentRollingStats
    DashboardService --> Student
    DashboardService --> RuleBasedRecommendationEngine
    AdminService --> Student
    RuleBasedRecommendationEngine --> Recommendation
    MLClient --> Prediction
```

---

### 4. State Machine Diagram: Recommendation Action Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING : Rule Engine Generates Intervention
    PENDING --> IN_PROGRESS : Student clicks "Start Action"
    PENDING --> COMPLETED : Student completes immediately
    IN_PROGRESS --> COMPLETED : Student marks verified completion
    COMPLETED --> PENDING : Student clicks "Reopen Item"
    COMPLETED --> [*] : Archived after semester close
```
