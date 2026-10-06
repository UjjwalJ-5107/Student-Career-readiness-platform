-- =============================================================================
-- Migration V2: Comprehensive Seed Data for AI-Powered Student Success Platform
-- Seeds Admin, Showcase Student (Aarav Sharma), and 9 Cohort Students
-- =============================================================================

-- Passwords:
-- Admin@123   -> $2a$10$ReS8AVzloyyNE/l5GotYFe81DwV6C8vMuNVky9xu6vvjwsbflrwe2
-- Student@123 -> $2a$10$2tKnkX86aHYV8ngqh8rZBOj4B6YxYJFhBaumtaI8lJgRWwiCyxHq.

-- 1. Insert Users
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

-- 2. Insert Students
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

-- 3. Academic Records for Student 1 (Aarav Sharma)
INSERT INTO academic_records (student_id, semester, cgpa, credits, attendance) VALUES
(1, 1, 7.40, 24, 88.00),
(1, 2, 7.60, 25, 85.50),
(1, 3, 7.80, 25, 81.00),
(1, 4, 7.90, 25, 83.00),
(1, 5, 8.10, 25, 86.00);

-- Academic Records for Cohort Students
INSERT INTO academic_records (student_id, semester, cgpa, credits, attendance) VALUES
(2, 5, 9.20, 124, 95.00),
(3, 5, 5.80, 110, 68.00), -- At-Risk (low attendance & low CGPA)
(4, 5, 7.10, 120, 78.00),
(5, 5, 6.10, 115, 71.50), -- At-Risk (low attendance)
(6, 5, 8.70, 124, 90.00),
(7, 5, 7.40, 122, 82.00),
(8, 5, 8.40, 124, 89.00),
(9, 5, 6.50, 118, 73.00), -- At-Risk (low attendance)
(10, 5, 7.90, 124, 85.00);

-- 4. Granular Subject Results for Student 1 (Aarav Sharma)
INSERT INTO subject_results (student_id, semester, subject, marks, grade) VALUES
(1, 5, 'Advanced Algorithms', 84.00, 'A'),
(1, 5, 'Database Management Systems', 76.00, 'B+'),
(1, 5, 'Object Oriented Software Design', 92.00, 'A+'),
(1, 5, 'Computer Networks', 80.00, 'A'),
(1, 4, 'Data Structures & Algorithms', 74.00, 'B+'),
(1, 4, 'Operating Systems', 81.00, 'A');

-- 5. Verified Skills for Student 1
INSERT INTO skills (student_id, skill_name, level, evidence_count) VALUES
(1, 'Java', 'Advanced', 4),
(1, 'Spring Boot', 'Intermediate', 2),
(1, 'SQL / MySQL', 'Intermediate', 3),
(1, 'Data Structures & Algorithms', 'Developing', 1),
(1, 'Docker & DevOps', 'Beginner', 1);

-- Skills for other students
INSERT INTO skills (student_id, skill_name, level, evidence_count) VALUES
(2, 'Python', 'Advanced', 5),
(2, 'Machine Learning', 'Advanced', 4),
(3, 'Java', 'Beginner', 1);

-- 6. Projects Portfolio for Student 1
INSERT INTO projects (student_id, title, domain, tech_stack, complexity) VALUES
(1, 'AI-Powered Student Success Platform', 'Full-Stack Web & AI', 'Java, Spring Boot, React, FastAPI, MySQL', 'Advanced'),
(1, 'Distributed Key-Value Store', 'Systems & Networking', 'Java, Sockets, Raft Consensus', 'Intermediate'),
(1, 'E-Commerce Microservices Architecture', 'Cloud Application', 'Spring Cloud, Docker, Kafka, PostgreSQL', 'Intermediate');

-- 7. Internships for Student 1
INSERT INTO internships (student_id, company_type, duration, domain) VALUES
(1, 'Product Engineering Firm', 12, 'Backend Software Development');

-- 8. Diagnostic Assessments for Student 1 (Aarav Sharma)
INSERT INTO assessments (student_id, category, score, date) VALUES
(1, 'DSA', 58.00, '2026-02-15'),
(1, 'DBMS', 54.00, '2026-02-20'),
(1, 'Aptitude', 82.00, '2026-03-01');

-- Diagnostic Assessments for Cohort Students
INSERT INTO assessments (student_id, category, score, date) VALUES
(2, 'DSA', 94.00, '2026-02-15'),
(2, 'DBMS', 90.00, '2026-02-20'),
(3, 'DSA', 42.00, '2026-02-15'),
(3, 'DBMS', 48.00, '2026-02-20'),
(4, 'DSA', 65.00, '2026-02-15'),
(5, 'DSA', 50.00, '2026-02-15'),
(6, 'DSA', 88.00, '2026-02-15');

-- 9. Historical Predictions for Student 1
INSERT INTO predictions (student_id, prediction_type, value, model_version, created_at) VALUES
(1, 'ACADEMIC_CGPA', 8.20, 'academic-rf-v1.0', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 'PLACEMENT_READINESS', 74.00, 'placement-rf-v1.0', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 'ACADEMIC_CGPA', 8.05, 'academic-rf-v1.0', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(1, 'PLACEMENT_READINESS', 68.00, 'placement-rf-v1.0', DATE_SUB(NOW(), INTERVAL 30 DAY));

-- Predictions for Cohort Students
INSERT INTO predictions (student_id, prediction_type, value, model_version, created_at) VALUES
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

-- 10. Prescriptive Recommendations for Student 1
INSERT INTO recommendations (student_id, category, action, priority, status, created_at, updated_at) VALUES
(1, 'DSA', 'Complete arrays, strings and graph practice plan', 'HIGH', 'PENDING', NOW(), NOW()),
(1, 'DBMS', 'Revise normalization, SQL joins and transactions', 'HIGH', 'PENDING', NOW(), NOW()),
(1, 'PORTFOLIO', 'Finish project milestone 2', 'MEDIUM', 'PENDING', NOW(), NOW()),
(1, 'ATTENDANCE', 'Attend all scheduled classes', 'MEDIUM', 'PENDING', NOW(), NOW());
