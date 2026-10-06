package com.student_success.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SystemMetricsDto {
    private long totalUsers;
    private long totalStudents;
    private long totalAcademicRecords;
    private long totalPredictions;
    private long totalRecommendations;
    private BigDecimal platformAverageCgpa;
    private String systemStatus;
    private LocalDateTime timestamp;
}
