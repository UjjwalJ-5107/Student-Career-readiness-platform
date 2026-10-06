package com.student_success.service;

import com.student_success.dto.AtRiskStudentDto;
import com.student_success.dto.CohortAnalyticsDto;
import com.student_success.dto.StudentProfileDto;
import com.student_success.dto.SystemMetricsDto;
import com.student_success.entity.AcademicRecord;
import com.student_success.entity.Prediction;
import com.student_success.entity.PredictionType;
import com.student_success.entity.Student;
import com.student_success.repository.AcademicRecordRepository;
import com.student_success.repository.PredictionRepository;
import com.student_success.repository.RecommendationRepository;
import com.student_success.repository.StudentRepository;
import com.student_success.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final AcademicRecordRepository academicRecordRepository;
    private final PredictionRepository predictionRepository;
    private final RecommendationRepository recommendationRepository;
    private final StudentService studentService;

    @Transactional(readOnly = true)
    public SystemMetricsDto getSystemMetrics() {
        long totalUsers = userRepository.count();
        long totalStudents = studentRepository.count();
        long totalAcademicRecords = academicRecordRepository.count();
        long totalPredictions = predictionRepository.count();
        long totalRecommendations = recommendationRepository.count();

        List<AcademicRecord> records = academicRecordRepository.findAll();
        BigDecimal platformAverageCgpa = BigDecimal.ZERO;
        if (!records.isEmpty()) {
            BigDecimal sum = records.stream()
                    .map(AcademicRecord::getCgpa)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            platformAverageCgpa = sum.divide(BigDecimal.valueOf(records.size()), 2, RoundingMode.HALF_UP);
        }

        return SystemMetricsDto.builder()
                .totalUsers(totalUsers)
                .totalStudents(totalStudents)
                .totalAcademicRecords(totalAcademicRecords)
                .totalPredictions(totalPredictions)
                .totalRecommendations(totalRecommendations)
                .platformAverageCgpa(platformAverageCgpa)
                .systemStatus("OPERATIONAL")
                .timestamp(LocalDateTime.now())
                .build();
    }

    @Transactional(readOnly = true)
    public CohortAnalyticsDto getCohortAnalytics() {
        List<Student> students = studentRepository.findAll();
        long totalStudents = students.size();
        long totalPredictions = predictionRepository.count();
        long totalRecommendations = recommendationRepository.count();

        List<AcademicRecord> allRecords = academicRecordRepository.findAll();
        BigDecimal platformAverageCgpa = BigDecimal.ZERO;
        BigDecimal averageAttendance = BigDecimal.ZERO;

        if (!allRecords.isEmpty()) {
            BigDecimal sumCgpa = allRecords.stream()
                    .map(r -> r.getCgpa() != null ? r.getCgpa() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal sumAtt = allRecords.stream()
                    .map(r -> r.getAttendance() != null ? r.getAttendance() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            platformAverageCgpa = sumCgpa.divide(BigDecimal.valueOf(allRecords.size()), 2, RoundingMode.HALF_UP);
            averageAttendance = sumAtt.divide(BigDecimal.valueOf(allRecords.size()), 2, RoundingMode.HALF_UP);
        }

        // Branch Breakdown
        Map<String, List<Student>> byBranch = students.stream()
                .collect(Collectors.groupingBy(s -> s.getBranch() != null ? s.getBranch() : "General"));

        List<CohortAnalyticsDto.BranchStatDto> branchStats = new ArrayList<>();
        for (Map.Entry<String, List<Student>> entry : byBranch.entrySet()) {
            String branch = entry.getKey();
            List<Student> branchStudents = entry.getValue();

            BigDecimal branchCgpaSum = BigDecimal.ZERO;
            BigDecimal branchAttSum = BigDecimal.ZERO;
            int branchCount = 0;

            for (Student s : branchStudents) {
                if (s.getAcademicRecords() != null && !s.getAcademicRecords().isEmpty()) {
                    AcademicRecord latest = s.getAcademicRecords().stream()
                            .max(Comparator.comparing(AcademicRecord::getSemester))
                            .orElse(null);
                    if (latest != null) {
                        branchCgpaSum = branchCgpaSum.add(latest.getCgpa() != null ? latest.getCgpa() : BigDecimal.ZERO);
                        branchAttSum = branchAttSum.add(latest.getAttendance() != null ? latest.getAttendance() : BigDecimal.ZERO);
                        branchCount++;
                    }
                }
            }

            BigDecimal avgCgpa = branchCount > 0
                    ? branchCgpaSum.divide(BigDecimal.valueOf(branchCount), 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            BigDecimal avgAtt = branchCount > 0
                    ? branchAttSum.divide(BigDecimal.valueOf(branchCount), 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;

            branchStats.add(CohortAnalyticsDto.BranchStatDto.builder()
                    .branch(branch)
                    .studentCount((long) branchStudents.size())
                    .averageCgpa(avgCgpa)
                    .averageAttendance(avgAtt)
                    .build());
        }

        // Placement Readiness Distribution
        Map<String, Integer> readinessDist = new HashMap<>();
        readinessDist.put("High Readiness (80%+)", 0);
        readinessDist.put("Moderate Readiness (60-79%)", 0);
        readinessDist.put("Developing (40-59%)", 0);
        readinessDist.put("Critical Attention (<40%)", 0);

        BigDecimal sumPlac = BigDecimal.ZERO;
        int placCount = 0;

        for (Student s : students) {
            List<Prediction> preds = predictionRepository.findByStudentIdOrderByCreatedAtDesc(s.getId());
            Optional<Prediction> placPred = preds.stream()
                    .filter(p -> p.getPredictionType() == PredictionType.PLACEMENT_READINESS)
                    .findFirst();

            if (placPred.isPresent()) {
                double val = placPred.get().getValue().doubleValue();
                sumPlac = sumPlac.add(placPred.get().getValue());
                placCount++;

                if (val >= 80.0) {
                    readinessDist.put("High Readiness (80%+)", readinessDist.get("High Readiness (80%+)") + 1);
                } else if (val >= 60.0) {
                    readinessDist.put("Moderate Readiness (60-79%)", readinessDist.get("Moderate Readiness (60-79%)") + 1);
                } else if (val >= 40.0) {
                    readinessDist.put("Developing (40-59%)", readinessDist.get("Developing (40-59%)") + 1);
                } else {
                    readinessDist.put("Critical Attention (<40%)", readinessDist.get("Critical Attention (<40%)") + 1);
                }
            }
        }

        BigDecimal avgPlacement = placCount > 0
                ? sumPlac.divide(BigDecimal.valueOf(placCount), 2, RoundingMode.HALF_UP)
                : BigDecimal.valueOf(70.0);

        List<AtRiskStudentDto> atRiskList = getAtRiskStudents();

        return CohortAnalyticsDto.builder()
                .totalStudents(totalStudents)
                .totalPredictions(totalPredictions)
                .totalRecommendations(totalRecommendations)
                .platformAverageCgpa(platformAverageCgpa)
                .averageAttendance(averageAttendance)
                .averagePlacementReadiness(avgPlacement)
                .atRiskCount(atRiskList.size())
                .readinessDistribution(readinessDist)
                .branchBreakdown(branchStats)
                .mlServiceStatus("OPERATIONAL")
                .build();
    }

    @Transactional(readOnly = true)
    public List<AtRiskStudentDto> getAtRiskStudents() {
        List<Student> students = studentRepository.findAll();
        List<AtRiskStudentDto> atRisk = new ArrayList<>();

        for (Student s : students) {
            List<AcademicRecord> recs = academicRecordRepository.findByStudentIdOrderBySemesterAsc(s.getId());
            if (recs.isEmpty()) continue;

            AcademicRecord latest = recs.get(recs.size() - 1);
            BigDecimal latestCgpa = latest.getCgpa() != null ? latest.getCgpa() : BigDecimal.ZERO;
            BigDecimal latestAtt = latest.getAttendance() != null ? latest.getAttendance() : BigDecimal.ZERO;

            List<String> riskFactors = new ArrayList<>();
            boolean isRisk = false;

            if (latestAtt.compareTo(BigDecimal.valueOf(75.0)) < 0) {
                isRisk = true;
                riskFactors.add("Attendance below 75% threshold (" + latestAtt + "%)");
            }

            if (latestCgpa.compareTo(BigDecimal.valueOf(6.5)) < 0) {
                isRisk = true;
                riskFactors.add("Academic CGPA below benchmark (" + latestCgpa + " / 10.0)");
            }

            if (recs.size() >= 2) {
                AcademicRecord prev = recs.get(recs.size() - 2);
                if (latestCgpa.compareTo(prev.getCgpa()) < 0) {
                    BigDecimal drop = prev.getCgpa().subtract(latestCgpa);
                    if (drop.compareTo(BigDecimal.valueOf(0.40)) >= 0) {
                        isRisk = true;
                        riskFactors.add("Consecutive semester CGPA decline (-" + drop + " points)");
                    }
                }
            }

            if (isRisk) {
                List<Prediction> preds = predictionRepository.findByStudentIdOrderByCreatedAtDesc(s.getId());
                BigDecimal placScore = preds.stream()
                        .filter(p -> p.getPredictionType() == PredictionType.PLACEMENT_READINESS)
                        .findFirst()
                        .map(Prediction::getValue)
                        .orElse(BigDecimal.valueOf(50.0));

                String severity = (latestAtt.compareTo(BigDecimal.valueOf(70.0)) < 0 || latestCgpa.compareTo(BigDecimal.valueOf(6.0)) < 0)
                        ? "HIGH" : "MEDIUM";

                atRisk.add(AtRiskStudentDto.builder()
                        .studentId(s.getId())
                        .name(s.getName())
                        .email(s.getUser() != null ? s.getUser().getEmail() : "")
                        .branch(s.getBranch())
                        .semester(s.getSemester())
                        .currentCgpa(latestCgpa)
                        .attendancePct(latestAtt)
                        .placementReadiness(placScore)
                        .riskSeverity(severity)
                        .riskFactors(riskFactors)
                        .build());
            }
        }

        atRisk.sort(Comparator.comparing(AtRiskStudentDto::getRiskSeverity).reversed());
        return atRisk;
    }

    @Transactional(readOnly = true)
    public List<StudentProfileDto> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(s -> studentService.getProfileByStudentId(s.getId()))
                .collect(Collectors.toList());
    }
}
