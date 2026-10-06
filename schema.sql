-- =============================================================================
-- AI-Powered Student Success & Career Readiness Platform
-- Database Schema Definition (MySQL 8.x)
-- Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- =============================================================================

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS recommendations;
DROP TABLE IF EXISTS predictions;
DROP TABLE IF EXISTS assessments;
DROP TABLE IF EXISTS internships;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS subject_results;
DROP TABLE IF EXISTS academic_records;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. Table: users
-- Core identity and authentication table.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 2. Table: students
-- Profile metadata associated 1-to-1 with an authenticated user.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 3. Table: academic_records
-- Longitudinal academic milestones (semester-wise CGPA and attendance).
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 4. Table: subject_results
-- Granular course-level marks and letter grades for drill-down analysis.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 5. Table: skills
-- Student competencies and verifiable evidence counters (projects/problems).
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 6. Table: projects
-- Portfolio projects evidencing software development experience and complexity.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 7. Table: internships
-- Real-world industry exposure, company categories, and duration.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 8. Table: assessments
-- Diagnostic tests (e.g. DSA, DBMS, Aptitude, Core CS) tracking readiness.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 9. Table: predictions
-- Audit log of ML model inference outputs, preserving model lineage and versions.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 10. Table: recommendations
-- Prescriptive action engine suggestions to guide student improvement.
-- -----------------------------------------------------------------------------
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

-- =============================================================================
-- Comprehensive Seed Data for AI-Powered Student Success Platform
-- Seeds Admin, Showcase Student (Aarav Sharma), and 9 Cohort Students
-- =============================================================================

INSERT INTO users (id, email, password_hash, role, created_at) VALUES
(1, 'admin@college.edu', '$2a$10$ReS8AVzloyyNE/l5GotYFe81DwV6C8vMuNVky9xu6vvjwsbflrwe2', 'ADMIN', NOW()),
(2, 'aarav.sharma@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(3, 'priya.patel@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(4, 'rohan.verma@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(5, 'ananya.iyer@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(6, 'vikram.malhotra@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(7, 'sneha.reddy@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(8, 'aditya.nair@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(9, 'meera.sen@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(10, 'karan.kapoor@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW()),
(11, 'divya.joshi@college.edu', '$2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.', 'STUDENT', NOW());

INSERT INTO students (id, user_id, name, branch, batch, semester) VALUES
(1, 2, 'Aarav Sharma', 'Computer Science & Engineering', '2022-2026', 6),
(2, 3, 'Priya Patel', 'Computer Science & Engineering', '2022-2026', 6),
(3, 4, 'Rohan Verma', 'Computer Science & Engineering', '2022-2026', 6),
(4, 5, 'Ananya Iyer', 'Information Technology', '2022-2026', 6),
(5, 6, 'Vikram Malhotra', 'Electronics & Communication', '2022-2026', 6),
(6, 7, 'Sneha Reddy', 'Computer Science & Engineering', '2022-2026', 6),
(7, 8, 'Aditya Nair', 'Mechanical Engineering', '2022-2026', 6),
(8, 9, 'Meera Sen', 'Information Technology', '2022-2026', 6),
(9, 10, 'Karan Kapoor', 'Computer Science & Engineering', '2022-2026', 6),
(10, 11, 'Divya Joshi', 'Electronics & Communication', '2022-2026', 6);

INSERT INTO academic_records (student_id, semester, cgpa, credits, attendance) VALUES
(1, 1, 7.40, 24, 88.00),
(1, 2, 7.60, 25, 85.50),
(1, 3, 7.80, 25, 81.00),
(1, 4, 7.90, 25, 83.00),
(1, 5, 8.10, 25, 86.00),
(2, 5, 9.20, 124, 95.00),
(3, 5, 5.80, 110, 68.00),
(4, 5, 7.10, 120, 78.00),
(5, 5, 6.10, 115, 71.50),
(6, 5, 8.70, 124, 90.00),
(7, 5, 7.40, 122, 82.00),
(8, 5, 8.40, 124, 89.00),
(9, 5, 6.50, 118, 73.00),
(10, 5, 7.90, 124, 85.00);

INSERT INTO subject_results (student_id, semester, subject, marks, grade) VALUES
(1, 5, 'Advanced Algorithms', 84.00, 'A'),
(1, 5, 'Database Management Systems', 76.00, 'B+'),
(1, 5, 'Object Oriented Software Design', 92.00, 'A+'),
(1, 5, 'Computer Networks', 80.00, 'A'),
(1, 4, 'Data Structures & Algorithms', 74.00, 'B+'),
(1, 4, 'Operating Systems', 81.00, 'A');

INSERT INTO skills (student_id, skill_name, level, evidence_count) VALUES
(1, 'Java', 'Advanced', 4),
(1, 'Spring Boot', 'Intermediate', 2),
(1, 'SQL / MySQL', 'Intermediate', 3),
(1, 'Data Structures & Algorithms', 'Developing', 1),
(1, 'Docker & DevOps', 'Beginner', 1),
(2, 'Python', 'Advanced', 5),
(2, 'Machine Learning', 'Advanced', 4),
(3, 'Java', 'Beginner', 1);

INSERT INTO projects (student_id, title, domain, tech_stack, complexity) VALUES
(1, 'AI-Powered Student Success Platform', 'Full-Stack Web & AI', 'Java, Spring Boot, React, FastAPI, MySQL', 'Advanced'),
(1, 'Distributed Key-Value Store', 'Systems & Networking', 'Java, Sockets, Raft Consensus', 'Intermediate'),
(1, 'E-Commerce Microservices Architecture', 'Cloud Application', 'Spring Cloud, Docker, Kafka, PostgreSQL', 'Intermediate');

INSERT INTO internships (student_id, company_type, duration, domain) VALUES
(1, 'Product Engineering Firm', 12, 'Backend Software Development');

INSERT INTO assessments (student_id, category, score, date) VALUES
(1, 'DSA', 58.00, '2026-02-15'),
(1, 'DBMS', 54.00, '2026-02-20'),
(1, 'Aptitude', 82.00, '2026-03-01'),
(2, 'DSA', 94.00, '2026-02-15'),
(2, 'DBMS', 90.00, '2026-02-20'),
(3, 'DSA', 42.00, '2026-02-15'),
(3, 'DBMS', 48.00, '2026-02-20'),
(4, 'DSA', 65.00, '2026-02-15'),
(5, 'DSA', 50.00, '2026-02-15'),
(6, 'DSA', 88.00, '2026-02-15');

INSERT INTO predictions (student_id, prediction_type, value, model_version, created_at) VALUES
(1, 'ACADEMIC_CGPA', 8.20, 'academic-rf-v1.0', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 'PLACEMENT_READINESS', 74.00, 'placement-rf-v1.0', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 'ACADEMIC_CGPA', 8.05, 'academic-rf-v1.0', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(1, 'PLACEMENT_READINESS', 68.00, 'placement-rf-v1.0', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(2, 'ACADEMIC_CGPA', 9.35, 'academic-rf-v1.0', NOW()),
(2, 'PLACEMENT_READINESS', 92.00, 'placement-rf-v1.0', NOW()),
(3, 'ACADEMIC_CGPA', 5.60, 'academic-rf-v1.0', NOW()),
(3, 'PLACEMENT_READINESS', 38.00, 'placement-rf-v1.0', NOW()),
(4, 'ACADEMIC_CGPA', 7.25, 'academic-rf-v1.0', NOW()),
(4, 'PLACEMENT_READINESS', 62.00, 'placement-rf-v1.0', NOW()),
(5, 'ACADEMIC_CGPA', 5.95, 'academic-rf-v1.0', NOW()),
(5, 'PLACEMENT_READINESS', 44.00, 'placement-rf-v1.0', NOW()),
(6, 'ACADEMIC_CGPA', 8.85, 'academic-rf-v1.0', NOW()),
(6, 'PLACEMENT_READINESS', 86.00, 'placement-rf-v1.0', NOW());

INSERT INTO recommendations (student_id, category, action, priority, status, created_at, updated_at) VALUES
(1, 'DSA', 'Complete arrays, strings and graph practice plan', 'HIGH', 'PENDING', NOW(), NOW()),
(1, 'DBMS', 'Revise normalization, SQL joins and transactions', 'HIGH', 'PENDING', NOW(), NOW()),
(1, 'PORTFOLIO', 'Finish project milestone 2', 'MEDIUM', 'PENDING', NOW(), NOW()),
(1, 'ATTENDANCE', 'Attend all scheduled classes', 'MEDIUM', 'PENDING', NOW(), NOW());

