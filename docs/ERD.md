# Entity-Relationship Data Model & Schema Specification
## AI-Powered Student Success & Career Readiness Platform

---

### 1. Database Architecture & Third Normal Form (3NF) Compliance

The relational data model consists of 11 normalized tables designed to ensure referential integrity, eliminate data anomalies, and optimize querying for analytics and dashboard aggregations.

```mermaid
erDiagram
    USERS ||--|| STUDENTS : "authenticates (1:1)"
    STUDENTS ||--|| STUDENT_ROLLING_STATS : "summarizes (1:1)"
    STUDENTS ||--o{ ACADEMIC_RECORDS : "tracks semester SGPA (1:N)"
    STUDENTS ||--o{ SUBJECT_RESULTS : "records course marks (1:N)"
    STUDENTS ||--o{ SKILLS : "possesses (1:N)"
    STUDENTS ||--o{ PROJECTS : "develops (1:N)"
    STUDENTS ||--o{ INTERNSHIPS : "completes (1:N)"
    STUDENTS ||--o{ ASSESSMENT_SCORES : "takes diagnostics (1:N)"
    STUDENTS ||--o{ PREDICTIONS : "receives ML forecasts (1:N)"
    STUDENTS ||--o{ RECOMMENDATIONS : "executes action items (1:N)"

    USERS {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar role
        datetime created_at
    }

    STUDENTS {
        bigint id PK
        bigint user_id FK
        varchar name
        varchar roll_number UK
        varchar email UK
        varchar branch
        varchar batch
        int semester
        datetime created_at
        datetime updated_at
    }

    STUDENT_ROLLING_STATS {
        bigint id PK
        bigint student_id FK,UK
        decimal cumulative_cgpa
        decimal average_attendance
        int total_credits
        int completed_semesters
        datetime last_updated
    }

    ACADEMIC_RECORDS {
        bigint id PK
        bigint student_id FK
        int semester
        decimal sgpa
        int credits
        decimal attendance_percentage
        datetime created_at
    }

    SUBJECT_RESULTS {
        bigint id PK
        bigint student_id FK
        int semester
        varchar subject_name
        decimal marks
        varchar grade
        datetime created_at
    }

    SKILLS {
        bigint id PK
        bigint student_id FK
        varchar skill_name
        varchar proficiency_level
        int evidence_count
        datetime verified_at
    }

    PROJECTS {
        bigint id PK
        bigint student_id FK
        varchar title
        varchar domain
        varchar tech_stack
        varchar complexity
        varchar repo_url
        datetime created_at
    }

    INTERNSHIPS {
        bigint id PK
        bigint student_id FK
        varchar company_name
        varchar company_type
        int duration_weeks
        varchar domain
        date start_date
    }

    ASSESSMENT_SCORES {
        bigint id PK
        bigint student_id FK
        varchar category
        decimal score
        datetime assessment_date
        datetime created_at
    }

    PREDICTIONS {
        bigint id PK
        bigint student_id FK
        varchar prediction_type
        decimal prediction_value
        varchar model_version
        datetime created_at
    }

    RECOMMENDATIONS {
        bigint id PK
        bigint student_id FK
        varchar category
        varchar action_text
        varchar priority
        varchar status
        datetime created_at
        datetime updated_at
    }
```

---

### 2. Detailed Data Dictionary

#### 2.1 Table: `users`
Stores login credentials and role-based permissions.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Unique user account ID |
| `email` | `VARCHAR(120)` | `NOT NULL, UNIQUE` | Login email address |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | BCrypt salted hash ($2a$10$) |
| `role` | `VARCHAR(30)` | `NOT NULL` | `ROLE_STUDENT` or `ROLE_ADMIN` |
| `created_at` | `DATETIME` | `NOT NULL` | Registration timestamp |

#### 2.2 Table: `students`
Stores core biographical and institutional enrollment data.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Unique student identity |
| `user_id` | `BIGINT` | `NULL, FOREIGN KEY (users.id)` | Optional link to user login |
| `name` | `VARCHAR(120)` | `NOT NULL` | Student full name |
| `roll_number` | `VARCHAR(50)` | `UNIQUE` | Institutional roll/registration number |
| `email` | `VARCHAR(120)` | `NOT NULL, UNIQUE` | Official university email |
| `branch` | `VARCHAR(100)` | `NOT NULL` | Academic discipline (e.g. CSE, IT, ECE) |
| `batch` | `VARCHAR(20)` | `NOT NULL` | Cohort year span (e.g. 2022-2026) |
| `semester` | `INT` | `NOT NULL` | Current active semester |
| `created_at` | `DATETIME` | `NOT NULL` | Record creation date |
| `updated_at` | `DATETIME` | `NOT NULL` | Last update date |

#### 2.3 Table: `student_rolling_stats`
Stores precomputed summary metrics for sub-millisecond dashboard queries.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Primary key |
| `student_id` | `BIGINT` | `NOT NULL, UNIQUE, FK (students.id)` | Student reference |
| `cumulative_cgpa` | `DECIMAL(4,2)` | `NOT NULL` | Cumulative grade point average (0.00–10.00) |
| `average_attendance`| `DECIMAL(5,2)` | `NOT NULL` | Mean attendance percentage (0.00–100.00) |
| `total_credits` | `INT` | `NOT NULL` | Total academic credits earned to date |
| `completed_semesters`| `INT` | `NOT NULL` | Total completed semesters |
| `last_updated` | `DATETIME` | `NOT NULL` | Timestamp of latest rolling recalculation |

#### 2.4 Table: `academic_records`
Longitudinal record of completed semesters.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Record ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `semester` | `INT` | `NOT NULL` | Semester number (1 to 8) |
| `sgpa` | `DECIMAL(4,2)` | `NOT NULL` | Semester Grade Point Average |
| `credits` | `INT` | `NOT NULL` | Credits assigned to this semester |
| `attendance_percentage` | `DECIMAL(5,2)` | `NOT NULL` | Semester attendance rate |
| `created_at` | `DATETIME` | `NOT NULL` | Date logged |

#### 2.5 Table: `subject_results`
Granular course performance per semester.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Result ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `semester` | `INT` | `NOT NULL` | Semester course was taken |
| `subject_name`| `VARCHAR(120)` | `NOT NULL` | Course title |
| `marks` | `DECIMAL(5,2)` | `NOT NULL` | Marks earned (0–100) |
| `grade` | `VARCHAR(5)` | `NOT NULL` | Letter grade awarded (O, A+, A, B+, B, C, F) |
| `created_at` | `DATETIME` | `NOT NULL` | Date recorded |

#### 2.6 Table: `skills`
Technical proficiencies and evidence counts.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Skill ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `skill_name` | `VARCHAR(80)` | `NOT NULL` | Skill name (e.g. Java, React, SQL) |
| `proficiency_level` | `VARCHAR(30)` | `NOT NULL` | Beginner / Developing / Intermediate / Advanced |
| `evidence_count` | `INT` | `DEFAULT 0` | Verified projects or certifications count |
| `verified_at` | `DATETIME` | `NULL` | Timestamp of verification |

#### 2.7 Table: `projects`
Capstone projects and software artifacts.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Project ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `title` | `VARCHAR(160)` | `NOT NULL` | Project name |
| `domain` | `VARCHAR(80)` | `NOT NULL` | Category (e.g. Full-Stack, AI, Systems) |
| `tech_stack` | `VARCHAR(255)` | `NOT NULL` | Technologies used |
| `complexity` | `VARCHAR(30)` | `NOT NULL` | Beginner / Intermediate / Advanced |
| `repo_url` | `VARCHAR(255)` | `NULL` | GitHub or repository link |
| `created_at` | `DATETIME` | `NOT NULL` | Date created |

#### 2.8 Table: `internships`
Industry internships and work-integrated learning experiences.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Internship ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `company_name` | `VARCHAR(120)` | `NOT NULL` | Organization name |
| `company_type` | `VARCHAR(60)` | `NOT NULL` | Product Engineering, Services, Startup |
| `duration_weeks` | `INT` | `NOT NULL` | Total duration in weeks |
| `domain` | `VARCHAR(80)` | `NOT NULL` | Role focus area |
| `start_date` | `DATE` | `NULL` | Internship start date |

#### 2.9 Table: `assessment_scores`
Standardized technical and diagnostic evaluations.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Score ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `category` | `VARCHAR(50)` | `NOT NULL` | DSA, DBMS, Aptitude, Core CS |
| `score` | `DECIMAL(5,2)` | `NOT NULL` | Percentage score (0–100) |
| `assessment_date` | `DATETIME` | `NOT NULL` | Evaluation timestamp |
| `created_at` | `DATETIME` | `NOT NULL` | Entry timestamp |

#### 2.10 Table: `predictions`
Audit trail of machine learning inference results.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Prediction ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `prediction_type` | `VARCHAR(50)` | `NOT NULL` | `ACADEMIC_CGPA` or `PLACEMENT_READINESS` |
| `prediction_value`| `DECIMAL(5,2)` | `NOT NULL` | Predicted numeric value (e.g. 8.20 or 74.00) |
| `model_version` | `VARCHAR(50)` | `NOT NULL` | Algorithm version used (e.g. `academic-rf-v1.0`) |
| `created_at` | `DATETIME` | `NOT NULL` | Timestamp of inference |

#### 2.11 Table: `recommendations`
Prescriptive interventions generated by the decision rule engine.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Recommendation ID |
| `student_id` | `BIGINT` | `NOT NULL, FK (students.id)` | Student reference |
| `category` | `VARCHAR(50)` | `NOT NULL` | DSA, DBMS, ATTENDANCE, PORTFOLIO, GENERAL |
| `action_text` | `VARCHAR(255)` | `NOT NULL` | Specific remedial action prescribed |
| `priority` | `VARCHAR(20)` | `NOT NULL` | HIGH, MEDIUM, LOW |
| `status` | `VARCHAR(20)` | `NOT NULL` | PENDING, IN_PROGRESS, COMPLETED |
| `created_at` | `DATETIME` | `NOT NULL` | Generation date |
| `updated_at` | `DATETIME` | `NOT NULL` | Status update date |
