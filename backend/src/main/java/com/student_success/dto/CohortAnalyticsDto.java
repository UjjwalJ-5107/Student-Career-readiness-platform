package com.student_success.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CohortAnalyticsDto {
    private Long totalStudents;
    private Long totalPredictions;
    private Long totalRecommendations;
    private BigDecimal platformAverageCgpa;
    private BigDecimal averageAttendance;
    private BigDecimal averagePlacementReadiness;
    private Integer atRiskCount;
    private Map<String, Integer> readinessDistribution;
    private List<BranchStatDto> branchBreakdown;
    private String mlServiceStatus;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BranchStatDto {
        private String branch;
        private Long studentCount;
        private BigDecimal averageCgpa;
        private BigDecimal averageAttendance;
    }
}
