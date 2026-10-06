package com.student_success.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AcademicRecordResponse {
    private Long id;
    private Long studentId;
    private Integer semester;
    private BigDecimal cgpa;
    private Integer credits;
    private BigDecimal attendance;
    private RollingStatsDto rollingStats;
}
