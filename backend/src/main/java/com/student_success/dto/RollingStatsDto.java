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
public class RollingStatsDto {
    private BigDecimal cumulativeCgpa;
    private BigDecimal averageAttendance;
    private Integer totalCredits;
    private Integer totalSemestersCompleted;
}
