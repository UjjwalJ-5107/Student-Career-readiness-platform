-- =============================================================================
-- AI-Powered Student Success & Career Readiness Platform
-- Flyway Migration: V1__init_schema.sql
-- =============================================================================

-- 1. Table: users
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'STUDENT',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('STUDENT', 'ADMIN'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- 2. Table: students
CREATE TABLE students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    batch VARCHAR(32) NOT NULL,
    semester INT NOT NULL,
    CONSTRAINT uq_students_user_id UNIQUE (user_id),
    CONSTRAINT fk_students_user_id FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_students_semester CHECK (semester BETWEEN 1 AND 12)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_students_branch_batch ON students(branch, batch);
CREATE INDEX idx_students_semester ON students(semester);

-- 3. Table: academic_records
CREATE TABLE academic_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    semester INT NOT NULL,
    cgpa DECIMAL(4, 2) NOT NULL,
    credits INT NOT NULL DEFAULT 0,
    attendance DECIMAL(5, 2) NOT NULL,
    CONSTRAINT uq_academic_records_student_semester UNIQUE (student_id, semester),
    CONSTRAINT fk_academic_records_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_academic_records_semester CHECK (semester BETWEEN 1 AND 12),
    CONSTRAINT chk_academic_records_cgpa CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
    CONSTRAINT chk_academic_records_credits CHECK (credits >= 0),
    CONSTRAINT chk_academic_records_attendance CHECK (attendance >= 0.00 AND attendance <= 100.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_academic_records_student_id ON academic_records(student_id);
CREATE INDEX idx_academic_records_student_sem ON academic_records(student_id, semester);

-- 4. Table: subject_results
CREATE TABLE subject_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    semester INT NOT NULL,
    subject VARCHAR(150) NOT NULL,
    marks DECIMAL(5, 2) NOT NULL,
    grade VARCHAR(10) NOT NULL,
    CONSTRAINT fk_subject_results_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_subject_results_semester CHECK (semester BETWEEN 1 AND 12),
    CONSTRAINT chk_subject_results_marks CHECK (marks >= 0.00 AND marks <= 100.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_subject_results_student_sem ON subject_results(student_id, semester);
CREATE INDEX idx_subject_results_subject ON subject_results(subject);

-- 5. Table: skills
CREATE TABLE skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    skill_name VARCHAR(100) NOT NULL,
    level VARCHAR(50) NOT NULL,
    evidence_count INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_skills_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_skills_evidence CHECK (evidence_count >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_skills_student_id ON skills(student_id);
CREATE INDEX idx_skills_name ON skills(skill_name);

-- 6. Table: projects
CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    domain VARCHAR(100) NOT NULL,
    tech_stack TEXT NOT NULL,
    complexity VARCHAR(50) NOT NULL,
    CONSTRAINT fk_projects_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_projects_student_id ON projects(student_id);
CREATE INDEX idx_projects_domain ON projects(domain);

-- 7. Table: internships
CREATE TABLE internships (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    company_type VARCHAR(100) NOT NULL,
    duration INT NOT NULL COMMENT 'Duration in weeks',
    domain VARCHAR(100) NOT NULL,
    CONSTRAINT fk_internships_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_internships_duration CHECK (duration >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_internships_student_id ON internships(student_id);

-- 8. Table: assessments
CREATE TABLE assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    category VARCHAR(100) NOT NULL,
    score DECIMAL(5, 2) NOT NULL,
    date DATE NOT NULL,
    CONSTRAINT fk_assessments_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_assessments_score CHECK (score >= 0.00 AND score <= 100.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_assessments_student_id ON assessments(student_id);
CREATE INDEX idx_assessments_category_date ON assessments(category, date);

-- 9. Table: predictions
CREATE TABLE predictions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    prediction_type VARCHAR(50) NOT NULL,
    value DECIMAL(6, 2) NOT NULL,
    model_version VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_predictions_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_predictions_type CHECK (prediction_type IN ('ACADEMIC_CGPA', 'PLACEMENT_READINESS'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_predictions_student_created ON predictions(student_id, created_at DESC);
CREATE INDEX idx_predictions_type ON predictions(prediction_type);

-- 10. Table: recommendations
CREATE TABLE recommendations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    category VARCHAR(100) NOT NULL,
    action TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_recommendations_student_id FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_recommendations_priority CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
    CONSTRAINT chk_recommendations_status CHECK (status IN ('PENDING', 'COMPLETED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_recommendations_student_status ON recommendations(student_id, status);
CREATE INDEX idx_recommendations_priority ON recommendations(priority);
