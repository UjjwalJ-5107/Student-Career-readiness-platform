package com.student_success.service;

import com.student_success.dto.PredictionRequestDto;
import com.student_success.dto.PredictionResponseDto;
import com.student_success.entity.AcademicRecord;
import com.student_success.entity.Assessment;
import com.student_success.entity.Internship;
import com.student_success.entity.Prediction;
import com.student_success.entity.PredictionType;
import com.student_success.entity.Student;
import com.student_success.entity.SubjectResult;
import com.student_success.ml.MLClient;
import com.student_success.repository.PredictionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PredictionService {

    private final StudentService studentService;
    private final MLClient mlClient;
    private final PredictionRepository predictionRepository;
    private final RecommendationService recommendationService;

    @Transactional
    public PredictionResponseDto generateAcademicPrediction(Long studentId) {
        return generateAcademicPrediction(studentId, null);
    }

    @Transactional
    public PredictionResponseDto generateAcademicPrediction(Long studentId, PredictionRequestDto request) {
        Student student = studentService.getStudentEntity(studentId);
        PredictionRequestDto features = resolveFeatures(student, request);

        // Call ML microservice
        PredictionResponseDto response = mlClient.predictAcademicPerformance(features);

        // Persist audit record in MySQL predictions table with model_version, timestamp, and predicted value
        Prediction prediction = Prediction.builder()
                .student(student)
                .predictionType(PredictionType.ACADEMIC_CGPA)
                .value(response.getPrediction())
                .modelVersion(response.getModelVersion())
                .createdAt(LocalDateTime.now())
                .build();
        predictionRepository.save(prediction);

        // Trigger recommendation engine updates
        recommendationService.refreshRecommendationsForStudent(studentId);

        log.info("Academic prediction computed for student ID {}: {} (Model: {})",
                studentId, response.getPrediction(), response.getModelVersion());

        return response;
    }

    @Transactional
    public PredictionResponseDto generatePlacementPrediction(Long studentId) {
        return generatePlacementPrediction(studentId, null);
    }

    @Transactional
    public PredictionResponseDto generatePlacementPrediction(Long studentId, PredictionRequestDto request) {
        Student student = studentService.getStudentEntity(studentId);
        PredictionRequestDto features = resolveFeatures(student, request);

        // Call ML microservice
        PredictionResponseDto response = mlClient.predictPlacementReadiness(features);

        // Persist audit record in MySQL predictions table with model_version, timestamp, and predicted value
        Prediction prediction = Prediction.builder()
                .student(student)
                .predictionType(PredictionType.PLACEMENT_READINESS)
                .value(response.getPrediction())
                .modelVersion(response.getModelVersion())
                .createdAt(LocalDateTime.now())
                .build();
        predictionRepository.save(prediction);

        // Trigger recommendation engine updates
        recommendationService.refreshRecommendationsForStudent(studentId);

        log.info("Placement readiness computed for student ID {}: {} (Model: {})",
                studentId, response.getPrediction(), response.getModelVersion());

        return response;
    }

    @Transactional(readOnly = true)
    public List<Prediction> getPredictionHistory(Long studentId) {
        return predictionRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
    }

    @Transactional(readOnly = true)
    public PredictionRequestDto collectFeaturesForStudent(Long studentId) {
        Student student = studentService.getStudentEntity(studentId);
        return collectFeaturesForStudent(student);
    }

    /**
     * Extracts and aggregates student profile, longitudinal academic records,
     * subject results, and diagnostic assessment scores directly from MySQL.
     */
    public PredictionRequestDto collectFeaturesForStudent(Student student) {
        // 1. Previous CGPA & Attendance from latest AcademicRecord
        AcademicRecord latestRecord = null;
        if (student.getAcademicRecords() != null && !student.getAcademicRecords().isEmpty()) {
            latestRecord = student.getAcademicRecords().stream()
                    .max(Comparator.comparing(AcademicRecord::getSemester))
                    .orElse(null);
        }

        BigDecimal previousCgpa = BigDecimal.ZERO;
        BigDecimal attendancePct = BigDecimal.ZERO;

        if (latestRecord != null) {
            previousCgpa = latestRecord.getCgpa() != null ? latestRecord.getCgpa() : BigDecimal.ZERO;
            attendancePct = latestRecord.getAttendance() != null ? latestRecord.getAttendance() : BigDecimal.ZERO;
        }

        // 2. Internal Average from SubjectResults
        BigDecimal internalAvg = BigDecimal.ZERO;
        if (student.getSubjectResults() != null && !student.getSubjectResults().isEmpty()) {
            BigDecimal sumMarks = BigDecimal.ZERO;
            int count = 0;
            for (SubjectResult sr : student.getSubjectResults()) {
                if (sr.getMarks() != null) {
                    sumMarks = sumMarks.add(sr.getMarks());
                    count++;
                }
            }
            if (count > 0) {
                internalAvg = sumMarks.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
            }
        }

        // 3. Diagnostic Assessment Scores: DSA & DBMS
        BigDecimal dsaScore = BigDecimal.ZERO;
        BigDecimal dbmsScore = BigDecimal.ZERO;

        if (student.getAssessments() != null && !student.getAssessments().isEmpty()) {
            dsaScore = student.getAssessments().stream()
                    .filter(a -> a.getCategory() != null &&
                            (a.getCategory().equalsIgnoreCase("DSA") || a.getCategory().toUpperCase().contains("DSA")))
                    .max(Comparator.comparing(Assessment::getDate))
                    .map(Assessment::getScore)
                    .orElse(BigDecimal.ZERO);

            dbmsScore = student.getAssessments().stream()
                    .filter(a -> a.getCategory() != null &&
                            (a.getCategory().equalsIgnoreCase("DBMS") || a.getCategory().toUpperCase().contains("DBMS")))
                    .max(Comparator.comparing(Assessment::getDate))
                    .map(Assessment::getScore)
                    .orElse(BigDecimal.ZERO);
        }

        // 4. Portfolio Projects Count
        int projectsCount = (student.getProjects() != null) ? student.getProjects().size() : 0;

        // 5. Internship Months (total duration in weeks / 4)
        int internshipMonths = 0;
        if (student.getInternships() != null && !student.getInternships().isEmpty()) {
            int totalWeeks = student.getInternships().stream()
                    .filter(i -> i.getDuration() != null)
                    .mapToInt(Internship::getDuration)
                    .sum();
            internshipMonths = Math.max(0, totalWeeks / 4);
        }

        return PredictionRequestDto.builder()
                .previousCgpa(previousCgpa.setScale(2, RoundingMode.HALF_UP))
                .attendancePct(attendancePct.setScale(2, RoundingMode.HALF_UP))
                .internalAvg(internalAvg.setScale(2, RoundingMode.HALF_UP))
                .dsaScore(dsaScore.setScale(2, RoundingMode.HALF_UP))
                .dbmsScore(dbmsScore.setScale(2, RoundingMode.HALF_UP))
                .projectsCount(projectsCount)
                .internshipMonths(internshipMonths)
                .build();
    }

    private PredictionRequestDto resolveFeatures(Student student, PredictionRequestDto explicitRequest) {
        PredictionRequestDto fromDb = collectFeaturesForStudent(student);
        if (explicitRequest == null) {
            return fromDb;
        }

        return PredictionRequestDto.builder()
                .previousCgpa(explicitRequest.getPreviousCgpa() != null ? explicitRequest.getPreviousCgpa() : fromDb.getPreviousCgpa())
                .attendancePct(explicitRequest.getAttendancePct() != null ? explicitRequest.getAttendancePct() : fromDb.getAttendancePct())
                .internalAvg(explicitRequest.getInternalAvg() != null ? explicitRequest.getInternalAvg() : fromDb.getInternalAvg())
                .dsaScore(explicitRequest.getDsaScore() != null ? explicitRequest.getDsaScore() : fromDb.getDsaScore())
                .dbmsScore(explicitRequest.getDbmsScore() != null ? explicitRequest.getDbmsScore() : fromDb.getDbmsScore())
                .projectsCount(explicitRequest.getProjectsCount() != null ? explicitRequest.getProjectsCount() : fromDb.getProjectsCount())
                .internshipMonths(explicitRequest.getInternshipMonths() != null ? explicitRequest.getInternshipMonths() : fromDb.getInternshipMonths())
                .build();
    }
}

