package com.student_success.recommendation;

import com.student_success.entity.AcademicRecord;
import com.student_success.entity.Assessment;
import com.student_success.entity.Priority;
import com.student_success.entity.Recommendation;
import com.student_success.entity.RecommendationStatus;
import com.student_success.entity.Student;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Rule-based, explainable recommendation engine implementing Section 12.3 of the project blueprint.
 * Prescribes concrete, actionable next steps based on diagnostic assessments and academic trajectory.
 */
@Component
public class RuleBasedRecommendationEngine implements RecommendationEngine {

    @Override
    public List<Recommendation> generateRecommendations(Student student) {
        List<Recommendation> recommendations = new ArrayList<>();
        if (student == null) {
            return recommendations;
        }

        // Rule 1: Diagnostic Assessment - DSA < 60%
        if (student.getAssessments() != null) {
            student.getAssessments().stream()
                    .filter(a -> a != null && a.getCategory() != null &&
                            ("DSA".equalsIgnoreCase(a.getCategory()) || a.getCategory().toUpperCase().contains("DSA")))
                    .filter(a -> a.getDate() != null && a.getScore() != null)
                    .max(Comparator.comparing(Assessment::getDate))
                    .ifPresent(dsaAssessment -> {
                        if (dsaAssessment.getScore().compareTo(BigDecimal.valueOf(60.0)) < 0) {
                            recommendations.add(Recommendation.builder()
                                     .student(student)
                                    .category("DSA")
                                    .action("Complete arrays, strings and graph practice plan")
                                    .priority(Priority.HIGH)
                                    .status(RecommendationStatus.PENDING)
                                    .build());
                        }
                    });
        }

        // Rule 2: Diagnostic Assessment - DBMS < 60%
        if (student.getAssessments() != null) {
            student.getAssessments().stream()
                    .filter(a -> a != null && a.getCategory() != null &&
                            ("DBMS".equalsIgnoreCase(a.getCategory()) || a.getCategory().toUpperCase().contains("DBMS")))
                    .filter(a -> a.getDate() != null && a.getScore() != null)
                    .max(Comparator.comparing(Assessment::getDate))
                    .ifPresent(dbmsAssessment -> {
                        if (dbmsAssessment.getScore().compareTo(BigDecimal.valueOf(60.0)) < 0) {
                            recommendations.add(Recommendation.builder()
                                    .student(student)
                                    .category("DBMS")
                                    .action("Revise normalization, SQL joins and transactions")
                                    .priority(Priority.HIGH)
                                    .status(RecommendationStatus.PENDING)
                                    .build());
                        }
                    });
        }

        // Rule 3: Attendance Risk - Latest semester attendance < 75%
        if (student.getAcademicRecords() != null) {
            student.getAcademicRecords().stream()
                    .filter(r -> r != null && r.getSemester() != null && r.getAttendance() != null)
                    .max(Comparator.comparing(AcademicRecord::getSemester))
                    .ifPresent(latestRecord -> {
                        if (latestRecord.getAttendance().compareTo(BigDecimal.valueOf(75.0)) < 0) {
                            recommendations.add(Recommendation.builder()
                                    .student(student)
                                    .category("ATTENDANCE")
                                    .action("Flag attendance risk and prioritize upcoming classes")
                                    .priority(Priority.HIGH)
                                    .status(RecommendationStatus.PENDING)
                                    .build());
                        }
                    });
        }

        // Rule 4: Project Portfolio Gap - No projects recorded
        if (student.getProjects() == null || student.getProjects().isEmpty()) {
            recommendations.add(Recommendation.builder()
                    .student(student)
                    .category("PORTFOLIO")
                    .action("Start a project milestone plan")
                    .priority(Priority.MEDIUM)
                    .status(RecommendationStatus.PENDING)
                    .build());
        }

        // Rule 5: Academic Trend Declining
        if (student.getAcademicRecords() != null) {
            List<AcademicRecord> sortedRecords = student.getAcademicRecords().stream()
                    .filter(r -> r != null && r.getSemester() != null && r.getCgpa() != null)
                    .sorted(Comparator.comparing(AcademicRecord::getSemester))
                    .toList();

            if (sortedRecords.size() >= 2) {
                AcademicRecord previous = sortedRecords.get(sortedRecords.size() - 2);
                AcademicRecord current = sortedRecords.get(sortedRecords.size() - 1);
                if (current.getCgpa().compareTo(previous.getCgpa()) < 0) {
                    recommendations.add(Recommendation.builder()
                            .student(student)
                            .category("ACADEMIC_PERFORMANCE")
                            .action("Prioritize weak subjects and schedule revision blocks")
                            .priority(Priority.MEDIUM)
                            .status(RecommendationStatus.PENDING)
                            .build());
                }
            }
        }

        // Rule 6: Aptitude Assessment < 65%
        if (student.getAssessments() != null) {
            student.getAssessments().stream()
                    .filter(a -> a != null && a.getCategory() != null &&
                            ("APTITUDE".equalsIgnoreCase(a.getCategory()) || a.getCategory().toUpperCase().contains("APT")))
                    .filter(a -> a.getDate() != null && a.getScore() != null)
                    .max(Comparator.comparing(Assessment::getDate))
                    .ifPresent(aptAssessment -> {
                        if (aptAssessment.getScore().compareTo(BigDecimal.valueOf(65.0)) < 0) {
                            recommendations.add(Recommendation.builder()
                                    .student(student)
                                    .category("APTITUDE")
                                    .action("Practice quantitative aptitude and logical reasoning mock sets")
                                    .priority(Priority.MEDIUM)
                                    .status(RecommendationStatus.PENDING)
                                    .build());
                        }
                    });
        }

        // Rule 7: Zero Internships in Semester 6+
        if (student.getSemester() != null && student.getSemester() >= 6) {
            if (student.getInternships() == null || student.getInternships().isEmpty()) {
                recommendations.add(Recommendation.builder()
                        .student(student)
                        .category("CAREER")
                        .action("Prepare technical resume and apply to industry summer internships")
                        .priority(Priority.LOW)
                        .status(RecommendationStatus.PENDING)
                        .build());
            }
        }

        return recommendations;
    }
}
